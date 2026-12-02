import { CaseState } from '@/shared/config';
import { BadgeTone } from '@/shared/ui';

const STATE_TONES: Record<CaseState, BadgeTone> = {
  CREATED: 'neutral',
  INPUT_READY: 'neutral',
  ASR_RUNNING: 'neutral',
  NEEDS_CONFIRMATION: 'warning',
  TRIAGE_RUNNING: 'neutral',
  IMAGING_RUNNING: 'neutral',
  NEEDS_REUPLOAD: 'warning',
  EMERGENCY: 'danger',
  REPORT_PENDING: 'neutral',
  REPORT_READY: 'neutral',
  DOCTOR_REVIEW: 'warning',
  VALIDATED: 'success',
  FAILED: 'danger',
};

export function getCaseStateTone(state: CaseState): BadgeTone {
  return STATE_TONES[state];
}

export function needsPatientConfirmation(state: CaseState): boolean {
  return state === 'NEEDS_CONFIRMATION';
}

export function needsImagingReupload(state: CaseState): boolean {
  return state === 'NEEDS_REUPLOAD';
}

export function isFailedRetryable(state: CaseState): boolean {
  return state === 'FAILED';
}

export function isEmergencyState(state: CaseState): boolean {
  return state === 'EMERGENCY';
}
