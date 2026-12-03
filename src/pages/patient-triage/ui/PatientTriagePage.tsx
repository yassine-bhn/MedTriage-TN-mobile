import React, { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useDispatch } from 'react-redux';
import { CaseState, ReportDTO } from '@/shared/config';
import { caseCreated } from '@/entities/case';
import { useTranslation } from '@/shared/i18n';
import { createIdempotencyKey, createSyntheticCaseId, isSpeechRecognitionAvailable } from '@/shared/lib';
import {
  AmenaCard,
  AmenaIcon,
  AmenaIconTile,
  MIN_TOUCH_TARGET,
  RADII,
  ScreenContainer,
  SPACING,
  useAppTheme,
  useResponsiveLayout,
} from '@/shared/ui';
import { CaseStateBadge } from '@/entities/case';
import { ReportView } from '@/entities/report';
import { useAuthSession } from '@/features/auth-session';
import { LocaleSwitcher } from '@/features/locale-switch';
import { VoiceConversationStage } from '@/features/voice-assistant';
import { VoiceRecorderCard } from '@/features/voice-record';
import { TextTriageForm } from '@/features/text-triage';
import { TranscriptConfirmCard } from '@/features/transcript-confirm';
import { ImagingUploadCard } from '@/features/imaging-upload';
import { CaseRetryBanner } from '@/features/case-retry';

export interface PatientTriagePageProps {
  onCaseCreated?: (caseId: string) => void;
  onOpenReport?: (caseId: string) => void;
}

type IntakeMode = 'voice' | 'text' | 'imaging';

