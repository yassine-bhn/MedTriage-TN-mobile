import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ReportDTO } from '@/shared/config';
import { createIdempotencyKey } from '@/shared/lib';
import { AmenaCard, AmenaIconTile, ScreenContainer, useAppTheme } from '@/shared/ui';
import { CaseStateBadge } from '@/entities/case';
import { ReportView } from '@/entities/report';
import { useAuthSession } from '@/features/auth-session';
import { DoctorValidationCard } from '@/features/doctor-validate';

/** Amena-styled doctor review & sign-off page modeled on 10 · Prescription detail. */
export function DoctorReviewPage({ caseId }: { caseId: string }) {
  const { colors } = useAppTheme();
  const { apiClient, session } = useAuthSession();
  const [report, setReport] = useState<ReportDTO | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const dto = await apiClient.getReport(caseId);
      setReport(dto);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load review case');
    }
  }, [apiClient, caseId]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleValidate = async ({
    finalLabel,
    signature,
  }: {
    finalLabel: string;
    signature: string;
  }) => {
    const actorId = session?.actorId ?? 'actor-synthetic-doctor-0001';
    await apiClient.validateReport({
      case_id: caseId,
      idempotency_key: createIdempotencyKey('ValidateReport'),
      actor_id: actorId,
      actor_role: 'doctor',
      reviewed_by: actorId,
      signature,
      final_label: finalLabel,
    });
    await load();
  };

  const handleReject = async (reason: string) => {
    const actorId = session?.actorId ?? 'actor-synthetic-doctor-0001';
    await apiClient.rejectReport({
      case_id: caseId,
      idempotency_key: createIdempotencyKey('RejectReport'),
      actor_id: actorId,
      actor_role: 'doctor',
      reason,
    });
    await load();
  };

  return (
    <ScreenContainer>
      <AmenaCard style={styles.summaryCard}>
        <View style={styles.headerRow}>
          <AmenaIconTile icon="stethoscope" tone="info" size={44} />
          <View style={styles.flexOne}>
            <Text style={[styles.eyebrow, { color: colors.textMuted }]}>DOCTOR REVIEW</Text>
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

      {report ? <ReportView report={report} /> : null}

      <DoctorValidationCard
        caseId={caseId}
        onValidate={handleValidate}
        onReject={handleReject}
      />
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
  error: {
    fontSize: 13.5,
    fontWeight: '600',
  },
});
