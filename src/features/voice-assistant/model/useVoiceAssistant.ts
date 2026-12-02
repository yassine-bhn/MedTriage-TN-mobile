import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { CaseState, ReportDTO } from '@/shared/config';
import { AppLocale, useTranslation } from '@/shared/i18n';
import {
  isSpeechRecognitionAvailable,
  localeToSpeechTag,
  recordSafeEvent,
  requestVoicePermissions,
  speakText,
  startSpeechRecognition,
  stopSpeaking,
  stopSpeechRecognition,
  useSafeSpeechRecognitionEvent,
} from '@/shared/lib';
import {
  buildConfirmationPrompt,
  buildEmergencySpokenReply,
  buildFollowUpPrompt,
  buildReportSpokenSummary,
  detectSpokenLanguage,
  detectVoiceIntent,
  hasDurationContext,
  hasMultilingualRedFlag,
  VoicePhase,
  VoiceTurnMessage,
} from './voiceDialogue';

export interface UseVoiceAssistantOptions {
  caseState: CaseState | null;
  report: ReportDTO | null;
  onSubmitTranscript: (transcript: string, detectedLocale: AppLocale) => Promise<void>;
  onConfirmTranscript: (confirmedTranscript: string) => Promise<void>;
}

const SILENCE_THRESHOLD_DB = -42;
const SILENCE_AUTO_STOP_MS = 1800;

function normalizeMeteringToLevel(metering?: number): number {
  if (typeof metering !== 'number' || Number.isNaN(metering)) return 0.15;
  const clamped = Math.max(-60, Math.min(0, metering));
  return (clamped + 60) / 60;
}

