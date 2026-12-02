import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { CASE_STATES } from '@/shared/config/contract';
import {
  CaseStateBadge,
  CaseSummaryCard,
  getCaseStateTone,
  isFailedRetryable,
  needsPatientConfirmation,
  needsImagingReupload,
} from '@/entities/case';

describe('entities/case', () => {
  it('maps all 13 CaseState values without missing or inventing a 14th state', () => {
    expect(CASE_STATES).toHaveLength(13);
    for (const state of CASE_STATES) {
      expect(['neutral', 'warning', 'danger', 'success']).toContain(getCaseStateTone(state));
    }
    expect(getCaseStateTone('EMERGENCY')).toBe('danger');
    expect(getCaseStateTone('FAILED')).toBe('danger');
    expect(getCaseStateTone('VALIDATED')).toBe('success');
    expect(getCaseStateTone('NEEDS_CONFIRMATION')).toBe('warning');
    expect(getCaseStateTone('NEEDS_REUPLOAD')).toBe('warning');
    expect(needsPatientConfirmation('NEEDS_CONFIRMATION')).toBe(true);
    expect(needsImagingReupload('NEEDS_REUPLOAD')).toBe(true);
    expect(isFailedRetryable('FAILED')).toBe(true);
  });

  it('renders CaseStateBadge and CaseSummaryCard with accessible tap target', async () => {
    const onSelect = jest.fn();
    const { getByText, getByRole } = await render(
      <>
        <CaseStateBadge state="DOCTOR_REVIEW" />
        <CaseSummaryCard
          caseId="case-synthetic-0001"
          state="DOCTOR_REVIEW"
          urgencyLabel="ROUTINE"
          partial
          onPress={onSelect}
        />
      </>
    );

    expect(getByText('case-synthetic-0001')).toBeTruthy();
    await fireEvent.press(getByRole('button'));
    expect(onSelect).toHaveBeenCalledWith('case-synthetic-0001');
  });
});
