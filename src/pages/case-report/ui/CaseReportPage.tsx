import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ReportDTO } from '@/shared/config';
import { useTranslation } from '@/shared/i18n';
import { createIdempotencyKey } from '@/shared/lib';
import { AmenaCard, AmenaIconTile, ScreenContainer, useAppTheme } from '@/shared/ui';
import { CaseStateBadge } from '@/entities/case';
import { ReportView } from '@/entities/report';
import { ModelVersionsList } from '@/entities/model-registry';
import { useAuthSession } from '@/features/auth-session';
import { TranscriptConfirmCard } from '@/features/transcript-confirm';
import { ImagingUploadCard } from '@/features/imaging-upload';
import { CaseRetryBanner } from '@/features/case-retry';
import { VoiceConversationStage } from '@/features/voice-assistant';
import { VoiceRecorderCard } from '@/features/voice-record';
import { TextTriageForm } from '@/features/text-triage';

/** Amena-styled case detail & pipeline report modeled on 10 · Prescription detail. */
export function CaseReportPage({ caseId }: { caseId: string }) {
  const { colors } = useAppTheme();
  const { locale } = useTranslation();
  const { apiClient, session } = useAuthSession();
  const [report, setReport] = useState<ReportDTO | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const dto = await apiClient.getReport(caseId);
      setReport(dto);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load report');
    }
  }, [apiClient, caseId]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleResubmit = async (transcript: string) => {
    await apiClient.submitCase({
      case_id: caseId,
      idempotency_key: createIdempotencyKey('SubmitCase'),
      transcript,
      language: locale,
      submitted_by_role: session?.role ?? 'patient',
    });
    await load();
  };

  const handleConfirm = async (text: string) => {
    await apiClient.confirmTranscript({
      case_id: caseId,
      idempotency_key: createIdempotencyKey('ConfirmTranscript'),
      transcript: text,
      confirmed: true,
    });
    await load();
  };

  const handleReupload = async (reason: string) => {
    await apiClient.reuploadImaging({
      case_id: caseId,
      idempotency_key: createIdempotencyKey('ReuploadImaging'),
      reason,
    });
    await load();
  };

  const handleRetry = async () => {
    await apiClient.retryFailed({
      case_id: caseId,
      idempotency_key: createIdempotencyKey('RetryFailed'),
    });
    await load();
  };

  return (
    <ScreenContainer>
      <AmenaCard style={styles.summaryCard}>
        <View style={styles.headerRow}>
          <AmenaIconTile icon="fileText" tone="info" size={44} />
          <View style={styles.flexOne}>
            <Text style={[styles.eyebrow, { color: colors.textMuted }]}>TRIAGE CASE</Text>
            <Text style={[styles.caseId, { color: colors.text }]}>{caseId}</Text>
          </View>
          {report ? <CaseStateBadge state={report.state} /> : null}
        </View>
      </AmenaCard>

      {error ? (
        <AmenaCard tone="danger">
          <Text accessibilityRole="alert" style={[styles.error, { color: colors.danger }]}>
            {error}
          </Text>
        </AmenaCard>
      ) : null}

      {report && (report.state === 'CREATED' || report.state === 'INPUT_READY') ? (
        <>
          <VoiceConversationStage
            caseState={report.state}
            report={report}
            onSubmitTranscript={handleResubmit}
            onConfirmTranscript={handleConfirm}
          />
          <VoiceRecorderCard
            onRecordingCaptured={(draft) => {
              void handleResubmit(draft);
            }}
          />
          <TextTriageForm onSubmit={({ transcript }) => handleResubmit(transcript)} />
        </>
      ) : null}

      {report?.state === 'NEEDS_CONFIRMATION' ? (
        <TranscriptConfirmCard initialTranscript="" onConfirm={handleConfirm} />
      ) : null}

      {report?.state === 'NEEDS_REUPLOAD' ? (
        <ImagingUploadCard
          needsReupload
          reuploadReason={report.reupload_reason}
          onImageSelected={() => undefined}
          onRequestReupload={handleReupload}
        />
      ) : null}

      {report?.state === 'FAILED' ? (
        <CaseRetryBanner partial={report.partial} onRetry={handleRetry} />
      ) : null}

      {report ? (
        <>
          <ReportView report={report} />
          <AmenaCard>
            <ModelVersionsList models={report.model_versions} />
          </AmenaCard>
        </>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    borderRadius: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  flexOne: {
    flex: 1,
    gap: 2,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  caseId: {
    fontSize: 16.5,
    fontWeight: '800',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  error: {
    fontSize: 13.5,
    fontWeight: '600',
  },
});
