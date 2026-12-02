/**
 * Extension API DTOs and command/query payloads for Amena-mobile v1 screens.
 * Handed off to backend department as features F-DEV-16 .. F-DEV-20.
 *
 * Non-negotiables:
 * - Frozen `medtriage.openapi.yaml` (`schema_version` 1.0.0) remains untouched.
 * - Synthetic demo data only; no real patient data; no PII in logs or tokens.
 * - AI triage NEVER generates prescriptions/dosages; Rx DTOs represent clinician-signed records only (`needs-human`).
 */

import { Role, SCHEMA_VERSION } from './contract';

export interface AmenaProfileDTO {
  schema_version: typeof SCHEMA_VERSION;
  actor_id: string;
  role: Role;
  display_name: string;
  initials: string;
  contact_handle: string;
  masked_contact: string;
  phone: string;
  verified: boolean;
  preferred_locale: 'fr' | 'ar-TN' | 'en';
  notifications_push: boolean;
  notifications_email: boolean;
  otp_enabled: boolean;
  document_count: number;
}

export interface UpdateProfilePayload {
  display_name?: string;
  phone?: string;
  preferred_locale?: 'fr' | 'ar-TN' | 'en';
  notifications_push?: boolean;
  notifications_email?: boolean;
  otp_enabled?: boolean;
}

export interface RegisterPayload {
  full_name: string;
  contact_handle: string;
  phone: string;
  password: string;
  role?: 'patient' | 'doctor';
}

export interface LoginPayload {
  contact_handle: string;
  password: string;
}

export interface OtpRequestPayload {
  contact_handle: string;
  purpose: 'verify_account' | 'login' | 'password_reset';
}

export interface OtpVerifyPayload {
  contact_handle: string;
  code: string;
}

export interface AuthTokenResponse {
  schema_version: typeof SCHEMA_VERSION;
  access_token: string;
  refresh_token: string;
  actor_id: string;
  role: Role;
  verified: boolean;
  otp_required?: boolean;
  profile: AmenaProfileDTO;
}

export interface OtpRequestResponse {
  schema_version: typeof SCHEMA_VERSION;
  accepted: boolean;
  masked_contact: string;
  expires_in_seconds: number;
  demo_code_hint: string;
}

export type DoctorSpecialty =
  | 'General medicine'
  | 'Dentistry'
  | 'Orthodontics'
  | 'Surgery'
  | 'Pulmonology';

export interface DoctorServiceDTO {
  service_id: string;
  name: string;
  duration_min: number;
  mode: string;
  price_tnd: number;
}

export interface DoctorSummaryDTO {
  doctor_id: string;
  initials: string;
  name: string;
  specialty: DoctorSpecialty;
  clinic: string;
  city: string;
  rating: number;
  review_count: number;
  next_available: string;
  accent_tone: 'blue' | 'green' | 'teal';
  is_favorite: boolean;
}

export interface DoctorProfileDTO extends DoctorSummaryDTO {
  experience_years: number;
  patient_count_label: string;
  about: string;
  languages: string[];
  services: DoctorServiceDTO[];
}

export interface DayAvailabilityDTO {
  date_iso: string;
  day_short: string;
  day_num: string;
  available_count: number;
  slots: Array<{
    time: string;
    available: boolean;
  }>;
}

export interface DoctorAvailabilityDTO {
  doctor_id: string;
  days: DayAvailabilityDTO[];
}

export type AppointmentStatus = 'ACCEPTED' | 'PENDING' | 'COMPLETED' | 'CANCELLED';
export type VisitMode = 'in_clinic' | 'home_visit';

export interface AppointmentDTO {
  appointment_id: string;
  doctor_id: string;
  doctor_name: string;
  doctor_initials: string;
  doctor_tone: 'blue' | 'green' | 'teal';
  specialty: string;
  service_name: string;
  clinic: string;
  cabinet: string;
  date_iso: string;
  date_label: string;
  time_range: string;
  status: AppointmentStatus;
  visit_mode: VisitMode;
  urgent_flag: boolean;
  linked_case_id?: string;
  month_label: string;
}

export interface BookAppointmentPayload {
  doctor_id: string;
  service_name?: string;
  date_iso: string;
  date_label: string;
  time: string;
  visit_mode: VisitMode;
  urgent_flag: boolean;
  idempotency_key: string;
}

export interface RescheduleAppointmentPayload {
  appointment_id: string;
  date_iso: string;
  date_label: string;
  time: string;
  idempotency_key: string;
}

export interface CancelAppointmentPayload {
  appointment_id: string;
  reason?: string;
  idempotency_key: string;
}

export type PrescriptionStatus = 'PROCESSING' | 'FULFILLED' | 'EXPIRED';

export interface PrescriptionTimelineStep {
  title: string;
  subtitle: string;
  state: 'done' | 'active' | 'pending' | 'error';
}

export interface PrescriptionItemDTO {
  item_id: string;
  label: string;
  instructions: string;
  status: 'READY' | 'PREPARING' | 'FULFILLED' | 'EXPIRED';
}

export interface PrescriptionSummaryDTO {
  rx_id: string;
  code: string;
  short_code: string;
  doctor_name: string;
  issued_label: string;
  valid_until_label: string;
  item_count: number;
  status: PrescriptionStatus;
  pharmacy_name?: string;
  step_index: 0 | 1 | 2 | 3;
}

export interface PrescriptionDetailDTO extends PrescriptionSummaryDTO {
  qr_payload: string;
  timeline: PrescriptionTimelineStep[];
  items: PrescriptionItemDTO[];
  doctor_signed: boolean;
  disclaimer: string;
}

export interface PharmacyDTO {
  pharmacy_id: string;
  name: string;
  distance_km: string;
  address: string;
}

export interface SendToPharmacyPayload {
  rx_id: string;
  pharmacy_id: string;
  idempotency_key: string;
}

export interface VerifyRxCodeResultDTO {
  valid: boolean;
  code: string;
  status: PrescriptionStatus | 'NOT_FOUND';
  doctor_name?: string;
  issued_label?: string;
  valid_until_label?: string;
  message: string;
}

export type NotificationCategory = 'appointment' | 'prescription' | 'reminder' | 'security';

export interface NotificationDTO {
  notification_id: string;
  category: NotificationCategory;
  group: 'TODAY' | 'EARLIER';
  title: string;
  body: string;
  time_ago: string;
  read: boolean;
  target_route?: 'Appointments' | 'Prescriptions' | 'Profile';
}

export interface NotificationsListDTO {
  unread_count: number;
  items: NotificationDTO[];
}
