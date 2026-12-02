/**
 * Synthetic in-memory mock transport for Amena extension APIs (F-DEV-16 .. F-DEV-20).
 * Keeps frozen MedTriage-TN `mockTransport.ts` untouched.
 * Zero real PII, zero email literals matching EMAIL_RE, zero real secrets.
 */

import {
  AmenaProfileDTO,
  AppointmentDTO,
  AuthTokenResponse,
  BookAppointmentPayload,
  CancelAppointmentPayload,
  DayAvailabilityDTO,
  DoctorAvailabilityDTO,
  DoctorProfileDTO,
  DoctorSpecialty,
  DoctorSummaryDTO,
  LoginPayload,
  NotificationDTO,
  NotificationsListDTO,
  OtpRequestPayload,
  OtpRequestResponse,
  OtpVerifyPayload,
  PharmacyDTO,
  PrescriptionDetailDTO,
  PrescriptionSummaryDTO,
  RegisterPayload,
  RescheduleAppointmentPayload,
  SCHEMA_VERSION,
  SendToPharmacyPayload,
  UpdateProfilePayload,
  VerifyRxCodeResultDTO,
} from '@/shared/config';

const DEFAULT_PROFILE: AmenaProfileDTO = {
  schema_version: SCHEMA_VERSION,
  actor_id: 'actor-synthetic-patient-0001',
  role: 'patient',
  display_name: 'Patient Demo (Synthetic)',
  initials: 'PD',
  contact_handle: 'patient-synthetic-0001',
  masked_contact: 'pat••• (synthetic)',
  phone: '+216 00 000 001',
  verified: true,
  preferred_locale: 'fr',
  notifications_push: true,
  notifications_email: true,
  otp_enabled: true,
  document_count: 12,
};

const SEED_DOCTORS: DoctorProfileDTO[] = [
  {
    doctor_id: 'doc-synthetic-001',
    initials: 'AB',
    name: 'Dr. Synthetic A. (Clinique Amena)',
    specialty: 'Dentistry',
    clinic: 'Clinique Amena',
    city: 'Tunis',
    rating: 4.9,
    review_count: 184,
    next_available: 'Today 16:00',
    accent_tone: 'blue',
    is_favorite: false,
    experience_years: 10,
    patient_count_label: '1.6k',
    about: 'Synthetic demo clinician for preventive care, check-ups, and triage follow-up.',
    languages: ['Arabic', 'French', 'English'],
    services: [
      { service_id: 'srv-1', name: 'Consultation', duration_min: 30, mode: 'in clinic', price_tnd: 60 },
      { service_id: 'srv-2', name: 'Scaling & polishing', duration_min: 45, mode: 'in clinic', price_tnd: 75 },
      { service_id: 'srv-3', name: 'Follow-up check', duration_min: 20, mode: 'in clinic', price_tnd: 45 },
    ],
  },
  {
    doctor_id: 'doc-synthetic-002',
    initials: 'LM',
    name: 'Dr. Synthetic L. (Amena Studio)',
    specialty: 'Orthodontics',
    clinic: 'Amena Dental Studio',
    city: 'Tunis',
    rating: 4.8,
    review_count: 126,
    next_available: 'Tomorrow 09:30',
    accent_tone: 'green',
    is_favorite: true,
    experience_years: 12,
    patient_count_label: '1.2k',
    about: 'Synthetic demo specialist in alignment, preventive care, and follow-up review.',
    languages: ['Arabic', 'French', 'English'],
    services: [
      { service_id: 'srv-4', name: 'Consultation', duration_min: 30, mode: 'in studio', price_tnd: 60 },
      { service_id: 'srv-5', name: 'Braces adjustment', duration_min: 30, mode: 'in studio', price_tnd: 90 },
      { service_id: 'srv-6', name: 'Dental cleaning', duration_min: 45, mode: 'in studio', price_tnd: 45 },
    ],
  },
  {
    doctor_id: 'doc-synthetic-003',
    initials: 'SK',
    name: 'Dr. Synthetic S. (Cabinet Ariana)',
    specialty: 'Surgery',
    clinic: 'Cabinet Ariana',
    city: 'Ariana',
    rating: 4.7,
    review_count: 92,
    next_available: 'Wed 29 · 11:30',
    accent_tone: 'teal',
    is_favorite: false,
    experience_years: 8,
    patient_count_label: '890',
    about: 'Synthetic demo oral & general surgery clinician; doctor review always required.',
    languages: ['Arabic', 'French'],
    services: [
      { service_id: 'srv-7', name: 'Surgical consult', duration_min: 30, mode: 'in clinic', price_tnd: 80 },
      { service_id: 'srv-8', name: 'Post-op follow-up', duration_min: 20, mode: 'in clinic', price_tnd: 40 },
    ],
  },
  {
    doctor_id: 'doc-synthetic-004',
    initials: 'GM',
    name: 'Dr. Synthetic M. (General Triage)',
    specialty: 'General medicine',
    clinic: 'Centre Amena Tunis',
    city: 'Tunis',
    rating: 4.9,
    review_count: 210,
    next_available: 'Today 14:30',
    accent_tone: 'blue',
    is_favorite: false,
    experience_years: 14,
    patient_count_label: '2.4k',
    about: 'General medicine fallback & triage review clinician (F-DEV-15 deterministic routing).',
    languages: ['Arabic', 'French', 'English'],
    services: [
      { service_id: 'srv-9', name: 'Triage follow-up', duration_min: 30, mode: 'in clinic', price_tnd: 50 },
      { service_id: 'srv-10', name: 'Respiratory review', duration_min: 30, mode: 'in clinic', price_tnd: 65 },
    ],
  },
];

