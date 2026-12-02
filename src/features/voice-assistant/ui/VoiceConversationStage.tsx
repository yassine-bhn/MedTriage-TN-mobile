import React, { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { CaseState, DEFAULT_EMERGENCY_CONTACTS, ReportDTO, SAFETY_WORDING } from '@/shared/config';
import { AppLocale, useTranslation } from '@/shared/i18n';
import {
  AmenaCard,
  AmenaIcon,
  MIN_TOUCH_TARGET,
  RADII,
  SPACING,
  StatusBadge,
  TouchButton,
  useAppTheme,
} from '@/shared/ui';
import { UrgencySamuBanner } from '@/entities/report';
import { useVoiceAssistant } from '../model/useVoiceAssistant';
import { VoicePhase, VoiceTurnMessage } from '../model/voiceDialogue';
import { VoiceOrb } from './VoiceOrb';

export interface VoiceConversationStageProps {
  caseState: CaseState | null;
  report: ReportDTO | null;
  onSubmitTranscript: (transcript: string, detectedLocale: AppLocale) => Promise<void>;
  onConfirmTranscript: (confirmedTranscript: string) => Promise<void>;
}

const LOCALE_BADGE: Record<AppLocale, string> = {
  'ar-TN': 'Derja',
  fr: 'FR',
  en: 'EN',
};

const MessageBubble = React.memo(function MessageBubble({
  item,
}: {
  item: VoiceTurnMessage;
}) {
  const { colors } = useAppTheme();
  const isUser = item.role === 'user';

  const bg = item.isEmergency
    ? colors.dangerSurface
    : isUser
      ? colors.primary
      : colors.infoSurface;
  const fg = item.isEmergency
    ? colors.danger
    : isUser
      ? colors.onPrimary
      : colors.text;

  return (
    <View
      style={[
        styles.bubbleRow,
        isUser ? styles.bubbleRowUser : styles.bubbleRowAssistant,
      ]}
    >
      <View
        style={[
          styles.bubble,
          {
            backgroundColor: bg,
            borderColor: item.isEmergency ? colors.danger : colors.outlineBorder,
            borderWidth: item.isEmergency ? 1.5 : isUser ? 0 : 1,
          },
        ]}
      >
        <View style={styles.bubbleMeta}>
          <Text
            style={[
              styles.bubbleLang,
              { color: isUser ? colors.onPrimary : colors.textMuted },
            ]}
          >
            {LOCALE_BADGE[item.locale]}
          </Text>
        </View>
        <Text style={[styles.bubbleText, { color: fg }]}>{item.text}</Text>
      </View>
    </View>
  );
});

function phaseStatusMeta(phase: VoicePhase, t: ReturnType<typeof useTranslation>['t']) {
  if (phase === 'emergency') {
    return { label: t.voiceAssistant.emergencyStatus, tone: 'danger' as const };
  }
  if (phase === 'listening') {
    return { label: t.voiceAssistant.listeningStatus, tone: 'info' as const };
  }
  if (phase === 'thinking') {
    return { label: t.voiceAssistant.thinkingStatus, tone: 'warning' as const };
  }
  if (phase === 'speaking') {
    return { label: t.voiceAssistant.speakingStatus, tone: 'teal' as const };
  }
  return { label: 'VOICE · LOCAL-ONLY', tone: 'neutral' as const };
}

/** Amena-styled Siri-like multilingual voice intake stage (Derja / French / English). */
export function VoiceConversationStage({
  caseState,
  report,
  onSubmitTranscript,
  onConfirmTranscript,
}: VoiceConversationStageProps) {
  const { colors } = useAppTheme();
  const { t } = useTranslation();

  const {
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
  } = useVoiceAssistant({
    caseState,
    report,
    onSubmitTranscript,
    onConfirmTranscript,
  });

  const statusMeta = phaseStatusMeta(phase, t);

  const orbAccessibilityLabel =
    phase === 'speaking'
      ? t.voiceAssistant.tapToInterrupt
      : phase === 'listening'
        ? t.voiceAssistant.tapToStop
        : phase === 'thinking'
          ? t.voiceAssistant.thinkingStatus
          : t.voiceAssistant.tapToTalk;

  const renderMessage = useCallback(
    ({ item }: { item: VoiceTurnMessage }) => <MessageBubble item={item} />,
    []
  );
  const keyExtractor = useCallback((item: VoiceTurnMessage) => item.id, []);

  const showEmergencyBanner = phase === 'emergency' || caseState === 'EMERGENCY';

  const emergencyUrgency = report?.urgency ?? {
    emergency: true,
    urgency_label: 'EMERGENCY' as const,
    emergency_contact: { ...DEFAULT_EMERGENCY_CONTACTS },
    doctor_always_in_loop: true as const,
    wording: { ...SAFETY_WORDING },
  };

  const quickSamples = [
    t.voiceAssistant.sampleMild,
    t.voiceAssistant.sampleFollowUp,
    t.voiceAssistant.sampleEmergency,
  ];

  return (
    <AmenaCard tone={showEmergencyBanner ? 'danger' : 'default'}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <View
            style={[
              styles.iconBox,
              { backgroundColor: showEmergencyBanner ? colors.surface : colors.infoSurface },
            ]}
          >
            <AmenaIcon
              name={showEmergencyBanner ? 'phone' : 'mic'}
              size={18}
              color={showEmergencyBanner ? colors.danger : colors.primary}
            />
          </View>
          <View style={styles.titleBlock}>
            <Text style={[styles.title, { color: colors.text }]}>
              {t.voiceAssistant.heroTitle}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>
              {t.voiceAssistant.heroSubtitle}
            </Text>
          </View>
        </View>
        <StatusBadge label={statusMeta.label} tone={statusMeta.tone} />
      </View>

      <View style={styles.toolbar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            speakerEnabled ? t.voiceAssistant.speakerOn : t.voiceAssistant.speakerMuted
          }
          accessibilityState={{ selected: speakerEnabled }}
          onPress={() => void toggleSpeaker()}
          style={[
            styles.toolPill,
            {
              backgroundColor: speakerEnabled ? colors.infoSurface : 'transparent',
              borderColor: speakerEnabled ? colors.outlineBorder : colors.border,
            },
          ]}
        >
          <AmenaIcon
            name="bell"
            size={15}
            color={speakerEnabled ? colors.primary : colors.textMuted}
          />
          <Text style={[styles.toolLabel, { color: colors.text }]}>
            {speakerEnabled ? t.voiceAssistant.speakerOn : t.voiceAssistant.speakerMuted}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.voiceAssistant.handsFreeLabel}
          accessibilityState={{ selected: handsFreeEnabled }}
          onPress={toggleHandsFree}
          style={[
            styles.toolPill,
            {
              backgroundColor: handsFreeEnabled ? colors.tealSurface : 'transparent',
              borderColor: handsFreeEnabled ? colors.teal : colors.border,
            },
          ]}
        >
          <AmenaIcon
            name="mic"
            size={15}
            color={handsFreeEnabled ? colors.teal : colors.textMuted}
          />
          <Text style={[styles.toolLabel, { color: colors.text }]}>
            {t.voiceAssistant.handsFreeLabel}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.voiceAssistant.resetLabel}
          onPress={() => void handleResetConversation()}
          style={[styles.toolPill, { borderColor: colors.border }]}
        >
          <Text style={[styles.toolLabel, { color: colors.textMuted }]}>
            {t.voiceAssistant.resetLabel}
          </Text>
        </Pressable>
      </View>

      <View style={[styles.feedBox, { backgroundColor: colors.background, borderColor: colors.border }]}>
        <FlatList
          data={messages}
          renderItem={renderMessage}
          keyExtractor={keyExtractor}
          scrollEnabled={false}
          contentContainerStyle={styles.feedContent}
          ListFooterComponent={
            phase === 'listening' ? (
              <View style={[styles.interimPill, { borderColor: colors.primary }]}>
                <Text style={[styles.interimText, { color: colors.text }]}>
                  {interimTranscript || t.voiceAssistant.interimPlaceholder}
                </Text>
              </View>
            ) : undefined
          }
        />
      </View>

      {showEmergencyBanner ? <UrgencySamuBanner urgency={emergencyUrgency} /> : null}

      {caseState === 'NEEDS_CONFIRMATION' ? (
        <View
          style={[
            styles.confirmHint,
            { backgroundColor: colors.warningSurface, borderColor: colors.warning },
          ]}
        >
          <Text style={[styles.confirmHintText, { color: colors.warning }]}>
            {t.voiceAssistant.confirmOrSayYes}
          </Text>
        </View>
      ) : null}

      {permissionDenied ? (
        <Text accessibilityRole="alert" style={[styles.notice, { color: colors.danger }]}>
          {t.voiceAssistant.permissionDenied}
        </Text>
      ) : null}

      {!recognitionSupported ? (
        <Text style={[styles.notice, { color: colors.textMuted }]}>
          {t.voiceAssistant.micUnavailableFallback}
        </Text>
      ) : null}

      <View style={styles.samplesSection}>
        <Text style={[styles.samplesLabel, { color: colors.textMuted }]}>
          {t.voiceAssistant.quickExamplesLabel}
        </Text>
        <View style={styles.samplesRow}>
          {quickSamples.map((sample) => (
            <Pressable
              key={sample}
              accessibilityRole="button"
              accessibilityLabel={sample}
              onPress={() => void submitVoiceSample(sample)}
              style={[
                styles.sampleChip,
                { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.sampleText, { color: colors.text }]}>{sample}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={[styles.dock, { borderTopColor: colors.divider }]}>
        <VoiceOrb
          phase={phase}
          audioLevel={audioLevel}
          accessibilityLabel={orbAccessibilityLabel}
          onPress={() => void handleOrbPress()}
        />

        {phase === 'listening' || phase === 'speaking' ? (
          <TouchButton
            label={t.voiceAssistant.cancelLabel}
            variant="outline"
            compact
            onPress={() => void handleCancelListening()}
            style={styles.cancelBtn}
          />
        ) : null}
      </View>
    </AmenaCard>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  titleRow: {
    flex: 1,
    minWidth: 190,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  titleBlock: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 15.5,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 16,
  },
  toolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  toolPill: {
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  toolLabel: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  feedBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 10,
    minHeight: 120,
  },
  feedContent: {
    gap: SPACING.sm,
  },
  bubbleRow: {
    flexDirection: 'row',
  },
  bubbleRowUser: {
    justifyContent: 'flex-end',
  },
  bubbleRowAssistant: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '88%',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 2,
  },
  bubbleMeta: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  bubbleLang: {
    fontSize: 10,
    fontWeight: '700',
    opacity: 0.85,
  },
  bubbleText: {
    fontSize: 14,
    lineHeight: 20,
  },
  interimPill: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 8,
    marginTop: 4,
  },
  interimText: {
    fontSize: 13.5,
    fontStyle: 'italic',
  },
  confirmHint: {
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  confirmHintText: {
    fontSize: 13,
    fontWeight: '600',
  },
  notice: {
    fontSize: 12.5,
    fontWeight: '600',
  },
  samplesSection: {
    gap: 6,
  },
  samplesLabel: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  samplesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  sampleChip: {
    minHeight: MIN_TOUCH_TARGET,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
  },
  sampleText: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  dock: {
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  cancelBtn: {
    alignSelf: 'center',
    minWidth: 132,
  },
});