/** Amena-styled voice-first patient home & Siri-like triage workflow. */
export function PatientTriagePage({ onCaseCreated }: PatientTriagePageProps) {
  const { colors } = useAppTheme();
  const { locale, t } = useTranslation();
  const { apiClient, session } = useAuthSession();
  const { useSplitView } = useResponsiveLayout();
  const dispatch = useDispatch();

  const [intakeMode, setIntakeMode] = useState<IntakeMode>('voice');
  const [activeCaseId, setActiveCaseId] = useState<string | null>(null);
  const [caseState, setCaseState] = useState<CaseState | null>(null);
  const [draftTranscript, setDraftTranscript] = useState<string>('');
  const [report, setReport] = useState<ReportDTO | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const refreshReport = async (caseId: string) => {
    const nextReport = await apiClient.getReport(caseId);
    setReport(nextReport);
    setCaseState(nextReport.state);
  };

  const handleSubmitSymptoms = async (transcriptText: string, languageOverride?: typeof locale) => {
    setErrorMessage(null);
    setSubmitting(true);
    try {
      const caseId = activeCaseId || createSyntheticCaseId();
      const res = await apiClient.submitCase({
        case_id: caseId,
        idempotency_key: createIdempotencyKey('SubmitCase'),
        transcript: transcriptText,
        language: languageOverride ?? locale,
        submitted_by_role: session?.role ?? 'patient',
      });
      setActiveCaseId(res.case_id);
      setCaseState(res.state);
      setDraftTranscript(transcriptText);
      dispatch(caseCreated(res.case_id)); // keep the case across tabs / remounts (Redux Toolkit)
      onCaseCreated?.(res.case_id);
      if (res.state !== 'NEEDS_CONFIRMATION') {
        await refreshReport(res.case_id);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Submission error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmTranscript = async (confirmedText: string) => {
    if (!activeCaseId) return;
    setErrorMessage(null);
    setSubmitting(true);
    try {
      const res = await apiClient.confirmTranscript({
        case_id: activeCaseId,
        idempotency_key: createIdempotencyKey('ConfirmTranscript'),
        transcript: confirmedText,
        confirmed: true,
      });
      setCaseState(res.state);
      setDraftTranscript(confirmedText);
      await refreshReport(activeCaseId);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Confirmation error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestReupload = async (reason: string) => {
    const caseId = activeCaseId || createSyntheticCaseId();
    setErrorMessage(null);
    setSubmitting(true);
    try {
      const res = await apiClient.reuploadImaging({
        case_id: caseId,
        idempotency_key: createIdempotencyKey('ReuploadImaging'),
        reason,
      });
      setActiveCaseId(res.case_id);
      setCaseState(res.state);
      dispatch(caseCreated(res.case_id));
      onCaseCreated?.(res.case_id);
      await refreshReport(res.case_id);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Re-upload error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleManualRetry = async () => {
    if (!activeCaseId) return;
    setErrorMessage(null);
    setSubmitting(true);
    try {
      const res = await apiClient.retryFailed({
        case_id: activeCaseId,
        idempotency_key: createIdempotencyKey('RetryFailed'),
      });
      setCaseState(res.state);
      await refreshReport(activeCaseId);
    } catch (err) {
      // Keep partial results valid; surface a retryable message instead of an unhandled rejection.
      setErrorMessage(err instanceof Error ? err.message : 'Retry failed — please try again');
    } finally {
      setSubmitting(false);
    }
  };

  const stepProgress =
    caseState === 'VALIDATED'
      ? 4
      : caseState === 'DOCTOR_REVIEW' || caseState === 'REPORT_READY' || caseState === 'EMERGENCY'
        ? 3
        : caseState === 'NEEDS_CONFIRMATION'
          ? 2
          : activeCaseId
            ? 1
            : 0;

  const confirmCard =
    caseState === 'NEEDS_CONFIRMATION' ? (
      <TranscriptConfirmCard
        initialTranscript={draftTranscript}
        confirming={submitting}
        onConfirm={handleConfirmTranscript}
      />
    ) : null;

  const [recognitionAvailable] = useState(() => isSpeechRecognitionAvailable());

  const voiceCard = (
    <>
      <VoiceConversationStage
        caseState={caseState}
        report={report}
        onSubmitTranscript={(text, lang) => handleSubmitSymptoms(text, lang)}
        onConfirmTranscript={handleConfirmTranscript}
      />
      {!recognitionAvailable ? (
        <VoiceRecorderCard
          onRecordingCaptured={(draft) => {
            void handleSubmitSymptoms(draft);
          }}
        />
      ) : null}
    </>
  );

  const textCard = (
    <TextTriageForm
      submitting={submitting}
      onSubmit={({ transcript }) => handleSubmitSymptoms(transcript)}
    />
  );

  const imagingCard = (
    <ImagingUploadCard
      needsReupload={caseState === 'NEEDS_REUPLOAD'}
      reuploadReason={report?.reupload_reason}
      onImageSelected={() => undefined}
      onRequestReupload={handleRequestReupload}
    />
  );

  const leftColumn = (
    <View style={styles.col}>
      {intakeMode === 'voice' ? (
        <>
          {voiceCard}
          {confirmCard}
          {textCard}
        </>
      ) : null}

      {intakeMode === 'text' ? (
        <>
          {textCard}
          {confirmCard}
        </>
      ) : null}

      {intakeMode === 'imaging' ? imagingCard : null}
    </View>
  );

  const rightColumn = (
    <View style={styles.col}>
      {(useSplitView || caseState === 'NEEDS_REUPLOAD') && intakeMode !== 'imaging'
        ? imagingCard
        : null}

      {activeCaseId && caseState ? (
        <AmenaCard>
          <View style={styles.statusRow}>
            <Text style={[styles.caseLabel, { color: colors.text }]}>{activeCaseId}</Text>
            <CaseStateBadge state={caseState} />
          </View>
        </AmenaCard>
      ) : null}

      {caseState === 'FAILED' ? (
        <CaseRetryBanner partial={report?.partial} onRetry={handleManualRetry} />
      ) : null}

      {report ? <ReportView report={report} /> : null}
    </View>
  );

  return (
    <ScreenContainer>
      <View style={styles.topHeader}>
        <View style={styles.greetingRow}>
          <LinearGradient
            colors={['#0A6399', '#006B5F']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>PT</Text>
          </LinearGradient>
          <View>
            <Text style={[styles.greetingSub, { color: colors.textMuted }]}>
              {t.auth.syntheticNotice.split(':')[0]}
            </Text>
            <Text style={[styles.greetingTitle, { color: colors.text }]}>{t.appTitle}</Text>
          </View>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.emergency.callSamu}
          onPress={() => void Linking.openURL('tel:190')}
          style={[
            styles.bellBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <AmenaIcon name="phone" size={18} color={colors.danger} />
        </Pressable>
      </View>

      <LocaleSwitcher />

      <LinearGradient
        colors={caseState === 'EMERGENCY' ? ['#BA1A1A', '#93000A'] : ['#0E7CC0', '#0A6399']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroCard}
      >
        <View style={styles.heroTop}>
          <Text style={styles.heroEyebrow}>
            {activeCaseId ? `CASE · ${activeCaseId}` : 'VOICE TRIAGE · SYNTHETIC'}
          </Text>
          <View style={styles.heroPill}>
            <View style={styles.heroPillDot} />
            <Text style={styles.heroPillText}>{caseState ? 'ACTIVE' : 'READY'}</Text>
          </View>
        </View>

        <Text style={styles.heroTitle}>
          {caseState === 'EMERGENCY'
            ? t.emergency.urgentTitle
            : t.disclaimers.doctorInLoop}
        </Text>

        <View style={styles.stepperRow}>
          {[0, 1, 2, 3].map((idx) => (
            <React.Fragment key={`step-${idx}`}>
              <View
                style={[
                  styles.stepDot,
                  { backgroundColor: stepProgress > idx ? '#FFFFFF' : 'rgba(255,255,255,0.32)' },
                ]}
              />
              {idx < 3 ? (
                <View
                  style={[
                    styles.stepBar,
                    { backgroundColor: stepProgress > idx + 1 ? '#FFFFFF' : 'rgba(255,255,255,0.28)' },
                  ]}
                />
              ) : null}
            </React.Fragment>
          ))}
        </View>
        <View style={styles.stepLabels}>
          <Text style={styles.stepLabelText}>Talk</Text>
          <Text style={styles.stepLabelText}>Confirm</Text>
          <Text style={styles.stepLabelText}>Triage</Text>
          <Text style={styles.stepLabelText}>Doctor</Text>
        </View>
      </LinearGradient>

      <View style={styles.quickGrid}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.voiceAssistant.voiceModeTab}
          accessibilityState={{ selected: intakeMode === 'voice' }}
          onPress={() => setIntakeMode('voice')}
          style={[
            styles.quickTile,
            {
              backgroundColor: intakeMode === 'voice' ? colors.surfaceInfoSoft : colors.surface,
              borderColor: intakeMode === 'voice' ? colors.primary : colors.border,
              borderWidth: intakeMode === 'voice' ? 1.5 : 1,
            },
          ]}
        >
          <AmenaIconTile icon="mic" tone="info" size={36} />
          <Text numberOfLines={1} style={[styles.quickLabel, { color: colors.text }]}>
            {t.voiceAssistant.voiceModeTab}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.voiceAssistant.textModeTab}
          accessibilityState={{ selected: intakeMode === 'text' }}
          onPress={() => setIntakeMode('text')}
          style={[
            styles.quickTile,
            {
              backgroundColor: intakeMode === 'text' ? colors.surfaceInfoSoft : colors.surface,
              borderColor: intakeMode === 'text' ? colors.primary : colors.border,
              borderWidth: intakeMode === 'text' ? 1.5 : 1,
            },
          ]}
        >
          <AmenaIconTile icon="fileText" tone="success" size={36} />
          <Text numberOfLines={1} style={[styles.quickLabel, { color: colors.text }]}>
            {t.voiceAssistant.textModeTab}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.voiceAssistant.imagingModeTab}
          accessibilityState={{ selected: intakeMode === 'imaging' }}
          onPress={() => setIntakeMode('imaging')}
          style={[
            styles.quickTile,
            {
              backgroundColor: intakeMode === 'imaging' ? colors.surfaceInfoSoft : colors.surface,
              borderColor: intakeMode === 'imaging' ? colors.primary : colors.border,
              borderWidth: intakeMode === 'imaging' ? 1.5 : 1,
            },
          ]}
        >
          <AmenaIconTile icon="image" tone="teal" size={36} />
          <Text numberOfLines={1} style={[styles.quickLabel, { color: colors.text }]}>
            {t.voiceAssistant.imagingModeTab}
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.emergency.samuLabel}
          onPress={() => void Linking.openURL('tel:190')}
          style={[styles.quickTile, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <AmenaIconTile icon="phone" tone="danger" size={36} />
          <Text numberOfLines={1} style={[styles.quickLabel, { color: colors.danger }]}>
            SAMU 190
          </Text>
        </Pressable>
      </View>

      {errorMessage ? (
        <AmenaCard tone="danger">
          <Text accessibilityRole="alert" style={[styles.errText, { color: colors.danger }]}>
            {errorMessage}
          </Text>
        </AmenaCard>
      ) : null}

      <View style={useSplitView ? styles.splitRow : styles.stackCol}>
        {leftColumn}
        {rightColumn}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  greetingSub: {
    fontSize: 12,
    lineHeight: 16,
  },
  greetingTitle: {
    fontSize: 17,
    fontWeight: '800',
    lineHeight: 22,
  },
  bellBtn: {
    width: MIN_TOUCH_TARGET,
    height: MIN_TOUCH_TARGET,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    borderRadius: RADII.hero,
    padding: 18,
    gap: 10,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  heroEyebrow: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  heroPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderRadius: 999,
    paddingHorizontal: 9,
    height: 24,
    gap: 5,
  },
  heroPillDot: {
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  heroPillText: {
    color: '#FFFFFF',
    fontSize: 11.5,
    fontWeight: '700',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  stepDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
  },
  stepBar: {
    flex: 1,
    height: 3,
  },
  stepLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stepLabelText: {
    color: 'rgba(255,255,255,0.88)',
    fontSize: 11,
    fontWeight: '600',
  },
  quickGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  quickTile: {
    flex: 1,
    minHeight: MIN_TOUCH_TARGET,
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 6,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  quickLabel: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  splitRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    alignItems: 'flex-start',
  },
  stackCol: {
    gap: SPACING.md,
  },
  col: {
    flex: 1,
    gap: SPACING.md,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  caseLabel: {
    fontSize: 14,
    fontWeight: '700',
  },
  errText: {
    fontSize: 13.5,
    fontWeight: '600',
  },
});
