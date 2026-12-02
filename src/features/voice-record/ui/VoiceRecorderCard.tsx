import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  AudioModule,
  RecordingPresets,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useTranslation } from '@/shared/i18n';
import { recordSafeEvent } from '@/shared/lib';
import { AmenaCard, AmenaIconTile, StatusBadge, TouchButton, useAppTheme } from '@/shared/ui';

export interface VoiceRecorderCardProps {
  onRecordingCaptured: (syntheticTranscriptDraft: string) => void;
}

/** Amena-styled local-only audio recorder card (expo-audio). */
export function VoiceRecorderCard({ onRecordingCaptured }: VoiceRecorderCardProps) {
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder);
  const [permissionDenied, setPermissionDenied] = useState(false);

  const handleToggleRecording = async () => {
    if (recorderState.isRecording) {
      await audioRecorder.stop();
      recordSafeEvent('local_voice_captured', { duration_ms: recorderState.durationMillis });
      onRecordingCaptured(
        'Synthetic Derja/French draft transcript (awaiting patient confirmation)'
      );
      return;
    }

    const status = await AudioModule.requestRecordingPermissionsAsync();
    if (!status.granted) {
      setPermissionDenied(true);
      recordSafeEvent('microphone_permission_denied', {});
      return;
    }

    setPermissionDenied(false);
    await setAudioModeAsync({
      playsInSilentMode: true,
      allowsRecording: true,
    });
    await audioRecorder.prepareToRecordAsync();
    audioRecorder.record();
    recordSafeEvent('local_voice_started', {});
  };

  return (
    <AmenaCard>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <AmenaIconTile
            icon="mic"
            tone={recorderState.isRecording ? 'danger' : 'info'}
            size={38}
          />
          <Text style={[styles.title, { color: colors.text }]}>{t.triage.voiceHeading}</Text>
        </View>
        <StatusBadge
          label={recorderState.isRecording ? 'REC' : 'LOCAL-ONLY'}
          tone={recorderState.isRecording ? 'danger' : 'info'}
        />
      </View>

      <Text style={[styles.note, { color: colors.textMuted }]}>
        {t.triage.localOnlyVoiceNote}
      </Text>

      {permissionDenied ? (
        <Text accessibilityRole="alert" style={[styles.error, { color: colors.danger }]}>
          Microphone permission denied. Please use the text fallback below.
        </Text>
      ) : null}

      <TouchButton
        label={recorderState.isRecording ? t.triage.recordStop : t.triage.recordStart}
        variant={recorderState.isRecording ? 'danger' : 'primary'}
        onPress={() => void handleToggleRecording()}
      />
    </AmenaCard>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  titleRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontSize: 15.5,
    fontWeight: '700',
    flexShrink: 1,
  },
  note: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  error: {
    fontSize: 13,
    fontWeight: '600',
  },
});
