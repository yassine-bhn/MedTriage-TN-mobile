import { Platform } from 'react-native';
import Constants from 'expo-constants';
import {
  AmenaProfileDTO,
  AppointmentDTO,
  AuthTokenResponse,
  BookAppointmentPayload,
  CancelAppointmentPayload,
  CaseDTO,
  CaseStatesListDTO,
  CommandName,
  CommandResult,
  ConfirmTranscriptPayload,
  DoctorAvailabilityDTO,
  DoctorProfileDTO,
  DoctorQueueDTO,
  DoctorSpecialty,
  DoctorSummaryDTO,
  JwtBlacklistPayload,
  JwtObtainPairPayload,
  JwtRefreshPayload,
  JwtRefreshResponseDTO,
  JwtTokenPairDTO,
  JwtVerifyPayload,
  LoginPayload,
  MeDTO,
  ModelVersionsDTO,
  NotificationsListDTO,
  OpenApiSchemaDTO,
  OtpRequestPayload,
  OtpRequestResponse,
  OtpVerifyPayload,
  PharmacyDTO,
  PrescriptionDetailDTO,
  PrescriptionSummaryDTO,
  PrototypeAnalysisStatusDTO,
  PrototypeCommandName,
  PrototypeCommandResult,
  PrototypeModeDTO,
  PrototypeReportDTO,
  PrototypeReportLanguage,
  RegisterPayload,
  RejectReportPayload,
  ReportDTO,
  RescheduleAppointmentPayload,
  ReserveVoiceAnalysisDTO,
  RetryFailedPayload,
  ReuploadImagingPayload,
  RoleCheckDTO,
  SendToPharmacyPayload,
  SubmitCasePayload,
  UpdateProfilePayload,
  ValidateReportPayload,
  VerifyRxCodeResultDTO,
} from '@/shared/config';
import { recordSafeEvent } from '@/shared/lib/logger';
import {
  getAuthToken,
  getRefreshToken,
  getSessionMeta,
  updateAuthToken,
} from './secureTokenStore';
import {
  handleMockBlacklistJwtToken,
  handleMockCommand,
  handleMockObtainJwtPair,
  handleMockPrototypeCommand,
  handleMockQuery,
  handleMockRefreshJwtToken,
  handleMockReserveVoiceAnalysis,
  handleMockVerifyJwtToken,
} from './mockTransport';
import {
  mockBookAppointment,
  mockCancelAppointment,
  mockGetAppointments,
  mockGetDoctorProfile,
  mockGetDoctors,
  mockGetDoctorSlots,
  mockGetNotifications,
  mockGetPharmacies,
  mockGetPrescriptionDetail,
  mockGetPrescriptions,
  mockGetProfile,
  mockLoginWithPassword,
  mockMarkAllNotificationsRead,
  mockMarkNotificationRead,
  mockRegisterAccount,
  mockRequestOtp,
  mockRequestPasswordReset,
  mockRequestPrescriptionRenewal,
  mockRescheduleAppointment,
  mockSendPrescriptionToPharmacy,
  mockToggleFavoriteDoctor,
  mockUpdateProfile,
  mockVerifyOtp,
  mockVerifyPrescriptionCode,
} from './amenaMockTransport';

export interface ApiClientOptions {
  apiBaseUrl: string;
  useContractMock: boolean;
  isOnline?: () => boolean;
}

export interface ApiClient {
  // Frozen MedTriage-TN CQRS commands & queries
  submitCase(payload: SubmitCasePayload): Promise<CommandResult>;
  confirmTranscript(payload: ConfirmTranscriptPayload): Promise<CommandResult>;
  reuploadImaging(payload: ReuploadImagingPayload): Promise<CommandResult>;
  validateReport(payload: ValidateReportPayload): Promise<CommandResult>;
  rejectReport(payload: RejectReportPayload): Promise<CommandResult>;
  retryFailed(payload: RetryFailedPayload): Promise<CommandResult>;
  getCase(caseId: string): Promise<CaseDTO>;
  getReport(caseId: string): Promise<ReportDTO>;
  getCaseStates(): Promise<CaseStatesListDTO>;
  getDoctorQueue(): Promise<DoctorQueueDTO>;
  getModelVersions(): Promise<ModelVersionsDTO>;