const SEED_DAYS: DayAvailabilityDTO[] = [
  {
    date_iso: '2026-12-07',
    day_short: 'MON',
    day_num: '26',
    available_count: 4,
    slots: [
      { time: '09:00', available: false },
      { time: '09:30', available: true },
      { time: '10:00', available: true },
      { time: '11:30', available: true },
      { time: '14:00', available: false },
      { time: '14:30', available: true },
      { time: '15:00', available: false },
      { time: '16:30', available: false },
    ],
  },
  {
    date_iso: '2026-12-08',
    day_short: 'TUE',
    day_num: '27',
    available_count: 5,
    slots: [
      { time: '09:00', available: false },
      { time: '09:30', available: true },
      { time: '10:00', available: false },
      { time: '11:30', available: true },
      { time: '14:00', available: true },
      { time: '14:30', available: true },
      { time: '15:00', available: false },
      { time: '16:30', available: true },
    ],
  },
  {
    date_iso: '2026-12-09',
    day_short: 'WED',
    day_num: '28',
    available_count: 6,
    slots: [
      { time: '09:00', available: true },
      { time: '09:30', available: false },
      { time: '10:00', available: true },
      { time: '11:30', available: true },
      { time: '14:00', available: true },
      { time: '14:30', available: true },
      { time: '15:00', available: true },
      { time: '16:30', available: false },
    ],
  },
  {
    date_iso: '2026-12-10',
    day_short: 'THU',
    day_num: '29',
    available_count: 2,
    slots: [
      { time: '09:00', available: false },
      { time: '09:30', available: false },
      { time: '10:00', available: true },
      { time: '11:30', available: false },
      { time: '14:00', available: false },
      { time: '14:30', available: true },
      { time: '15:00', available: false },
      { time: '16:30', available: false },
    ],
  },
  {
    date_iso: '2026-12-11',
    day_short: 'FRI',
    day_num: '30',
    available_count: 3,
    slots: [
      { time: '09:00', available: true },
      { time: '09:30', available: true },
      { time: '10:00', available: false },
      { time: '11:30', available: true },
      { time: '14:00', available: false },
      { time: '14:30', available: false },
      { time: '15:00', available: false },
      { time: '16:30', available: false },
    ],
  },
  {
    date_iso: '2026-12-12',
    day_short: 'SAT',
    day_num: '31',
    available_count: 2,
    slots: [
      { time: '09:00', available: true },
      { time: '09:30', available: false },
      { time: '10:00', available: true },
      { time: '11:30', available: false },
      { time: '14:00', available: false },
      { time: '14:30', available: false },
      { time: '15:00', available: false },
      { time: '16:30', available: false },
    ],
  },
];