export function useVoiceAssistant({
  caseState,
  report,
  onSubmitTranscript,
  onConfirmTranscript,
}: UseVoiceAssistantOptions) {
  const { locale, setLocale, t } = useTranslation();

  const [phase, setPhase] = useState<VoicePhase>('idle');
  const [messages, setMessages] = useState<VoiceTurnMessage[]>(() => [
    {
      id: 'greeting-0',
      role: 'assistant',
      text: t.voiceAssistant.greeting,
      locale,
    },
  ]);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [audioLevel, setAudioLevel] = useState(0.15);
  const [speakerEnabled, setSpeakerEnabled] = useState(true);
  const [handsFreeEnabled, setHandsFreeEnabled] = useState(true);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [recognitionSupported] = useState(() => isSpeechRecognitionAvailable());

  const collectedTurnsRef = useRef<string[]>([]);
  const askedFollowUpRef = useRef(false);
  const combinedDraftRef = useRef('');
  const lastSpokenReportKeyRef = useRef<string | null>(null);
  const lastSpeechAtRef = useRef<number>(Date.now());
  const hasDetectedSpeechRef = useRef(false);
  const phaseRef = useRef<VoicePhase>('idle');
  const updatePhase = useCallback((next: VoicePhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const audioRecorder = useAudioRecorder({
    ...RecordingPresets.HIGH_QUALITY,
    isMeteringEnabled: true,
  });
  const recorderState = useAudioRecorderState(audioRecorder, 100);

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'greeting-0') {
        return [{ ...prev[0], text: t.voiceAssistant.greeting, locale }];
      }
      return prev;
    });
  }, [locale, t.voiceAssistant.greeting]);

  const appendMessage = useCallback(
    (role: 'assistant' | 'user', text: string, msgLocale: AppLocale, isEmergency = false) => {
      setMessages((prev) => [
        ...prev,
        {
          id: `${role}-${prev.length}-${Date.now()}`,
          role,
          text,
          locale: msgLocale,
          isEmergency,
        },
      ]);
    },
    []
  );

  const startListening = useCallback(async () => {
    if (phaseRef.current === 'speaking') {
      await stopSpeaking();
    }

    const granted = await requestVoicePermissions();
    if (!granted) {
      setPermissionDenied(true);
      updatePhase('idle');
      recordSafeEvent('voice_permission_denied', {});
      return;
    }

    setPermissionDenied(false);
    setInterimTranscript('');
    hasDetectedSpeechRef.current = false;
    lastSpeechAtRef.current = Date.now();
    updatePhase('listening');

    const speechLang = localeToSpeechTag(locale);
    recordSafeEvent('voice_listening_started', { locale });

    if (recognitionSupported) {
      const started = startSpeechRecognition({
        lang: speechLang,
        interimResults: true,
        continuous: false,
        addsPunctuation: true,
        volumeChangeEventOptions: { enabled: true, intervalMillis: 80 },
      });
      if (started) {
        return;
      }
    }

    try {
      const mic = await AudioModule.requestRecordingPermissionsAsync();
      if (mic.granted) {
        await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true });
        await audioRecorder.prepareToRecordAsync();
        audioRecorder.record();
      }
    } catch {
      // Keep UI responsive even if hardware recorder isn't ready
    }
  }, [audioRecorder, locale, recognitionSupported, updatePhase]);

  const speakAssistantReply = useCallback(
    async (replyText: string, replyLocale: AppLocale, autoReopenMic: boolean, isEmergency = false) => {
      appendMessage('assistant', replyText, replyLocale, isEmergency);

      if (!speakerEnabled) {
        updatePhase(isEmergency ? 'emergency' : 'idle');
        return;
      }

      updatePhase(isEmergency ? 'emergency' : 'speaking');
      await speakText(replyText, replyLocale, {
        onDone: () => {
          if (isEmergency) {
            updatePhase('emergency');
            return;
          }
          if (autoReopenMic && handsFreeEnabled && phaseRef.current === 'speaking') {
            void startListening();
          } else if (phaseRef.current === 'speaking') {
            updatePhase('idle');
          }
        },
        onStopped: () => {
          if (phaseRef.current === 'speaking') {
            updatePhase('idle');
          }
        },
        onError: () => {
          updatePhase(isEmergency ? 'emergency' : 'idle');
        },
      });
    },
    [appendMessage, handsFreeEnabled, speakerEnabled, startListening, updatePhase]
  );

  const stopAllAudioCapture = useCallback(async () => {
    if (recognitionSupported) {
      stopSpeechRecognition();
    }
    if (recorderState.isRecording) {
      try {
        await audioRecorder.stop();
      } catch {
        // Ignore stop errors
      }
    }
  }, [audioRecorder, recognitionSupported, recorderState.isRecording]);

  const processUserUtterance = useCallback(
    async (rawText: string) => {
      const cleaned = rawText.trim();
      if (!cleaned) {
        updatePhase('idle');
        return;
      }

      const detectedLocale = detectSpokenLanguage(cleaned, locale);
      if (detectedLocale !== locale) {
        setLocale(detectedLocale);
      }

      appendMessage('user', cleaned, detectedLocale);
      setInterimTranscript('');
      updatePhase('thinking');

      if (hasMultilingualRedFlag(cleaned)) {
        const emergencyReply = buildEmergencySpokenReply(detectedLocale);
        combinedDraftRef.current = cleaned;
        await onSubmitTranscript(cleaned, detectedLocale);
        await speakAssistantReply(emergencyReply, detectedLocale, false, true);
        return;
      }

      const intent = detectVoiceIntent(cleaned);

      if (intent === 'cancel') {
        collectedTurnsRef.current = [];
        askedFollowUpRef.current = false;
        combinedDraftRef.current = '';
        await stopSpeaking();
        await speakAssistantReply(t.voiceAssistant.greeting, detectedLocale, false);
        return;
      }

      if (caseState === 'NEEDS_CONFIRMATION') {
        if (intent === 'confirm') {
          const toConfirm = combinedDraftRef.current || cleaned;
          await onConfirmTranscript(toConfirm);
          updatePhase('idle');
          return;
        }
        combinedDraftRef.current = cleaned;
        const confirmPrompt = buildConfirmationPrompt(cleaned, detectedLocale);
        await onSubmitTranscript(cleaned, detectedLocale);
        await speakAssistantReply(confirmPrompt, detectedLocale, true);
        return;
      }

      collectedTurnsRef.current = [...collectedTurnsRef.current, cleaned];
      const combined = collectedTurnsRef.current.join(' — ');

      if (!askedFollowUpRef.current && !hasDurationContext(cleaned)) {
        askedFollowUpRef.current = true;
        const followUp = buildFollowUpPrompt(cleaned, detectedLocale);
        await speakAssistantReply(followUp, detectedLocale, true);
        return;
      }

      combinedDraftRef.current = combined;
      const confirmPrompt = buildConfirmationPrompt(combined, detectedLocale);
      await onSubmitTranscript(combined, detectedLocale);
      await speakAssistantReply(confirmPrompt, detectedLocale, true);
    },
    [
      appendMessage,
      caseState,
      locale,
      onConfirmTranscript,
      onSubmitTranscript,
      setLocale,
      speakAssistantReply,
      t.voiceAssistant.greeting,
      updatePhase,
    ]
  );

  useSafeSpeechRecognitionEvent('result', (rawEvent) => {
    const event = rawEvent as {
      isFinal?: boolean;
      results?: Array<{ transcript?: string }>;
    };
    const first = event.results?.[0];
    const transcript = first?.transcript ?? '';
    if (transcript) {
      setInterimTranscript(transcript);
      hasDetectedSpeechRef.current = true;
      lastSpeechAtRef.current = Date.now();
    }
    if (event.isFinal && transcript.trim()) {
      void stopAllAudioCapture().then(() => processUserUtterance(transcript));
    }
  });

  useSafeSpeechRecognitionEvent('volumechange', (rawEvent) => {
    const event = rawEvent as { value?: number };
    const val = typeof event.value === 'number' ? event.value : 0;
    const normalized = Math.max(0.08, Math.min(1, (val + 2) / 12));
    setAudioLevel(normalized);
    if (val > 0.5) {
      hasDetectedSpeechRef.current = true;
      lastSpeechAtRef.current = Date.now();
    }
  });

  useSafeSpeechRecognitionEvent('error', () => {
    if (phaseRef.current === 'listening') {
      updatePhase('idle');
    }
  });

  useEffect(() => {
    if (!recorderState.isRecording) return;

    const level = normalizeMeteringToLevel(recorderState.metering);
    setAudioLevel(level);

    if (typeof recorderState.metering === 'number' && recorderState.metering > SILENCE_THRESHOLD_DB) {
      hasDetectedSpeechRef.current = true;
      lastSpeechAtRef.current = Date.now();
      return;
    }

    if (
      hasDetectedSpeechRef.current &&
      Date.now() - lastSpeechAtRef.current >= SILENCE_AUTO_STOP_MS
    ) {
      void stopAllAudioCapture().then(() => {
        const draft = interimTranscript.trim() || t.voiceAssistant.sampleMild;
        return processUserUtterance(draft);
      });
    }
  }, [
    interimTranscript,
    processUserUtterance,
    recorderState.isRecording,
    recorderState.metering,
    stopAllAudioCapture,
    t.voiceAssistant.sampleMild,
  ]);

  useEffect(() => {
    if (!report) return;
    if (
      report.state !== 'DOCTOR_REVIEW' &&
      report.state !== 'REPORT_READY' &&
      report.state !== 'VALIDATED' &&
      report.state !== 'EMERGENCY'
    ) {
      return;
    }
    const reportKey = `${report.case_id}:${report.state}`;
    if (lastSpokenReportKeyRef.current === reportKey) return;
    lastSpokenReportKeyRef.current = reportKey;

    const summary = buildReportSpokenSummary(report, locale);
    const isEmergency = report.urgency.emergency || report.state === 'EMERGENCY';
    void speakAssistantReply(summary, locale, false, isEmergency);
  }, [locale, report, speakAssistantReply]);

  const handleOrbPress = useCallback(async () => {
    if (phase === 'speaking') {
      await stopSpeaking();
      await startListening();
      return;
    }

    if (phase === 'listening') {
      await stopAllAudioCapture();
      if (interimTranscript.trim()) {
        await processUserUtterance(interimTranscript);
      } else {
        updatePhase('idle');
      }
      return;
    }

    if (phase === 'thinking') {
      return;
    }

    await startListening();
  }, [interimTranscript, phase, processUserUtterance, startListening, stopAllAudioCapture, updatePhase]);

  const handleCancelListening = useCallback(async () => {
    await stopAllAudioCapture();
    await stopSpeaking();
    setInterimTranscript('');
    updatePhase('idle');
  }, [stopAllAudioCapture, updatePhase]);

  const handleResetConversation = useCallback(async () => {
    await stopAllAudioCapture();
    await stopSpeaking();
    collectedTurnsRef.current = [];
    askedFollowUpRef.current = false;
    combinedDraftRef.current = '';
    setInterimTranscript('');
    updatePhase('idle');
    setMessages([
      {
        id: `greeting-reset-${Date.now()}`,
        role: 'assistant',
        text: t.voiceAssistant.greeting,
        locale,
      },
    ]);
  }, [locale, stopAllAudioCapture, t.voiceAssistant.greeting, updatePhase]);

  const toggleSpeaker = useCallback(async () => {
    if (speakerEnabled) {
      await stopSpeaking();
      if (phase === 'speaking') updatePhase('idle');
    }
    setSpeakerEnabled((prev) => !prev);
  }, [phase, speakerEnabled, updatePhase]);

  const toggleHandsFree = useCallback(() => {
    setHandsFreeEnabled((prev) => !prev);
  }, []);

  const submitVoiceSample = useCallback(
    async (sampleText: string) => {
      await stopSpeaking();
      await stopAllAudioCapture();
      await processUserUtterance(sampleText);
    },
    [processUserUtterance, stopAllAudioCapture]
  );

  return {
    phase,
    messages,
    interimTranscript,
    audioLevel,
    speakerEnabled,
    handsFreeEnabled,
    permissionDenied,
    recognitionSupported,
    handleOrbPress,
    handleCancelListening,
    handleResetConversation,
    toggleSpeaker,
    toggleHandsFree,
    submitVoiceSample,
  };
}