  // Django Accounts & JWT Auth (/api/accounts/*)
  obtainJwtPair(payload: JwtObtainPairPayload): Promise<JwtTokenPairDTO>;
  refreshJwtToken(payload: JwtRefreshPayload): Promise<JwtRefreshResponseDTO>;
  verifyJwtToken(payload: JwtVerifyPayload): Promise<Record<string, never>>;
  blacklistJwtToken(payload: JwtBlacklistPayload): Promise<Record<string, never>>;
  getMe(): Promise<MeDTO>;
  checkAdminMlOnly(): Promise<RoleCheckDTO>;
  checkDoctorOnly(): Promise<RoleCheckDTO>;
  checkPatientOnly(): Promise<RoleCheckDTO>;

  // CH6 Prototype Mode (/api/v1/prototype*)
  getPrototypeMode(): Promise<PrototypeModeDTO>;
  getPrototypeReport(language?: PrototypeReportLanguage, caseId?: string): Promise<PrototypeReportDTO>;
  getPrototypeAnalysisStatus(caseId: string): Promise<PrototypeAnalysisStatusDTO>;
  reserveVoiceAnalysis(): Promise<ReserveVoiceAnalysisDTO>;
  sendPrototypeCommand(
    kind: PrototypeCommandName,
    payload?: Record<string, unknown>
  ): Promise<PrototypeCommandResult>;

  // OpenAPI Schema (/api/schema/)
  getApiSchema(): Promise<OpenApiSchemaDTO>;

  // Amena Extension APIs (F-DEV-16 .. F-DEV-20)
  registerAccount(payload: RegisterPayload): Promise<OtpRequestResponse>;
  loginWithPassword(payload: LoginPayload): Promise<AuthTokenResponse>;
  requestOtp(payload: OtpRequestPayload): Promise<OtpRequestResponse>;
  verifyOtp(payload: OtpVerifyPayload): Promise<AuthTokenResponse>;
  requestPasswordReset(contactHandle: string): Promise<{ accepted: boolean; masked_contact: string }>;
  getProfile(): Promise<AmenaProfileDTO>;
  updateProfile(payload: UpdateProfilePayload): Promise<AmenaProfileDTO>;
  getDoctors(query?: string, specialty?: DoctorSpecialty | 'All'): Promise<DoctorSummaryDTO[]>;
  getDoctorProfile(doctorId: string): Promise<DoctorProfileDTO>;
  getDoctorSlots(doctorId: string): Promise<DoctorAvailabilityDTO>;
  toggleFavoriteDoctor(doctorId: string): Promise<{ doctor_id: string; is_favorite: boolean }>;
  getAppointments(): Promise<AppointmentDTO[]>;
  bookAppointment(payload: BookAppointmentPayload): Promise<AppointmentDTO>;
  rescheduleAppointment(payload: RescheduleAppointmentPayload): Promise<AppointmentDTO>;
  cancelAppointment(payload: CancelAppointmentPayload): Promise<AppointmentDTO>;
  getPrescriptions(): Promise<PrescriptionSummaryDTO[]>;
  getPrescriptionDetail(rxId: string): Promise<PrescriptionDetailDTO>;
  getPharmacies(): Promise<PharmacyDTO[]>;
  sendPrescriptionToPharmacy(payload: SendToPharmacyPayload): Promise<PrescriptionDetailDTO>;
  requestPrescriptionRenewal(rxId: string): Promise<PrescriptionDetailDTO>;
  verifyPrescriptionCode(code: string): Promise<VerifyRxCodeResultDTO>;
  getNotifications(): Promise<NotificationsListDTO>;
  markNotificationRead(notificationId: string): Promise<NotificationsListDTO>;
  markAllNotificationsRead(): Promise<NotificationsListDTO>;
}