const SEED_APPOINTMENTS: AppointmentDTO[] = [
  {
    appointment_id: 'appt-synthetic-001',
    doctor_id: 'doc-synthetic-001',
    doctor_name: 'Dr. Synthetic A.',
    doctor_initials: 'AB',
    doctor_tone: 'blue',
    specialty: 'Dentistry',
    service_name: 'Scaling & polishing',
    clinic: 'Clinique Amena, Tunis',
    cabinet: 'Cabinet A2',
    date_iso: '2026-12-08',
    date_label: 'Tue, Nov 4',
    time_range: '14:30 – 15:00',
    status: 'ACCEPTED',
    visit_mode: 'in_clinic',
    urgent_flag: false,
    month_label: 'November 2026',
  },
  {
    appointment_id: 'appt-synthetic-002',
    doctor_id: 'doc-synthetic-002',
    doctor_name: 'Dr. Synthetic L.',
    doctor_initials: 'LM',
    doctor_tone: 'green',
    specialty: 'Orthodontics',
    service_name: 'First consultation',
    clinic: 'Clinique Amena',
    cabinet: 'Room B1',
    date_iso: '2026-12-10',
    date_label: 'Tue, Oct 27',
    time_range: '10:00 – 10:30',
    status: 'PENDING',
    visit_mode: 'in_clinic',
    urgent_flag: false,
    month_label: 'October 2026',
  },
  {
    appointment_id: 'appt-synthetic-003',
    doctor_id: 'doc-synthetic-001',
    doctor_name: 'Dr. Synthetic A.',
    doctor_initials: 'AB',
    doctor_tone: 'blue',
    specialty: 'Dentistry',
    service_name: 'Check-up',
    clinic: 'Clinique Amena',
    cabinet: 'Cabinet A2',
    date_iso: '2026-10-02',
    date_label: 'Oct 2, 2026',
    time_range: '16:30 – 17:00',
    status: 'COMPLETED',
    visit_mode: 'in_clinic',
    urgent_flag: false,
    linked_case_id: 'case-synthetic-0001',
    month_label: 'October 2026',
  },
  {
    appointment_id: 'appt-synthetic-004',
    doctor_id: 'doc-synthetic-002',
    doctor_name: 'Dr. Synthetic L.',
    doctor_initials: 'LM',
    doctor_tone: 'green',
    specialty: 'Orthodontics',
    service_name: 'Consultation',
    clinic: 'Amena Dental Studio',
    cabinet: 'Room B1',
    date_iso: '2026-09-18',
    date_label: 'Sep 18, 2026',
    time_range: '10:00 – 10:30',
    status: 'COMPLETED',
    visit_mode: 'in_clinic',
    urgent_flag: false,
    month_label: 'October 2026',
  },
];

const SEED_PHARMACIES: PharmacyDTO[] = [
  {
    pharmacy_id: 'pharm-001',
    name: 'Pharmacie Centrale',
    distance_km: '0.4 km',
    address: 'Avenue Habib Bourguiba, Tunis',
  },
  {
    pharmacy_id: 'pharm-002',
    name: 'Pharmacie El Menzah',
    distance_km: '1.2 km',
    address: 'Rue de la Liberté, El Menzah',
  },
  {
    pharmacy_id: 'pharm-003',
    name: 'Pharmacie Ariana',
    distance_km: '2.6 km',
    address: 'Centre Ariana, Tunis',
  },
];

const RX_DISCLAIMER =
  'Doctor-signed synthetic demo record only. AI triage never generates prescriptions or dosages.';

