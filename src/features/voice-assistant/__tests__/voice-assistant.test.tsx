import React from 'react';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import * as Speech from 'expo-speech';
import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';
import { I18nProvider } from '@/shared/i18n';
import {
  buildConfirmationPrompt,
  buildEmergencySpokenReply,
  buildFollowUpPrompt,
  buildReportSpokenSummary,
  detectSpokenLanguage,
  detectVoiceIntent,
  hasMultilingualRedFlag,
  VoiceConversationStage,
} from '@/features/voice-assistant';
import { DEFAULT_EMERGENCY_CONTACTS, ReportDTO, SAFETY_WORDING, SCHEMA_VERSION } from '@/shared/config';

describe('features/voice-assistant multilingual Siri-like dialogue (TDD)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (ExpoSpeechRecognitionModule as unknown as { __clearListeners?: () => void }).__clearListeners?.();
  });

  it('detects Derja Tounsia (Arabic script and Arabizi), French, and English', () => {
    expect(detectSpokenLanguage('عندي سخانة وكحة من نهارين', 'fr')).toBe('ar-TN');
    expect(detectSpokenLanguage('3andi skhana w ka7a barcha', 'en')).toBe('ar-TN');
    expect(detectSpokenLanguage("Bonjour, j'ai de la fièvre et mal à la gorge", 'en')).toBe('fr');
    expect(detectSpokenLanguage('Hello I have a fever and sore throat since yesterday', 'fr')).toBe('en');
  });

  it('detects deterministic red flags across Derja, Arabizi, French, and English', () => {
    expect(hasMultilingualRedFlag('صدري يوجع وما نجمش نتنفس')).toBe(true);
    expect(hasMultilingualRedFlag('3andi wji3a fi sadri w dhi9 nafas')).toBe(true);
    expect(hasMultilingualRedFlag("J'ai une douleur thoracique et un essoufflement")).toBe(true);
    expect(hasMultilingualRedFlag('I have severe chest pain')).toBe(true);
    expect(hasMultilingualRedFlag('عندي سخانة خفيفة')).toBe(false);
  });

  it('recognizes confirm and cancel voice intents across all 3 languages', () => {
    expect(detectVoiceIntent('نعم موافق')).toBe('confirm');
    expect(detectVoiceIntent('ay behi')).toBe('confirm');
    expect(detectVoiceIntent('oui je confirme')).toBe('confirm');
    expect(detectVoiceIntent('yes confirm please')).toBe('confirm');

    expect(detectVoiceIntent('عاود من الأول')).toBe('cancel');
    expect(detectVoiceIntent('annuler')).toBe('cancel');
    expect(detectVoiceIntent('cancel start over')).toBe('cancel');

    expect(detectVoiceIntent('I have a headache')).toBe('symptom');
  });

  it('generates safe non-diagnostic follow-up, confirmation, emergency, and report replies', () => {
    const derjaFollowUp = buildFollowUpPrompt('عندي سخانة', 'ar-TN');
    expect(derjaFollowUp).toMatch(/نهار|صدر|نفس/);

    const frConfirm = buildConfirmationPrompt("J'ai mal à la gorge", 'fr');
    expect(frConfirm).toContain("J'ai mal à la gorge");

    const enEmergency = buildEmergencySpokenReply('en');
    expect(enEmergency).toContain('190');

    const mockReport: ReportDTO = {
      schema_version: SCHEMA_VERSION,
      case_id: 'case-synthetic-0001',
      state: 'DOCTOR_REVIEW',
      urgency: {
        emergency: false,
        urgency_label: 'ROUTINE',
        emergency_contact: { ...DEFAULT_EMERGENCY_CONTACTS },
        doctor_always_in_loop: true,
        wording: { ...SAFETY_WORDING },
      },
      wording: { ...SAFETY_WORDING },
      possible_causes: ['Upper respiratory irritation'],
      findings: ['Summary ready for doctor review'],
      partial: false,
      model_versions: [{ slot: 'imaging', adapter: 'mock', version: 'TBD' }],
      reviewed_by: 'pending',
    };
    const spokenSummary = buildReportSpokenSummary(mockReport, 'en');
    expect(spokenSummary.toLowerCase()).not.toContain('you have');
    expect(spokenSummary).toMatch(/doctor/i);
  });

  it('listens via speech recognition, asks interactive follow-up, speaks reply, and submits for confirmation', async () => {
    const onSubmitTranscript = jest.fn(async () => undefined);
    const onConfirmTranscript = jest.fn(async () => undefined);

    const { getByRole, findByText } = await render(
      <I18nProvider initialLocale="en">
        <VoiceConversationStage
          caseState={null}
          report={null}
          onSubmitTranscript={onSubmitTranscript}
          onConfirmTranscript={onConfirmTranscript}
        />
      </I18nProvider>
    );

    const orbButton = getByRole('button', { name: /Tap to talk/i });
    await fireEvent.press(orbButton);

    await waitFor(() => {
      expect(ExpoSpeechRecognitionModule.start).toHaveBeenCalledWith(
        expect.objectContaining({ lang: 'en-US', interimResults: true })
      );
    });

    const emit = (ExpoSpeechRecognitionModule as unknown as {
      __emitMockEvent: (event: string, payload: unknown) => void;
    }).__emitMockEvent;

    await act(async () => {
      emit('result', {
        isFinal: true,
        results: [{ transcript: 'I have a cough and mild fever', confidence: 0.92, segments: [] }],
      });
    });

    expect(await findByText(/How many days/i)).toBeTruthy();
    expect(Speech.speak).toHaveBeenCalled();

    // Hands-free mode automatically re-opens microphone for turn 2
    await waitFor(() => {
      expect(ExpoSpeechRecognitionModule.start).toHaveBeenCalledTimes(2);
    });

    // Second turn: user answers duration without tapping again
    await act(async () => {
      emit('result', {
        isFinal: true,
        results: [{ transcript: 'Since 2 days, no chest pain', confidence: 0.9, segments: [] }],
      });
    });

    await waitFor(() => {
      expect(onSubmitTranscript).toHaveBeenCalledWith(
        expect.stringContaining('I have a cough and mild fever'),
        'en'
      );
    });
  });

  it('supports immediate barge-in interrupt when user taps orb while assistant is speaking', async () => {
    (Speech.speak as jest.Mock).mockImplementationOnce(() => {
      // Simulate ongoing speech without calling onDone yet
    });

    const { getByRole } = await render(
      <I18nProvider initialLocale="fr">
        <VoiceConversationStage
          caseState={null}
          report={null}
          onSubmitTranscript={jest.fn(async () => undefined)}
          onConfirmTranscript={jest.fn(async () => undefined)}
        />
      </I18nProvider>
    );

    const emit = (ExpoSpeechRecognitionModule as unknown as {
      __emitMockEvent: (event: string, payload: unknown) => void;
    }).__emitMockEvent;

    await fireEvent.press(getByRole('button', { name: /Appuyez pour parler/i }));
    await act(async () => {
      emit('result', {
        isFinal: true,
        results: [{ transcript: "J'ai mal à la gorge", confidence: 0.9, segments: [] }],
      });
    });

    // Now assistant is speaking; tapping orb stops speech and restarts listening
    const speakingOrb = getByRole('button', { name: /interrompre/i });
    await fireEvent.press(speakingOrb);

    await waitFor(() => {
      expect(Speech.stop).toHaveBeenCalled();
      expect(ExpoSpeechRecognitionModule.start).toHaveBeenCalledTimes(2);
    });
  });

  it('triggers immediate SAMU 190 emergency speech & submission on Derja Tounsia red-flag phrase', async () => {
    const onSubmitTranscript = jest.fn(async () => undefined);

    const { getByRole, findAllByText } = await render(
      <I18nProvider initialLocale="ar-TN">
        <VoiceConversationStage
          caseState={null}
          report={null}
          onSubmitTranscript={onSubmitTranscript}
          onConfirmTranscript={jest.fn(async () => undefined)}
        />
      </I18nProvider>
    );

    await fireEvent.press(getByRole('button', { name: /انزل بش تحكي/i }));
    const emit = (ExpoSpeechRecognitionModule as unknown as {
      __emitMockEvent: (event: string, payload: unknown) => void;
    }).__emitMockEvent;

    await act(async () => {
      emit('result', {
        isFinal: true,
        results: [{ transcript: 'صدري يوجع برشا وما نجمش نتنفس', confidence: 0.91, segments: [] }],
      });
    });

    await waitFor(() => {
      expect(onSubmitTranscript).toHaveBeenCalledWith(
        'صدري يوجع برشا وما نجمش نتنفس',
        'ar-TN'
      );
    });
    expect((await findAllByText(/190/)).length).toBeGreaterThanOrEqual(1);
    expect(getByRole('button', { name: /SAMU 190/i })).toBeTruthy();
  });

  it('supports speaker toggle, hands-free toggle, quick sample chip, voice confirmation, and reset', async () => {
    const onSubmitTranscript = jest.fn(async () => undefined);
    const onConfirmTranscript = jest.fn(async () => undefined);

    const { getByRole, rerender } = await render(
      <I18nProvider initialLocale="en">
        <VoiceConversationStage
          caseState={null}
          report={null}
          onSubmitTranscript={onSubmitTranscript}
          onConfirmTranscript={onConfirmTranscript}
        />
      </I18nProvider>
    );

    await fireEvent.press(getByRole('button', { name: /Voice on/i }));
    expect(getByRole('button', { name: /Muted/i })).toBeTruthy();

    await fireEvent.press(getByRole('button', { name: /Hands-free/i }));
    await fireEvent.press(getByRole('button', { name: /Since 2 days, no chest pain/i }));

    await waitFor(() => {
      expect(onSubmitTranscript).toHaveBeenCalledWith('Since 2 days, no chest pain', 'en');
    });

    await rerender(
      <I18nProvider initialLocale="en">
        <VoiceConversationStage
          caseState="NEEDS_CONFIRMATION"
          report={null}
          onSubmitTranscript={onSubmitTranscript}
          onConfirmTranscript={onConfirmTranscript}
        />
      </I18nProvider>
    );

    const emit = (ExpoSpeechRecognitionModule as unknown as {
      __emitMockEvent: (event: string, payload: unknown) => void;
    }).__emitMockEvent;

    await fireEvent.press(getByRole('button', { name: /Tap to talk/i }));
    await act(async () => {
      emit('result', {
        isFinal: true,
        results: [{ transcript: 'yes confirm', confidence: 0.95, segments: [] }],
      });
    });

    await waitFor(() => {
      expect(onConfirmTranscript).toHaveBeenCalled();
    });

    await fireEvent.press(getByRole('button', { name: /New talk/i }));
    expect(Speech.stop).toHaveBeenCalled();

    // Interim transcript + cancel + permission denied
    await fireEvent.press(getByRole('button', { name: /Tap to talk/i }));
    await act(async () => {
      emit('volumechange', { value: 6 });
      emit('result', {
        isFinal: false,
        results: [{ transcript: 'hello doctor', confidence: 0.8, segments: [] }],
      });
    });
    await fireEvent.press(getByRole('button', { name: /Cancel/i }));

    (ExpoSpeechRecognitionModule.requestPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: false,
    });
    const { AudioModule } = require('expo-audio');
    (AudioModule.requestRecordingPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: false,
    });
    await fireEvent.press(getByRole('button', { name: /Tap to talk/i }));
    await waitFor(() => {
      expect(AudioModule.requestRecordingPermissionsAsync).toHaveBeenCalled();
    });
  });
});
