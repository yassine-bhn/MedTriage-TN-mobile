import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CaseState, IMAGING_LIMITATION_TEXT, ReportDTO } from '@/shared/config';
import { useTranslation } from '@/shared/i18n';
import { AmenaCard, AmenaIcon, AmenaIconTile, StatusBadge, useAppTheme } from '@/shared/ui';
import { UrgencySamuBanner } from './UrgencySamuBanner';

const LOW_CONFIDENCE_THRESHOLD = 0.75;

function getPipelineStepIndex(state: CaseState): number {
  switch (state) {
    case 'CREATED':
    case 'INPUT_READY':
      return 0;
    case 'ASR_RUNNING':
    case 'NEEDS_CONFIRMATION':
      return 1;
    case 'TRIAGE_RUNNING':
    case 'IMAGING_RUNNING':
    case 'NEEDS_REUPLOAD':
    case 'REPORT_PENDING':
    case 'REPORT_READY':
    case 'DOCTOR_REVIEW':
    case 'EMERGENCY':
      return 2;
    case 'VALIDATED':
      return 4;
    case 'FAILED':
      return 2;
  }
}

/** Amena-styled triage report modeled on 10 · Prescription detail (timeline + item cards). */
export const ReportView = React.memo(function ReportView({
  report,
}: {
  report: ReportDTO;
}) {
  const { colors } = useAppTheme();
  const { t } = useTranslation();

  const confidence = report.calibrated_confidence;
  const isLowConfidence =
    typeof confidence === 'number' && confidence < LOW_CONFIDENCE_THRESHOLD;
  const stepIdx = getPipelineStepIndex(report.state);

  const steps = [
    { key: 'intake', label: 'Symptom intake', done: stepIdx > 0, active: stepIdx === 0 },
    { key: 'confirm', label: 'Transcript check', done: stepIdx > 1, active: stepIdx === 1 },
    { key: 'review', label: 'Doctor review', done: stepIdx > 2, active: stepIdx === 2 },
    { key: 'validated', label: `Validated (${report.reviewed_by ?? 'pending'})`, done: stepIdx >= 4, active: false },
  ];

  return (
    <View style={styles.container}>
      <UrgencySamuBanner urgency={report.urgency} />

      <AmenaCard tone="info">
        <View style={styles.cardHeader}>
          <AmenaIconTile icon="shield" tone="info" size={36} />
          <View style={styles.flexOne}>
            <Text style={[styles.disclaimer, { color: colors.text }]}>
              {t.disclaimers.notMedicalDevice}
            </Text>
            <Text style={[styles.disclaimer, { color: colors.textMuted }]}>
              {t.disclaimers.noDiagnosis}
            </Text>
            <Text style={[styles.disclaimer, { color: colors.textMuted }]}>
              {t.disclaimers.doctorInLoop}
            </Text>
          </View>
        </View>
      </AmenaCard>

      <AmenaCard>
        {steps.map((step, idx) => {
          const isLast = idx === steps.length - 1;
          return (
            <View key={step.key} style={styles.timelineRow}>
              <View style={styles.timelineRail}>
                {step.done ? (
                  <View style={[styles.nodeDone, { backgroundColor: colors.primary }]}>
                    <AmenaIcon name="check" size={11} color="#FFFFFF" strokeWidth={2.8} />
                  </View>
                ) : step.active ? (
                  <View style={[styles.nodeActive, { backgroundColor: colors.primary }]}>
                    <View style={styles.nodeActiveInner} />
                  </View>
                ) : (
                  <View style={[styles.nodePending, { backgroundColor: colors.divider }]} />
                )}
                {!isLast ? (
                  <View
                    style={[
                      styles.railLine,
                      { backgroundColor: step.done ? colors.primary : colors.border },
                    ]}
                  />
                ) : null}
              </View>
              <View style={isLast ? styles.stepBodyLast : styles.stepBody}>
                <Text
                  style={[
                    styles.stepTitle,
                    {
                      color: step.active
                        ? colors.primary
                        : step.done
                          ? colors.text
                          : colors.textMuted,
                    },
                  ]}
                >
                  {step.label}
                </Text>
              </View>
            </View>
          );
        })}
      </AmenaCard>

      {report.partial || (report.warnings && report.warnings.length > 0) ? (
        <AmenaCard tone="warning">
          <View accessibilityRole="alert" style={styles.gapXs}>
            <Text style={[styles.sectionTitle, { color: colors.warning }]}>
              {t.report.partialWarning}
            </Text>
            {report.warnings?.map((warning, idx) => (
              <Text key={`warn-${idx}`} style={[styles.body, { color: colors.text }]}>
                {warning}
              </Text>
            ))}
          </View>
        </AmenaCard>
      ) : null}

      {report.reupload_reason ? (
        <AmenaCard tone="warning">
          <Text style={[styles.sectionTitle, { color: colors.warning }]}>
            {t.triage.reuploadBanner}
          </Text>
          <Text style={[styles.body, { color: colors.text }]}>{report.reupload_reason}</Text>
        </AmenaCard>
      ) : null}

      {typeof confidence === 'number' ? (
        <AmenaCard>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {`${t.report.confidenceLabel}: ${Math.round(confidence * 100)}%`}
            </Text>
            <StatusBadge
              label={isLowConfidence ? 'LOW -> HUMAN' : 'CALIBRATED'}
              tone={isLowConfidence ? 'warning' : 'success'}
            />
          </View>
          <View style={[styles.progressTrack, { backgroundColor: colors.infoSurface }]}>
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: isLowConfidence ? colors.warning : colors.primary,
                  width: `${Math.max(8, Math.min(100, Math.round(confidence * 100)))}%`,
                },
              ]}
            />
          </View>
          {isLowConfidence ? (
            <Text style={[styles.body, { color: colors.warning }]}>
              {t.report.lowConfidenceHumanNote}
            </Text>
          ) : null}
        </AmenaCard>
      ) : null}

      <AmenaCard>
        <View style={styles.cardHeader}>
          <AmenaIconTile icon="stethoscope" tone="teal" size={36} />
          <Text style={[styles.sectionTitle, styles.flexOne, { color: colors.text }]}>
            {t.report.possibleCausesHeading}
          </Text>
        </View>
        {(report.possible_causes && report.possible_causes.length > 0
          ? report.possible_causes
          : ['None listed; awaiting doctor review.']
        ).map((cause, idx) => (
          <View
            key={`cause-${idx}`}
            style={[styles.itemRow, { backgroundColor: colors.surfaceElevated }]}
          >
            <View style={[styles.bulletDot, { backgroundColor: colors.teal }]} />
            <Text style={[styles.body, styles.flexOne, { color: colors.text }]}>{cause}</Text>
          </View>
        ))}
      </AmenaCard>

      <AmenaCard>
        <View style={styles.cardHeader}>
          <AmenaIconTile icon="fileText" tone="success" size={36} />
          <View style={styles.flexOne}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              {t.report.findingsHeading}
            </Text>
            <Text style={[styles.meta, { color: colors.textMuted }]}>
              {`${t.report.reviewedByLabel}: ${report.reviewed_by ?? 'pending'}`}
            </Text>
          </View>
        </View>
        {(report.findings && report.findings.length > 0
          ? report.findings
          : ['Pending doctor review.']
        ).map((finding, idx) => (
          <View
            key={`finding-${idx}`}
            style={[styles.itemRow, { backgroundColor: colors.surfaceElevated }]}
          >
            <View style={[styles.bulletDot, { backgroundColor: colors.primary }]} />
            <Text style={[styles.body, styles.flexOne, { color: colors.text }]}>{finding}</Text>
          </View>
        ))}
      </AmenaCard>

      {report.grad_cam_available ? (
        <AmenaCard>
          <View style={styles.cardHeader}>
            <AmenaIconTile icon="image" tone="info" size={36} />
            <View style={styles.flexOne}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {t.report.gradCamHeading}
              </Text>
              <Text style={[styles.meta, { color: colors.textMuted }]}>
                {report.grad_cam_note || IMAGING_LIMITATION_TEXT}
              </Text>
            </View>
          </View>
        </AmenaCard>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  flexOne: {
    flex: 1,
    gap: 2,
  },
  gapXs: {
    gap: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  body: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  disclaimer: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  meta: {
    fontSize: 12,
    lineHeight: 16,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  progressTrack: {
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: 6,
    borderRadius: 999,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  bulletDot: {
    width: 7,
    height: 7,
    borderRadius: 999,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timelineRail: {
    alignItems: 'center',
  },
  nodeDone: {
    width: 20,
    height: 20,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeActive: {
    width: 20,
    height: 20,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeActiveInner: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  nodePending: {
    width: 20,
    height: 20,
    borderRadius: 999,
  },
  railLine: {
    width: 2,
    flex: 1,
    minHeight: 14,
  },
  stepBody: {
    flex: 1,
    paddingBottom: 12,
  },
  stepBodyLast: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 13.5,
    fontWeight: '600',
    lineHeight: 20,
  },
});