const SEED_PRESCRIPTIONS: PrescriptionDetailDTO[] = [
  {
    rx_id: 'rx-synthetic-001',
    code: 'RX-8F3K2-2026',
    short_code: 'RX-8F3K2',
    doctor_name: 'Dr. Synthetic A.',
    issued_label: 'Oct 12',
    valid_until_label: 'valid until Nov 11',
    item_count: 2,
    status: 'PROCESSING',
    pharmacy_name: 'Pharmacie Centrale, Tunis',
    step_index: 2,
    qr_payload: 'amena:rx:RX-8F3K2-2026:synthetic',
    doctor_signed: true,
    disclaimer: RX_DISCLAIMER,
    timeline: [
      { title: 'Issued by Dr. Synthetic A.', subtitle: 'Oct 12, 2026 · 10:24 (signed)', state: 'done' },
      { title: 'Submitted to pharmacy', subtitle: 'Oct 12 · Pharmacie Centrale, Tunis', state: 'done' },
      { title: 'Being prepared', subtitle: '1 of 2 items ready (demo)', state: 'active' },
      { title: 'Fulfilled', subtitle: 'Awaiting pickup confirmation', state: 'pending' },
    ],
    items: [
      {
        item_id: 'rxi-1',
        label: 'Doctor-issued Care Item A (Synthetic)',
        instructions: 'Clinician-signed synthetic demo item · 21 units',
        status: 'READY',
      },
      {
        item_id: 'rxi-2',
        label: 'Doctor-issued Care Item B (Synthetic)',
        instructions: 'Clinician-signed synthetic demo item · 12 units',
        status: 'PREPARING',
      },
    ],
  },
  {
    rx_id: 'rx-synthetic-002',
    code: 'RX-2M7Q9-2026',
    short_code: 'RX-2M7Q9',
    doctor_name: 'Dr. Synthetic L.',
    issued_label: 'Sep 28',
    valid_until_label: 'picked up',
    item_count: 1,
    status: 'FULFILLED',
    pharmacy_name: 'Pharmacie El Menzah',
    step_index: 3,
    qr_payload: 'amena:rx:RX-2M7Q9-2026:synthetic',
    doctor_signed: true,
    disclaimer: RX_DISCLAIMER,
    timeline: [
      { title: 'Issued by Dr. Synthetic L.', subtitle: 'Sep 28, 2026 · 09:15 (signed)', state: 'done' },
      { title: 'Submitted to pharmacy', subtitle: 'Sep 28 · Pharmacie El Menzah', state: 'done' },
      { title: 'Prepared', subtitle: '1 of 1 item ready', state: 'done' },
      { title: 'Fulfilled', subtitle: 'Picked up at counter', state: 'done' },
    ],
    items: [
      {
        item_id: 'rxi-3',
        label: 'Doctor-issued Care Item C (Synthetic)',
        instructions: 'Clinician-signed synthetic demo item · completed',
        status: 'FULFILLED',
      },
    ],
  },
  {
    rx_id: 'rx-synthetic-003',
    code: 'RX-2H5D8-2025',
    short_code: 'RX-2H5D8',
    doctor_name: 'Dr. Synthetic A.',
    issued_label: 'Aug 30',
    valid_until_label: 'expired Aug 30',
    item_count: 2,
    status: 'EXPIRED',
    pharmacy_name: 'Pharmacie Centrale',
    step_index: 2,
    qr_payload: 'amena:rx:RX-2H5D8-2025:synthetic',
    doctor_signed: true,
    disclaimer: RX_DISCLAIMER,
    timeline: [
      { title: 'Issued by Dr. Synthetic A.', subtitle: 'Jul 31, 2025 · 10:24', state: 'done' },
      { title: 'Submitted to Pharmacie Centrale', subtitle: 'Aug 2, 2025 · Tunis', state: 'done' },
      { title: 'Expired before pickup', subtitle: 'Aug 30, 2025 · 30-day validity ended', state: 'error' },
    ],
    items: [
      {
        item_id: 'rxi-4',
        label: 'Doctor-issued Care Item A (Synthetic)',
        instructions: 'Clinician-signed synthetic demo item · expired',
        status: 'EXPIRED',
      },
      {
        item_id: 'rxi-5',
        label: 'Doctor-issued Care Item B (Synthetic)',
        instructions: 'Clinician-signed synthetic demo item · expired',
        status: 'EXPIRED',
      },
    ],
  },
];

const SEED_NOTIFICATIONS: NotificationDTO[] = [
  {
    notification_id: 'notif-001',
    category: 'appointment',
    group: 'TODAY',
    title: 'Appointment accepted',
    body: 'Dr. Synthetic A. confirmed your scaling on Tue, Nov 4 at 16:30.',
    time_ago: '8 min ago',
    read: false,
    target_route: 'Appointments',
  },
  {
    notification_id: 'notif-002',
    category: 'prescription',
    group: 'TODAY',
    title: 'Doctor-issued order ready for pickup',
    body: 'Order RX-8F3K2 is ready at Pharmacie Centrale — show your QR code.',
    time_ago: '1 h ago',
    read: false,
    target_route: 'Prescriptions',
  },
  {
    notification_id: 'notif-003',
    category: 'reminder',
    group: 'TODAY',
    title: 'Visit reminder',
    body: 'Your visit with Dr. Synthetic A. is today at 14:30. Arrive 10 min early.',
    time_ago: '3 h ago',
    read: true,
    target_route: 'Appointments',
  },
  {
    notification_id: 'notif-004',
    category: 'security',
    group: 'EARLIER',
    title: 'Account verified',
    body: 'Your synthetic verification code was confirmed. Booking is enabled.',
    time_ago: 'Mon',
    read: true,
    target_route: 'Profile',
  },
  {
    notification_id: 'notif-005',
    category: 'prescription',
    group: 'EARLIER',
    title: 'Order sent to pharmacy',
    body: 'RX-8F3K2 was submitted to Pharmacie Centrale.',
    time_ago: 'Oct 12',
    read: true,
    target_route: 'Prescriptions',
  },
];

