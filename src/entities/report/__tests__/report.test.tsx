import React from 'react';
import { render } from '@testing-library/react-native';
import {
  DEFAULT_EMERGENCY_CONTACTS,
  IMAGING_LIMITATION_TEXT,
  ReportDTO,
  SAFETY_WORDING,
} from '@/shared/config/contract';
import { I18nProvider } from '@/shared/i18n/useTranslation';
import { ReportView, UrgencySamuBanner } from '@/entities/report';

function makeReport(overrides: Partial<ReportDTO> = {}): ReportDTO {
  return {
    schema_version: '1.0.0',
    case_id: 'case-synthetic-0001',
    state: 'DOCTOR_REVIEW',
    urgency: {
      emergency: false,
      urgency_label: 'ROUTINE',
      emergency_contact: { ...DEFAULT_EMERGENCY_CONTACTS },
      doctor_always_in_loop: true,
      wording: { ...SAFETY_WORDING },
    },
    wording: { ...SAFETY_WORDING },
    possible_causes: ['Synthetic upper airway irritation'],
    findings: ['Synthetic finding for doctor review'],
    partial: false,
    warnings: [],
    model_versions: [{ slot: 'imaging', adapter: 'mock', version: 'TBD' }],
    reviewed_by: 'pending',
    calibrated_confidence: 0.62,
    grad_cam_available: true,
    grad_cam_note: IMAGING_LIMITATION_TEXT,
    ...overrides,
  };
}

describe('entities/report (safety wording, SAMU 190, partial, confidence, Grad-CAM)', () => {
  it('always displays SAMU 190, police 197, civil protection 198, and clinician pending note', async () => {
    const { getAllByText, getByText } = await render(
      <I18nProvider initialLocale="en">
        <UrgencySamuBanner urgency={makeReport().urgency} />
      </I18nProvider>
    );

    expect(getAllByText(/190/).length).toBeGreaterThanOrEqual(1);
    expect(getByText(/197/)).toBeTruthy();
    expect(getByText(/198/)).toBeTruthy();
    expect(getByText(/pending/i)).toBeTruthy();
  });

  it('shows possible causes + findings wording (never diagnosis), Grad-CAM limitation, low confidence routing, and partial warning', async () => {
    const report = makeReport({
      partial: true,
      warnings: ['Imaging failed; triage delivered with warning.'],
      reupload_reason: 'Blurry slice detected',
    });

    const { getByText, queryByText } = await render(
      <I18nProvider initialLocale="en">
        <ReportView report={report} />
      </I18nProvider>
    );

    expect(getByText(/possible causes to discuss with a doctor/i)).toBeTruthy();
    expect(getByText(/findings for the doctor to review/i)).toBeTruthy();
    expect(getByText(/not a medical device/i)).toBeTruthy();
    expect(getByText(/Imaging failed; triage delivered with warning/i)).toBeTruthy();
    expect(getByText(/Blurry slice detected/i)).toBeTruthy();
    expect(getByText(/62%/)).toBeTruthy();
    expect(getByText(/Low confidence: routed to human doctor review/i)).toBeTruthy();
    expect(getByText(IMAGING_LIMITATION_TEXT)).toBeTruthy();
    expect(queryByText(/you have/i)).toBeNull();
  });
});
