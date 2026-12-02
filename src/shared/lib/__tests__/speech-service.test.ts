import * as Speech from 'expo-speech';
import { AudioModule } from 'expo-audio';
import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';
import {
  isSpeechRecognitionAvailable,
  localeToSpeechTag,
  requestVoicePermissions,
  speakText,
  stopSpeaking,
} from '@/shared/lib';

describe('shared/lib speechService (TDD)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('maps app locales to BCP-47 speech tags for Derja, French, and English', () => {
    expect(localeToSpeechTag('ar-TN')).toBe('ar-TN');
    expect(localeToSpeechTag('fr')).toBe('fr-FR');
    expect(localeToSpeechTag('en')).toBe('en-US');
  });

  it('speaks text in the requested language and stops prior speech before speaking', async () => {
    (Speech.isSpeakingAsync as jest.Mock).mockResolvedValueOnce(true);
    const onDone = jest.fn();

    await speakText('مرحبا، احكيلي شنوة تحس', 'ar-TN', { onDone });

    expect(Speech.stop).toHaveBeenCalledTimes(1);
    expect(Speech.speak).toHaveBeenCalledWith(
      'مرحبا، احكيلي شنوة تحس',
      expect.objectContaining({
        language: 'ar-TN',
        voice: 'voice-ar',
      })
    );
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it('falls back to matching language prefix when exact ar-TN voice is unavailable', async () => {
    (Speech.getAvailableVoicesAsync as jest.Mock).mockResolvedValueOnce([
      { identifier: 'voice-ar-sa', name: 'Arabic SA', quality: 'Default', language: 'ar-SA' },
    ]);

    await speakText('عندي سخانة', 'ar-TN');

    expect(Speech.speak).toHaveBeenCalledWith(
      'عندي سخانة',
      expect.objectContaining({
        language: 'ar-TN',
        voice: 'voice-ar-sa',
      })
    );
  });

  it('stops speaking and checks speech recognition availability safely', async () => {
    await stopSpeaking();
    expect(Speech.stop).toHaveBeenCalledTimes(1);

    expect(isSpeechRecognitionAvailable()).toBe(true);
    (ExpoSpeechRecognitionModule.isRecognitionAvailable as jest.Mock).mockReturnValueOnce(false);
    expect(isSpeechRecognitionAvailable()).toBe(false);
  });

  it('skips speaking empty text and falls back to AudioModule when speech recognition permission denies', async () => {
    const onDone = jest.fn();
    await speakText('   ', 'en', { onDone });
    expect(Speech.speak).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledTimes(1);

    (ExpoSpeechRecognitionModule.requestPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: false,
    });
    const granted = await requestVoicePermissions();
    expect(granted).toBe(true);
    expect(AudioModule.requestRecordingPermissionsAsync).toHaveBeenCalled();
  });
});