interface AmenaMockState {
  profile: AmenaProfileDTO;
  doctors: DoctorProfileDTO[];
  appointments: AppointmentDTO[];
  prescriptions: PrescriptionDetailDTO[];
  notifications: NotificationDTO[];
  pendingOtpCode: string;
  pendingContact: string;
}

function cloneSeed(): AmenaMockState {
  return {
    profile: { ...DEFAULT_PROFILE },
    doctors: SEED_DOCTORS.map((d) => ({ ...d, services: d.services.map((s) => ({ ...s })) })),
    appointments: SEED_APPOINTMENTS.map((a) => ({ ...a })),
    prescriptions: SEED_PRESCRIPTIONS.map((p) => ({
      ...p,
      timeline: p.timeline.map((t) => ({ ...t })),
      items: p.items.map((i) => ({ ...i })),
    })),
    notifications: SEED_NOTIFICATIONS.map((n) => ({ ...n })),
    pendingOtpCode: '482910',
    pendingContact: DEFAULT_PROFILE.masked_contact,
  };
}

let state: AmenaMockState = cloneSeed();

export function resetAmenaMockStore(): void {
  state = cloneSeed();
}

function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function maskHandle(raw: string): string {
  const clean = raw.trim();
  if (!clean) return 'pat••• (synthetic)';
  return `${clean.slice(0, 3)}••• (synthetic)`;
}

export function mockRegisterAccount(payload: RegisterPayload): OtpRequestResponse {
  const role = payload.role ?? 'patient';
  const displayName = payload.full_name.trim() || 'Patient Demo (Synthetic)';
  state.profile = {
    ...state.profile,
    role,
    display_name: displayName,
    initials: computeInitials(displayName),
    contact_handle: payload.contact_handle.trim() || 'patient-synthetic-0001',
    masked_contact: maskHandle(payload.contact_handle),
    phone: payload.phone.trim() || '+216 00 000 001',
    verified: false,
  };
  state.pendingContact = state.profile.masked_contact;
  state.pendingOtpCode = '482910';
  return {
    schema_version: SCHEMA_VERSION,
    accepted: true,
    masked_contact: state.pendingContact,
    expires_in_seconds: 300,
    demo_code_hint: '482910',
  };
}

export function mockLoginWithPassword(payload: LoginPayload): AuthTokenResponse {
  if (!payload.contact_handle.trim() || payload.password.length < 4) {
    throw new Error('400 Bad Request: valid handle and password required');
  }
  const role = payload.contact_handle.toLowerCase().includes('doc') ? 'doctor' : 'patient';
  const actorId =
    role === 'doctor' ? 'actor-synthetic-doctor-0001' : 'actor-synthetic-patient-0001';
  state.profile = {
    ...state.profile,
    actor_id: actorId,
    role,
    contact_handle: payload.contact_handle.trim(),
    masked_contact: maskHandle(payload.contact_handle),
  };
  return {
    schema_version: SCHEMA_VERSION,
    access_token: `synthetic-jwt-${role}-session`,
    refresh_token: `synthetic-refresh-${role}`,
    actor_id: actorId,
    role,
    verified: state.profile.verified,
    profile: { ...state.profile },
  };
}

export function mockRequestOtp(payload: OtpRequestPayload): OtpRequestResponse {
  state.pendingContact = maskHandle(payload.contact_handle || state.profile.contact_handle);
  state.pendingOtpCode = '482910';
  return {
    schema_version: SCHEMA_VERSION,
    accepted: true,
    masked_contact: state.pendingContact,
    expires_in_seconds: 300,
    demo_code_hint: '482910',
  };
}

