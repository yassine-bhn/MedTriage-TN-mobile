/**
 * Frozen OpenAPI contract constants and TypeScript DTOs/Commands (`schema_version` 1.0.0).
 * Source of truth: `departments/development/backend/contracts/openapi/medtriage.openapi.yaml`.
 *
 * Non-negotiables:
 * - Study/demo prototype; NOT a medical device; NEVER a diagnosis.
 * - No real patient data; no PII; no secrets; no raw audio; no patient images.
 * - No hard-coded model; `imaging` slot fixed; other slots `TBD`.
 * - Exactly 13 persisted states per `01-decisions.md` §3.8.
 */

export const SCHEMA_VERSION = '1.0.0' as const;

export const ROLES = ['patient', 'doctor', 'admin-ml'] as const;
export type Role = (typeof ROLES)[number];

export const CASE_STATES = [
  'CREATED',
  'INPUT_READY',
  'ASR_RUNNING',
  'NEEDS_CONFIRMATION',
  'TRIAGE_RUNNING',
  'IMAGING_RUNNING',
  'NEEDS_REUPLOAD',
  'EMERGENCY',
  'REPORT_PENDING',
  'REPORT_READY',
  'DOCTOR_REVIEW',
  'VALIDATED',
  'FAILED',
] as const;
export type CaseState = (typeof CASE_STATES)[number];

export const COMMANDS = [
  'SubmitCase',
  'ConfirmTranscript',
  'ReuploadImaging',
  'ValidateReport',
  'RejectReport',
  'RetryFailed',
] as const;
export type CommandName = (typeof COMMANDS)[number];

export const SAFETY_WORDING = {
  possible_causes_label: 'possible causes to discuss with a doctor',
  findings_label: 'findings for the doctor to review',
  no_diagnosis: true,
  doctor_always_in_loop: true,
  emergency_samu_190: true,
  not_a_medical_device: true,
} as const;

export interface Wording {
  possible_causes_label: 'possible causes to discuss with a doctor';
  findings_label: 'findings for the doctor to review';
  no_diagnosis: true;
  doctor_always_in_loop: true;
  emergency_samu_190: true;
  not_a_medical_device?: true;
}

export interface SamuEmergencyContact {
  service: 'SAMU';
  number: string;
  configurable: true;
  clinician_confirmed: boolean;
  reviewed_by: string;
  police?: string;
  civil_protection?: string;
}

export const DEFAULT_EMERGENCY_CONTACTS: SamuEmergencyContact = {
  service: 'SAMU',
  number: '190',
  configurable: true,
  clinician_confirmed: false,
  reviewed_by: 'pending',
  police: '197',
  civil_protection: '198',
};

export type UrgencyLabel = 'EMERGENCY' | 'ROUTINE' | 'UNKNOWN';

export interface Urgency {
  emergency: boolean;
  urgency_label: UrgencyLabel;
  emergency_contact: SamuEmergencyContact;
  doctor_always_in_loop: true;
  wording: Wording;
}

export const IMAGING_SLOT = 'imaging' as const;
export const IMAGING_LIMITATION_TEXT =
  'Trained on public 2D slices from a few sources; not clinically validated.' as const;

export interface ModelVersion {
  slot: string;
  adapter: string;
  version: string;
}

export interface CommandResult {
  schema_version: typeof SCHEMA_VERSION;
  case_id: string;
  state: CaseState;
  accepted: boolean;
  correlation_id: string;
  idempotency_key: string;
  model_versions: ModelVersion[];
  emitted_events?: Array<'FUSION_RESULT' | 'DOCTOR_VALIDATED'>;
}

export interface CaseDTO {
  schema_version: typeof SCHEMA_VERSION;
  case_id: string;
  state: CaseState;
  urgency: Urgency;
  model_versions: ModelVersion[];
  created_at?: string;
  updated_at?: string;
  partial?: boolean;
}

export interface ReportDTO {
  schema_version: typeof SCHEMA_VERSION;
  case_id: string;
  state: CaseState;
  urgency: Urgency;
  wording: Wording;
  possible_causes?: string[];
  findings?: string[];
  partial: boolean;
  warnings?: string[];
  model_versions: ModelVersion[];
  reviewed_by?: string;
  calibrated_confidence?: number;
  grad_cam_available?: boolean;
  grad_cam_note?: string;
  reupload_reason?: string;
}

export interface DoctorQueueItem {
  case_id: string;
  state: CaseState;
  urgency?: Urgency;
  model_versions?: ModelVersion[];
}

export interface DoctorQueueDTO {
  schema_version: typeof SCHEMA_VERSION;
  items: DoctorQueueItem[];
}

export interface ModelVersionsDTO {
  schema_version: typeof SCHEMA_VERSION;
  model_versions: ModelVersion[];
  imaging_slot: 'imaging';
  no_hardcoded_model: true;
}

export interface SubmitCasePayload {
  case_id: string;
  idempotency_key: string;
  transcript?: string;
  language?: string;
  submitted_by_role?: Role;
}

export interface ConfirmTranscriptPayload {
  case_id: string;
  idempotency_key: string;
  transcript?: string;
  confirmed: boolean;
}

export interface ReuploadImagingPayload {
  case_id: string;
  idempotency_key: string;
  reason?: string;
}

export interface ValidateReportPayload {
  case_id: string;
  idempotency_key: string;
  actor_id?: string;
  actor_role: 'doctor';
  signature?: string;
  reviewed_by?: string;
  final_label?: string;
}

export interface RejectReportPayload {
  case_id: string;
  idempotency_key: string;
  actor_id?: string;
  actor_role: 'doctor';
  reason?: string;
}

export interface RetryFailedPayload {
  case_id: string;
  idempotency_key: string;
}
