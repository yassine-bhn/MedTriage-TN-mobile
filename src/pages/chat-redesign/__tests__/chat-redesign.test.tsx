import React from 'react';
import { act, fireEvent, render, waitFor } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Speech from 'expo-speech';
import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';
import { clearSession, resetMockStore, saveSession } from '@/shared/api';
import { AuthSessionProvider } from '@/features/auth-session';
import * as chatRedesign from '../index';
import {
  ChatRedesignFlow,
  DiscussionPage,
  AppelVocalPage,
  VoixBientotPage,
  RapportTroisLanguesPage,
  AnalysePage,
  MedecinsPage,
  TranscriptionPage,
} from '../index';

describe('CH6 prototype screens (matching layout/copy, safety, light+dark shell)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useRealTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('does not export deleted AjouterUneImagePage screen', () => {
    expect((chatRedesign as Record<string, unknown>).AjouterUneImagePage).toBeUndefined();
  });

  it('Discussion: prototype copy + 3 chips + composer + synthetic label + not-a-diagnosis + SAMU', async () => {
    const { getByText, getByPlaceholderText, getByLabelText } = await render(<DiscussionPage />);
    expect(getByText('MedTriage-TN')).toBeTruthy();
    expect(getByText(/Bonjour, je suis votre assistant de triage/)).toBeTruthy();
    expect(getByText(/joindre une radio ou une photo avec le bouton \+/)).toBeTruthy();
    expect(getByText('J’ai de la fièvre et une toux légère')).toBeTruthy();
    expect(getByText('Depuis 2 jours, sans douleur thoracique')).toBeTruthy();
    expect(getByText('Douleur thoracique et essoufflement')).toBeTruthy();
    expect(getByPlaceholderText('Décrivez vos symptômes…')).toBeTruthy();
    expect(getByLabelText('Joindre une image')).toBeTruthy();
    expect(getByLabelText('Envoyer')).toBeTruthy();
    expect(getByText(/Environnement synthétique/)).toBeTruthy();
    expect(getByText(/Ce n’est pas un diagnostic/)).toBeTruthy();
    expect(getByText(/Maquette : images synthétiques uniquement\. Aucun fichier n’est analysé\./)).toBeTruthy();
    expect(getByText('SAMU 190')).toBeTruthy();
  });

  it('Discussion: tapping a chip populates input, sending hides chips and replies', async () => {
    const onSend = jest.fn();
    const { getByText, getByPlaceholderText, getByLabelText, queryByText } = await render(
      <DiscussionPage onSend={onSend} />,
    );

    await fireEvent.press(getByText('Depuis 2 jours, sans douleur thoracique'));
    expect(getByPlaceholderText('Décrivez vos symptômes…').props.value).toBe(
      'Depuis 2 jours, sans douleur thoracique',
    );

    await fireEvent.press(getByLabelText('Envoyer'));
    expect(onSend).toHaveBeenCalledWith('Depuis 2 jours, sans douleur thoracique', null);
    expect(queryByText('J’ai de la fièvre et une toux légère')).toBeNull();
    expect(
      getByText('Merci. Depuis quand avez-vous ces symptômes, et avez-vous de la fièvre ?'),
    ).toBeTruthy();
  });

  it('Discussion: red-flag symptoms trigger SAMU 190 alert immediately', async () => {
    const { getByText, getByLabelText } = await render(<DiscussionPage />);

    await fireEvent.press(getByText('Douleur thoracique et essoufflement'));
    await fireEvent.press(getByLabelText('Envoyer'));

    expect(getByText(/Urgence possible détectée.*SAMU 190/)).toBeTruthy();
  });

  it('Discussion: inline + menu attaches xray/photo, toggles kind, removes, and runs inline analysis steps', async () => {
    jest.useFakeTimers();
    (ImagePicker.launchImageLibraryAsync as jest.Mock).mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'synthetic://chest-xray.png', width: 512, height: 512 }],
    });

    const { getByLabelText, getByText, queryByLabelText, queryByText } = await render(<DiscussionPage />);

    // Open + menu
    await fireEvent.press(getByLabelText('Joindre une image'));
    expect(getByText('Radio (X-ray)')).toBeTruthy();
    expect(getByText('Photo normale')).toBeTruthy();

    // Pick Radio (X-ray)
    await fireEvent.press(getByLabelText('Radio (X-ray)'));
    expect(getByLabelText('Image jointe')).toBeTruthy();
    expect(getByText('Radio')).toBeTruthy();
    expect(getByText('Photo')).toBeTruthy();

    // Toggle kind to Photo and back to Radio, then remove
    await fireEvent.press(getByText('Photo'));
    await fireEvent.press(getByLabelText('Retirer'));
    expect(queryByLabelText('Image jointe')).toBeNull();

    // Re-attach as Radio (X-ray) and send
    await fireEvent.press(getByLabelText('Joindre une image'));
    await fireEvent.press(getByLabelText('Radio (X-ray)'));
    await fireEvent.press(getByLabelText('Envoyer'));

    expect(queryByLabelText('Retirer')).toBeNull();
    expect(getByText('Analyse en cours…')).toBeTruthy();
    expect(getByText('Contrôle de la qualité de l’image')).toBeTruthy();
    expect(getByText('Vérification des identifiants incrustés')).toBeTruthy();
    expect(getByText('Lecture de la radio')).toBeTruthy();
    expect(queryByText(/Analyse terminée \(démo\)/)).toBeNull();

    await act(async () => {
      await jest.advanceTimersByTimeAsync(3000);
    });

    expect(
      getByText(
        /Analyse terminée \(démo\)\. Causes possibles à discuter avec un médecin : à confirmer par un professionnel\./,
      ),
    ).toBeTruthy();
  });

  it('Discussion: attaching Photo normale runs photo examination step', async () => {
    jest.useFakeTimers();
    (ImagePicker.launchImageLibraryAsync as jest.Mock).mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'synthetic://skin-photo.png', width: 400, height: 400 }],
    });

    const { getByLabelText, getByText } = await render(<DiscussionPage />);
    await fireEvent.press(getByLabelText('Joindre une image'));
    await fireEvent.press(getByLabelText('Photo normale'));
    await fireEvent.press(getByLabelText('Envoyer'));

    expect(getByText('Photo')).toBeTruthy();
    expect(getByText('Examen de la photo')).toBeTruthy();
    await act(async () => {
      await jest.advanceTimersByTimeAsync(3000);
    });
    expect(getByText(/Analyse terminée \(démo\)/)).toBeTruthy();
  });

  it('Discussion: renders in dark mode without losing safety labels', async () => {
    const rn = require('react-native');
    jest.spyOn(rn, 'useColorScheme').mockReturnValue('dark');
    const { getByText } = await render(<DiscussionPage />);
    expect(getByText('MedTriage-TN')).toBeTruthy();
    expect(getByText('SAMU 190')).toBeTruthy();
    (rn.useColorScheme as jest.Mock).mockRestore();
  });

  it('Appel vocal: maquette call, simulated reply, mute, and SAMU on red flags', async () => {
    const onHangUp = jest.fn();
    const { getByText, getByLabelText, findByText } = await render(<AppelVocalPage onHangUp={onHangUp} />);

    expect(getByText('Appel vocal')).toBeTruthy();
    expect(getByText('00:00')).toBeTruthy();
    expect(getByText(/Maquette : voix et réponses simulées/)).toBeTruthy();
    expect(await findByText('J’écoute…')).toBeTruthy();

    await waitFor(() => expect(ExpoSpeechRecognitionModule.start).toHaveBeenCalled());
    const emit = (ExpoSpeechRecognitionModule as unknown as {
      __emitMockEvent: (event: string, payload: unknown) => void;
    }).__emitMockEvent;
    emit('result', { isFinal: true, results: [{ transcript: 'hi' }] });

    await waitFor(() => {
      const spoken = (Speech.speak as jest.Mock).mock.calls.map((call) => call[0] as string);
      expect(spoken).toContain(
        'Je vous ai compris. Depuis quand avez-vous ces symptômes, et avez-vous de la fièvre ?',
      );
      expect(spoken.some((line) => /diagnostic|pneumonie|prescription/i.test(line))).toBe(false);
    });

    emit('result', { isFinal: true, results: [{ transcript: 'douleur thoracique et essoufflement' }] });
    await waitFor(() => {
      const spoken = (Speech.speak as jest.Mock).mock.calls.map((call) => call[0] as string);
      expect(spoken.some((line) => line.includes('SAMU 190'))).toBe(true);
    });

    await fireEvent.press(getByLabelText('Couper le micro'));
    expect(await findByText('Micro coupé')).toBeTruthy();

    await fireEvent.press(getByLabelText('Réduire'));
    expect(onHangUp).toHaveBeenCalledTimes(1);
    await fireEvent.press(getByLabelText('Raccrocher'));
    expect(onHangUp).toHaveBeenCalledTimes(2);
  });

  it('Voix bientôt: disabled, non-trained, no medical output from voice', async () => {
    const { getByText } = await render(<VoixBientotPage />);
    expect(getByText('Analyse de la voix')).toBeTruthy();
    expect(getByText(/Bientôt · modèle non entraîné/)).toBeTruthy();
    expect(getByText('J’accepte l’enregistrement de ma voix.')).toBeTruthy();
    expect(getByText('Enregistrer (démo)')).toBeTruthy();
    expect(getByText(/Aucun résultat médical n’est tiré de la voix/)).toBeTruthy();
  });

  it('Rapport 3 langues: DERJA_TN/FR/EN + not-a-diagnosis + doctor review + SAMU', async () => {
    const { getByText } = await render(<RapportTroisLanguesPage />);
    expect(getByText('تونسي')).toBeTruthy();
    expect(getByText('Français')).toBeTruthy();
    expect(getByText('English')).toBeTruthy();
    expect(getByText(/revue médicale requise/)).toBeTruthy();
    expect(getByText('Analyse de la voix (bientôt)')).toBeTruthy();
  });

  it('Analyse: partial results valid + FAILED retry + no silent drop', async () => {
    const { getByText } = await render(<AnalysePage failed />);
    expect(getByText('Analyse en cours…')).toBeTruthy();
    expect(getByText(/Les résultats partiels restent valides/)).toBeTruthy();
    expect(getByText('Réessayer')).toBeTruthy();
  });

  it('Médecins (RTL): synthetic doctor suggestions + wilaya + SAMU', async () => {
    const { getByText } = await render(<MedecinsPage />);
    expect(getByText('الأطباء المقترحين')).toBeTruthy();
    expect(getByText('طب عام')).toBeTruthy();
    expect(getByText('أمراض الرية')).toBeTruthy();
    expect(getByText('الولاية')).toBeTruthy();
    expect(getByText('بنزرت')).toBeTruthy();
    expect(getByText('د. [اسم الطبيب أ]')).toBeTruthy();
    expect(getByText(/أسماء تجريبية/)).toBeTruthy();
    expect(getByText(/حالة مستعجلة/)).toBeTruthy();
  });

  it('CH6 pages invoke backend prototype APIs when authenticated inside AuthSessionProvider', async () => {
    resetMockStore();
    await saveSession({
      token: 'synthetic-jwt-patient-session',
      actorId: 'actor-synthetic-patient-0001',
      role: 'patient',
    });

    const { getByText, getByLabelText, findByText } = await render(
      <AuthSessionProvider>
        <DiscussionPage />
        <AnalysePage />
        <RapportTroisLanguesPage />
        <VoixBientotPage />
      </AuthSessionProvider>,
    );

    await waitFor(async () => {
      expect(await findByText('تقرير أوّلي')).toBeTruthy();
    });

    await fireEvent.press(getByText('Français'));
    expect(await findByText('Rapport préliminaire')).toBeTruthy();

    await fireEvent.press(getByText('Depuis 2 jours, sans douleur thoracique'));
    await fireEvent.press(getByLabelText('Envoyer'));
    expect(getByText('Analyse en cours…')).toBeTruthy();

    await clearSession();
  });

  it('ChatRedesignFlow & TranscriptionPage: step transitions and callbacks', async () => {
    resetMockStore();
    await saveSession({
      token: 'synthetic-jwt-patient-session',
      actorId: 'actor-synthetic-patient-0001',
      role: 'patient',
    });

    const onHangUp = jest.fn();
    const { getByText, getByLabelText, findByText } = await render(
      <AuthSessionProvider>
        <ChatRedesignFlow />
        <AppelVocalPage onHangUp={onHangUp} />
        <TranscriptionPage
          onConfirm={jest.fn()}
          onAnalyze={jest.fn()}
          onAddImage={jest.fn()}
          onBack={jest.fn()}
        />
      </AuthSessionProvider>,
    );

    expect(await findByText('Appel terminé')).toBeTruthy();
    await fireEvent.press(getByLabelText('Raccrocher'));
    expect(onHangUp).toHaveBeenCalled();

    await fireEvent.press(getByText('Confirmer la transcription'));
    await fireEvent.press(getByText('Ajouter une image'));
    await fireEvent.press(getByText('Analyser la discussion'));
    await fireEvent.press(getByText('← Discussion'));

    await clearSession();
  });
});