export function mockVerifyOtp(payload: OtpVerifyPayload): AuthTokenResponse {
  const code = payload.code.replace(/\s+/g, '');
  if (!/^\d{6}$/.test(code)) {
    throw new Error('400 Bad Request: 6-digit verification code required');
  }
  state.profile = {
    ...state.profile,
    verified: true,
  };
  return {
    schema_version: SCHEMA_VERSION,
    access_token: `synthetic-jwt-${state.profile.role}-verified`,
    refresh_token: `synthetic-refresh-${state.profile.role}`,
    actor_id: state.profile.actor_id,
    role: state.profile.role,
    verified: true,
    profile: { ...state.profile },
  };
}

export function mockRequestPasswordReset(contactHandle: string): { accepted: boolean; masked_contact: string } {
  return {
    accepted: true,
    masked_contact: maskHandle(contactHandle || state.profile.contact_handle),
  };
}

export function mockGetProfile(): AmenaProfileDTO {
  return { ...state.profile };
}

export function mockUpdateProfile(payload: UpdateProfilePayload): AmenaProfileDTO {
  const nextName = payload.display_name?.trim() || state.profile.display_name;
  state.profile = {
    ...state.profile,
    ...payload,
    display_name: nextName,
    initials: computeInitials(nextName),
  };
  return { ...state.profile };
}

export function mockGetDoctors(query?: string, specialty?: DoctorSpecialty | 'All'): DoctorSummaryDTO[] {
  const q = (query ?? '').trim().toLowerCase();
  return state.doctors
    .filter((doc) => {
      if (specialty && specialty !== 'All' && doc.specialty !== specialty) {
        return false;
      }
      if (!q) return true;
      return (
        doc.name.toLowerCase().includes(q) ||
        doc.specialty.toLowerCase().includes(q) ||
        doc.clinic.toLowerCase().includes(q) ||
        doc.services.some((s) => s.name.toLowerCase().includes(q))
      );
    })
    .map(({ experience_years: _e, patient_count_label: _p, about: _a, languages: _l, services: _s, ...summary }) => ({
      ...summary,
    }));
}

export function mockGetDoctorProfile(doctorId: string): DoctorProfileDTO {
  const found = state.doctors.find((d) => d.doctor_id === doctorId) ?? state.doctors[0];
  return { ...found, services: found.services.map((s) => ({ ...s })) };
}

export function mockGetDoctorSlots(doctorId: string): DoctorAvailabilityDTO {
  return {
    doctor_id: doctorId,
    days: SEED_DAYS.map((d) => ({ ...d, slots: d.slots.map((s) => ({ ...s })) })),
  };
}

export function mockToggleFavoriteDoctor(doctorId: string): { doctor_id: string; is_favorite: boolean } {
  const found = state.doctors.find((d) => d.doctor_id === doctorId);
  if (!found) {
    throw new Error('404 Doctor not found');
  }
  found.is_favorite = !found.is_favorite;
  return { doctor_id: found.doctor_id, is_favorite: found.is_favorite };
}

export function mockGetAppointments(): AppointmentDTO[] {
  return state.appointments.map((a) => ({ ...a }));
}

export function mockBookAppointment(payload: BookAppointmentPayload): AppointmentDTO {
  const doc = state.doctors.find((d) => d.doctor_id === payload.doctor_id) ?? state.doctors[0];
  const created: AppointmentDTO = {
    appointment_id: `appt-synthetic-${String(state.appointments.length + 1).padStart(3, '0')}`,
    doctor_id: doc.doctor_id,
    doctor_name: doc.name,
    doctor_initials: doc.initials,
    doctor_tone: doc.accent_tone,
    specialty: doc.specialty,
    service_name: payload.service_name || doc.services[0]?.name || 'Consultation',
    clinic: `${doc.clinic}, ${doc.city}`,
    cabinet: 'Cabinet A1',
    date_iso: payload.date_iso,
    date_label: payload.date_label,
    time_range: `${payload.time} – ${payload.time.slice(0, 2)}:30`,
    status: payload.urgent_flag ? 'ACCEPTED' : 'PENDING',
    visit_mode: payload.visit_mode,
    urgent_flag: payload.urgent_flag,
    month_label: 'December 2026',
  };
  state.appointments = [created, ...state.appointments];
  return { ...created };
}

export function mockRescheduleAppointment(payload: RescheduleAppointmentPayload): AppointmentDTO {
  const appt = state.appointments.find((a) => a.appointment_id === payload.appointment_id);
  if (!appt) throw new Error('404 Appointment not found');
  appt.date_iso = payload.date_iso;
  appt.date_label = payload.date_label;
  appt.time_range = `${payload.time} – ${payload.time.slice(0, 2)}:30`;
  return { ...appt };
}