export function createApiClient(options: ApiClientOptions): ApiClient {
  const checkOnline = options.isOnline ?? (() => true);

  async function requireToken(): Promise<string> {
    const token = await getAuthToken();
    if (!token || !token.trim()) {
      throw new Error('401 Unauthorized: JWT bearer required');
    }
    return token;
  }

  function buildHeaders(token?: string): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      'X-App-Version': Constants.expoConfig?.version ?? '1.0.0',
      'X-Platform': Platform.OS,
    };
  }

  async function fetchWithAutoRefresh(
    method: 'GET' | 'POST' | 'PATCH',
    path: string,
    token: string,
    body?: unknown
  ): Promise<Response> {
    const doFetch = (authToken: string) =>
      fetch(`${options.apiBaseUrl}${path}`, {
        method,
        headers: buildHeaders(authToken),
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      });

    let response = await doFetch(token);
    if (response.status === 401) {
      const refresh = await getRefreshToken();
      if (refresh && refresh.trim()) {
        const refreshRes = await fetch(`${options.apiBaseUrl}/api/accounts/token/refresh/`, {
          method: 'POST',
          headers: buildHeaders(),
          body: JSON.stringify({ refresh }),
        });
        if (refreshRes.ok) {
          const refreshed = (await refreshRes.json()) as JwtRefreshResponseDTO;
          if (refreshed.access) {
            await updateAuthToken(refreshed.access);
            response = await doFetch(refreshed.access);
          }
        }
      }
    }
    return response;
  }

  async function postCommand<T extends object>(command: CommandName, body: T): Promise<CommandResult> {
    const token = await requireToken();
    if (!checkOnline()) {
      throw new Error('Offline: cannot send command while disconnected; state preserved for retry.');
    }

    recordSafeEvent('api_command', { command });

    if (options.useContractMock) {
      return handleMockCommand(command, body as never);
    }

    const response = await fetchWithAutoRefresh(
      'POST',
      `/api/v1/commands/${command}`,
      token,
      body
    );

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} on ${command}`);
    }
    return (await response.json()) as CommandResult;
  }

  async function getQuery<T>(path: string): Promise<T> {
    const token = await requireToken();
    if (!checkOnline()) {
      throw new Error('Offline: unable to refresh from server.');
    }

    recordSafeEvent('api_query', { path });

    if (options.useContractMock) {
      const meta = await getSessionMeta();
      return handleMockQuery(path, { token, role: meta?.role }) as T;
    }

    const response = await fetchWithAutoRefresh('GET', path, token);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} on ${path}`);
    }
    return (await response.json()) as T;
  }

  async function publicGet<T>(path: string, mockFn: () => T): Promise<T> {
    if (!checkOnline()) {
      throw new Error('Offline: unable to reach server.');
    }
    recordSafeEvent('api_public_get', { path });
    if (options.useContractMock) {
      return mockFn();
    }
    const response = await fetch(`${options.apiBaseUrl}${path}`, {
      method: 'GET',
      headers: buildHeaders(),
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} on ${path}`);
    }
    return (await response.json()) as T;
  }

  async function publicPost<T>(path: string, body: unknown, mockFn: () => T): Promise<T> {
    if (!checkOnline()) {
      throw new Error('Offline: authentication requires network connectivity.');
    }
    recordSafeEvent('api_auth', { path });
    if (options.useContractMock) {
      return mockFn();
    }
    const response = await fetch(`${options.apiBaseUrl}${path}`, {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} on ${path}`);
    }
    return (await response.json()) as T;
  }

  async function authedExtension<T>(
    method: 'GET' | 'POST' | 'PATCH',
    path: string,
    body: unknown | undefined,
    mockFn: () => T
  ): Promise<T> {
    const token = await requireToken();
    if (!checkOnline()) {
      throw new Error('Offline: cannot reach server while disconnected.');
    }
    recordSafeEvent('api_extension', { method, path });
    if (options.useContractMock) {
      return mockFn();
    }
    const response = await fetchWithAutoRefresh(method, path, token, body);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} on ${path}`);
    }
    return (await response.json()) as T;
  }

  return {
    submitCase: (payload) => postCommand('SubmitCase', payload),
    confirmTranscript: (payload) => postCommand('ConfirmTranscript', payload),
    reuploadImaging: (payload) => postCommand('ReuploadImaging', payload),
    validateReport: (payload) => postCommand('ValidateReport', payload),
    rejectReport: (payload) => postCommand('RejectReport', payload),
    retryFailed: (payload) => postCommand('RetryFailed', payload),
    getCase: (caseId) => getQuery<CaseDTO>(`/api/v1/cases/${encodeURIComponent(caseId)}`),
    getReport: (caseId) => getQuery<ReportDTO>(`/api/v1/cases/${encodeURIComponent(caseId)}/report`),
    getCaseStates: () => getQuery<CaseStatesListDTO>('/api/v1/cases'),
    getDoctorQueue: () => getQuery<DoctorQueueDTO>('/api/v1/doctor/queue'),
    getModelVersions: () => getQuery<ModelVersionsDTO>('/api/v1/models'),

    obtainJwtPair: (payload) =>
      publicPost('/api/accounts/token/', payload, () => handleMockObtainJwtPair(payload)),
    refreshJwtToken: (payload) =>
      publicPost('/api/accounts/token/refresh/', payload, () => handleMockRefreshJwtToken(payload)),
    verifyJwtToken: (payload) =>
      publicPost('/api/accounts/token/verify/', payload, () => handleMockVerifyJwtToken(payload)),
    blacklistJwtToken: (payload) =>
      publicPost('/api/accounts/token/blacklist/', payload, () =>
        handleMockBlacklistJwtToken(payload)
      ),
    getMe: () => getQuery<MeDTO>('/api/accounts/me/'),
    checkAdminMlOnly: () => getQuery<RoleCheckDTO>('/api/accounts/admin-ml-only/'),
    checkDoctorOnly: () => getQuery<RoleCheckDTO>('/api/accounts/doctor-only/'),
    checkPatientOnly: () => getQuery<RoleCheckDTO>('/api/accounts/patient-only/'),

    getPrototypeMode: () => getQuery<PrototypeModeDTO>('/api/v1/prototype'),
    getPrototypeReport: (language = 'DERJA_TN', caseId) => {
      const qs = `?language=${encodeURIComponent(language)}`;
      const path = caseId
        ? `/api/v1/prototype/report/${encodeURIComponent(caseId)}${qs}`
        : `/api/v1/prototype/report${qs}`;
      return getQuery<PrototypeReportDTO>(path);
    },
    getPrototypeAnalysisStatus: (caseId) =>
      getQuery<PrototypeAnalysisStatusDTO>(
        `/api/v1/prototype/analysis-status/${encodeURIComponent(caseId)}`
      ),
    reserveVoiceAnalysis: () =>
      authedExtension('POST', '/api/v1/prototype/voice-analysis', {}, () =>
        handleMockReserveVoiceAnalysis()
      ),
    sendPrototypeCommand: (kind, payload = {}) =>
      authedExtension(
        'POST',
        `/api/v1/prototype/commands/${encodeURIComponent(kind)}`,
        payload,
        () => handleMockPrototypeCommand(kind, payload)
      ),

    getApiSchema: () =>
      publicGet('/api/schema/?format=json', () => handleMockQuery('/api/schema/') as OpenApiSchemaDTO),

    registerAccount: (payload) =>
      publicPost('/api/v1/auth/register/', payload, () => mockRegisterAccount(payload)),
    loginWithPassword: (payload) =>
      publicPost('/api/v1/auth/login/', payload, () => mockLoginWithPassword(payload)),
    requestOtp: (payload) =>
      publicPost('/api/v1/auth/otp/request/', payload, () => mockRequestOtp(payload)),
    verifyOtp: (payload) =>
      publicPost('/api/v1/auth/otp/verify/', payload, () => mockVerifyOtp(payload)),
    requestPasswordReset: (contactHandle) =>
      publicPost('/api/v1/auth/password-reset/request/', { contact_handle: contactHandle }, () =>
        mockRequestPasswordReset(contactHandle)
      ),
    getProfile: () => authedExtension('GET', '/api/v1/profile/', undefined, () => mockGetProfile()),
    updateProfile: (payload) =>
      authedExtension('PATCH', '/api/v1/profile/', payload, () => mockUpdateProfile(payload)),
    getDoctors: (query, specialty) => {
      const qs = new URLSearchParams();
      if (query) qs.set('q', query);
      if (specialty && specialty !== 'All') qs.set('specialty', specialty);
      const suffix = qs.toString() ? `?${qs.toString()}` : '';
      return authedExtension('GET', `/api/v1/doctors/${suffix}`, undefined, () =>
        mockGetDoctors(query, specialty)
      );
    },
    getDoctorProfile: (doctorId) =>
      authedExtension('GET', `/api/v1/doctors/${encodeURIComponent(doctorId)}/`, undefined, () =>
        mockGetDoctorProfile(doctorId)
      ),
    getDoctorSlots: (doctorId) =>
      authedExtension(
        'GET',
        `/api/v1/doctors/${encodeURIComponent(doctorId)}/slots/`,
        undefined,
        () => mockGetDoctorSlots(doctorId)
      ),
    toggleFavoriteDoctor: (doctorId) =>
      authedExtension(
        'POST',
        `/api/v1/doctors/${encodeURIComponent(doctorId)}/favorite/`,
        {},
        () => mockToggleFavoriteDoctor(doctorId)
      ),
    getAppointments: () =>
      authedExtension('GET', '/api/v1/appointments/', undefined, () => mockGetAppointments()),
    bookAppointment: (payload) =>
      authedExtension('POST', '/api/v1/commands/BookAppointment', payload, () =>
        mockBookAppointment(payload)
      ),
    rescheduleAppointment: (payload) =>
      authedExtension('POST', '/api/v1/commands/RescheduleAppointment', payload, () =>
        mockRescheduleAppointment(payload)
      ),
    cancelAppointment: (payload) =>
      authedExtension('POST', '/api/v1/commands/CancelAppointment', payload, () =>
        mockCancelAppointment(payload)
      ),
    getPrescriptions: () =>
      authedExtension('GET', '/api/v1/prescriptions/', undefined, () => mockGetPrescriptions()),
    getPrescriptionDetail: (rxId) =>
      authedExtension('GET', `/api/v1/prescriptions/${encodeURIComponent(rxId)}/`, undefined, () =>
        mockGetPrescriptionDetail(rxId)
      ),
    getPharmacies: () =>
      authedExtension('GET', '/api/v1/pharmacies/', undefined, () => mockGetPharmacies()),
    sendPrescriptionToPharmacy: (payload) =>
      authedExtension('POST', '/api/v1/commands/SendPrescriptionToPharmacy', payload, () =>
        mockSendPrescriptionToPharmacy(payload)
      ),
    requestPrescriptionRenewal: (rxId) =>
      authedExtension(
        'POST',
        '/api/v1/commands/RequestPrescriptionRenewal',
        { rx_id: rxId },
        () => mockRequestPrescriptionRenewal(rxId)
      ),
    verifyPrescriptionCode: (code) =>
      authedExtension('POST', '/api/v1/prescriptions/verify-code/', { code }, () =>
        mockVerifyPrescriptionCode(code)
      ),
    getNotifications: () =>
      authedExtension('GET', '/api/v1/notifications/', undefined, () => mockGetNotifications()),
    markNotificationRead: (notificationId) =>
      authedExtension(
        'POST',
        `/api/v1/notifications/${encodeURIComponent(notificationId)}/read/`,
        {},
        () => mockMarkNotificationRead(notificationId)
      ),
    markAllNotificationsRead: () =>
      authedExtension('POST', '/api/v1/notifications/mark-all-read/', {}, () =>
        mockMarkAllNotificationsRead()
      ),
  };
}
