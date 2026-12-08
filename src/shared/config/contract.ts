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

// ----------------------------- Case States List (GET /api/v1/cases) -----------------------------
export interface CaseStatesListDTO {
  schema_version: typeof SCHEMA_VERSION;
  states: CaseState[];
}

// ----------------------------- Accounts & JWT Auth (/api/accounts/*) -----------------------------
export interface JwtObtainPairPayload {
  username: string;
  password: string;
}

export interface JwtTokenPairDTO {
  access: string;
  refresh: string;
}

export interface JwtRefreshPayload {
  refresh: string;
}

export interface JwtRefreshResponseDTO {
  access: string;
  refresh?: string;
}

export interface JwtVerifyPayload {
  token: string;
}

export interface JwtBlacklistPayload {
  refresh: string;
}

export interface MeDTO {
  id: number | string;
  role: Role | null;
  is_active: boolean;
}

export interface RoleCheckDTO {
  ok: boolean;
  role: Role;
}

// ----------------------------- CH6 Prototype Mode (/api/v1/prototype*) -----------------------------
export const PROTOTYPE_COMMANDS = [
  'SubmitChatMessage',
  'AttachImage',
  'StartAnalysis',
  'EndVoiceCall',
  'RecordTranscription',
  'SetReportLanguage',
  'RequestReportTts',
  'ReserveVoiceAnalysis',
  'ValidateCase',
] as const;
export type PrototypeCommandName = (typeof PROTOTYPE_COMMANDS)[number];

export const PROTOTYPE_REPORT_LANGUAGES = ['DERJA_TN', 'FR', 'EN'] as const;
export type PrototypeReportLanguage = (typeof PROTOTYPE_REPORT_LANGUAGES)[number];

export interface PrototypeSafetyFlags {
  not_a_diagnosis: boolean;
  rules_before_models: boolean;
  red_flag_yaml_no_ml: boolean;
  emergency_samu_190: boolean;
  emergency_police_197: boolean;
  emergency_civil_protection_198: boolean;
  emergency_synchronous_vs_eventual: boolean;
  doctor_review_then_validated: boolean;
  real_doctor_confirms_including_medicine: boolean;
  no_medical_claims_from_voice: boolean;
  transcript_confirmation_mandatory: boolean;
  no_pii: boolean;
  no_silent_drop: boolean;
  schema_version: typeof SCHEMA_VERSION;
  patient_wording_possible_causes: string;
  patient_wording_findings_for_review: string;
  prototype_cannot_downgrade_safety: boolean;
  prototype_excluded_from_training_and_promotion: boolean;
  medication_only_via_doctor_confirmed_medicines_slot: boolean;
  no_medication_in_prototype: boolean;
  no_invented_dosage: boolean;
}

export interface PrototypeLabel {
  synthetic: boolean;
  clearly_labeled: boolean;
  no_real_clinical_output: boolean;
  not_mistakable_for_real_result: boolean;
  label_fr: string;
  label_ar_tn: string;
  label_en: string;
}

export interface PrototypeModeDTO {
  schema_version: typeof SCHEMA_VERSION;
  prototype_mode: boolean;
  safety: PrototypeSafetyFlags;
  prototype: PrototypeLabel | null;
  retained_screens_safety: string[];
}

export interface PrototypeReportContent {
  title: string;
  intro: string;
  possible: string;
  confirm: string;
  samu: string;
}

export interface PrototypeReportDTO {
  schema_version: typeof SCHEMA_VERSION;
  prototype_mode: boolean;
  synthetic: boolean;
  not_a_diagnosis: boolean;
  validation_state: 'DOCTOR_REVIEW';
  language: PrototypeReportLanguage;
  languages: PrototypeReportLanguage[];
  report: PrototypeReportContent;
  safety: PrototypeSafetyFlags;
}

export interface PrototypeAnalysisStep {
  key: string;
  done: boolean;
  label_fr: string;
}

export interface PrototypeAnalysisStatusDTO {
  schema_version: typeof SCHEMA_VERSION;
  prototype_mode: boolean;
  synthetic: boolean;
  steps: PrototypeAnalysisStep[];
  partial_results_valid: boolean;
  state: string;
  failed: boolean;
  retry: {
    safe: boolean;
    manual: boolean;
  };
  no_silent_drop: boolean;
}

export interface ReserveVoiceAnalysisDTO {
  schema_version: typeof SCHEMA_VERSION;
  accepted: boolean;
  noop: boolean;
  status: 'BIENTOT';
  no_clinical_output: boolean;
  no_medical_claims_from_voice: boolean;
  non_trained: boolean;
  no_silent_drop: boolean;
}

export interface PrototypeCommandResult {
  schema_version: typeof SCHEMA_VERSION;
  prototype_mode: boolean;
  command: PrototypeCommandName;
  accepted: boolean;
  noop_prototype: boolean;
  no_clinical_output: boolean;
  no_pii: boolean;
  no_medical_claims_from_voice: boolean;
  transcript_confirmation_mandatory: boolean;
  red_flag_first_synchronous_samu_190: boolean;
  emergency_samu_190: boolean;
  doctor_review_then_validated: boolean;
  not_fed_to_training_or_promotion: boolean;
  no_silent_drop: boolean;
  note_real_validation: string;
}

// ----------------------------- OpenAPI Schema (GET /api/schema/) -----------------------------
export interface OpenApiSchemaDTO {
  openapi: string;
  info: {
    title: string;
    version: string;
    description?: string;
  };
  paths: Record<string, unknown>;
  [key: string]: unknown;
}