export function mockCancelAppointment(payload: CancelAppointmentPayload): AppointmentDTO {
  const appt = state.appointments.find((a) => a.appointment_id === payload.appointment_id);
  if (!appt) throw new Error('404 Appointment not found');
  appt.status = 'CANCELLED';
  return { ...appt };
}

export function mockGetPrescriptions(): PrescriptionSummaryDTO[] {
  return state.prescriptions.map(
    ({ qr_payload: _q, timeline: _t, items: _i, doctor_signed: _ds, disclaimer: _d, ...summary }) => ({
      ...summary,
    })
  );
}

export function mockGetPrescriptionDetail(rxId: string): PrescriptionDetailDTO {
  const found = state.prescriptions.find((p) => p.rx_id === rxId) ?? state.prescriptions[0];
  return {
    ...found,
    timeline: found.timeline.map((t) => ({ ...t })),
    items: found.items.map((i) => ({ ...i })),
  };
}

export function mockGetPharmacies(): PharmacyDTO[] {
  return SEED_PHARMACIES.map((p) => ({ ...p }));
}

export function mockSendPrescriptionToPharmacy(payload: SendToPharmacyPayload): PrescriptionDetailDTO {
  const rx = state.prescriptions.find((p) => p.rx_id === payload.rx_id);
  const pharmacy = SEED_PHARMACIES.find((ph) => ph.pharmacy_id === payload.pharmacy_id);
  if (!rx || !pharmacy) {
    throw new Error('404 Prescription or pharmacy not found');
  }
  rx.pharmacy_name = pharmacy.name;
  rx.step_index = 2;
  rx.status = 'PROCESSING';
  rx.timeline = [
    rx.timeline[0],
    { title: 'Submitted to pharmacy', subtitle: `Today · ${pharmacy.name}`, state: 'done' },
    { title: 'Being prepared', subtitle: `${rx.item_count} items in queue (demo)`, state: 'active' },
    { title: 'Fulfilled', subtitle: 'Pay on pickup', state: 'pending' },
  ];
  return mockGetPrescriptionDetail(rx.rx_id);
}

export function mockRequestPrescriptionRenewal(rxId: string): PrescriptionDetailDTO {
  const rx = state.prescriptions.find((p) => p.rx_id === rxId);
  if (!rx) throw new Error('404 Prescription not found');
  rx.status = 'PROCESSING';
  rx.valid_until_label = 'renewal requested';
  rx.timeline = [
    ...rx.timeline.slice(0, 2),
    { title: 'Renewal requested', subtitle: 'Sent to doctor for review & signature', state: 'active' },
  ];
  return mockGetPrescriptionDetail(rx.rx_id);
}

export function mockVerifyPrescriptionCode(code: string): VerifyRxCodeResultDTO {
  const normalized = code.trim().toUpperCase();
  const match = state.prescriptions.find(
    (p) => p.code.toUpperCase() === normalized || p.short_code.toUpperCase() === normalized
  );
  if (!match) {
    return {
      valid: false,
      code: normalized,
      status: 'NOT_FOUND',
      message: 'No matching doctor-signed synthetic prescription code was found.',
    };
  }
  return {
    valid: match.status !== 'EXPIRED',
    code: match.code,
    status: match.status,
    doctor_name: match.doctor_name,
    issued_label: match.issued_label,
    valid_until_label: match.valid_until_label,
    message:
      match.status === 'EXPIRED'
        ? 'Code recognized, but validity ended after 30 days. Ask the doctor for renewal.'
        : 'Valid doctor-signed synthetic code. Ready for pharmacy verification.',
  };
}

export function mockGetNotifications(): NotificationsListDTO {
  const items = state.notifications.map((n) => ({ ...n }));
  return {
    unread_count: items.filter((n) => !n.read).length,
    items,
  };
}

export function mockMarkNotificationRead(notificationId: string): NotificationsListDTO {
  const found = state.notifications.find((n) => n.notification_id === notificationId);
  if (found) found.read = true;
  return mockGetNotifications();
}

export function mockMarkAllNotificationsRead(): NotificationsListDTO {
  state.notifications.forEach((n) => {
    n.read = true;
  });
  return mockGetNotifications();
}
