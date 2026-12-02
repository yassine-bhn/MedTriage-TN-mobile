import React from 'react';
import { fireEvent, render, waitFor } from '@testing-library/react-native';
import { AudioModule } from 'expo-audio';
import { I18nProvider } from '@/shared/i18n';
import { VoiceRecorderCard } from '@/features/voice-record';

describe('features/voice-record (SDK 55 expo-audio, local-only)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('requests microphone permission and starts recording via expo-audio', async () => {
    const onRecorded = jest.fn();
    const { getByRole, getByText } = await render(
      <I18nProvider initialLocale="en">
        <VoiceRecorderCard onRecordingCaptured={onRecorded} />
      </I18nProvider>
    );

    expect(getByText(/Local-only audio/i)).toBeTruthy();
    await fireEvent.press(getByRole('button', { name: /Start recording/i }));

    await waitFor(() => {
      expect(AudioModule.requestRecordingPermissionsAsync).toHaveBeenCalledTimes(1);
    });
  });

  it('shows clear fallback notice when microphone permission is denied', async () => {
    (AudioModule.requestRecordingPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      granted: false,
    });
    const { getByRole, findByText } = await render(
      <I18nProvider initialLocale="en">
        <VoiceRecorderCard onRecordingCaptured={jest.fn()} />
      </I18nProvider>
    );

    await fireEvent.press(getByRole('button', { name: /Start recording/i }));
    expect(await findByText(/permission/i)).toBeTruthy();
  });
});
