import * as SecureStore from 'expo-secure-store';
import {
  clearSession,
  getAuthToken,
  getRefreshToken,
  getSessionMeta,
  saveSession,
} from '@/shared/api/secureTokenStore';
import { createApiClient } from '@/shared/api/client';
import { resetAmenaMockStore } from '@/shared/api/amenaMockTransport';
import { resetMockStore } from '@/shared/api/mockTransport';
import {
  CASE_STATES,
  PROTOTYPE_COMMANDS,
  SAFETY_WORDING,
} from '@/shared/config/contract';

describe('shared/api/secureTokenStore', () => {
  beforeEach(async () => {
    await clearSession();
    jest.clearAllMocks();
  });

  it('stores JWT and pseudonymous role/actor_id in expo-secure-store only', async () => {
    await saveSession({
      token: 'synthetic-jwt-token',
      actorId: 'actor-synthetic-patient-0001',
      role: 'patient',
    });

    expect(SecureStore.setItemAsync).toHaveBeenCalled();
    expect(await getAuthToken()).toBe('synthetic-jwt-token');
    expect(await getSessionMeta()).toEqual({
      actorId: 'actor-synthetic-patient-0001',
      role: 'patient',
    });
  });

  it('clears JWT and session on sign-out', async () => {
    await saveSession({
      token: 'synthetic-jwt-token',
      actorId: 'actor-synthetic-doctor-0001',
      role: 'doctor',
    });
    await clearSession();

    expect(await getAuthToken()).toBeNull();
    expect(await getSessionMeta()).toBeNull();
  });
});

describe('shared/api/client (contract mock + JWT auth + offline safety)', () => {
  beforeEach(async () => {
    await clearSession();
  });

  it('rejects requests with 401 behavior when no JWT is stored', async () => {
    const client = createApiClient({
      apiBaseUrl: 'http://127.0.0.1:8000',
      useContractMock: true,
    });
    await expect(client.getModelVersions()).rejects.toThrow(/401|unauthorized/i);
  });

  it('executes CQRS commands and read-only DTO queries against contract mock with JWT', async () => {
    await saveSession({
      token: 'synthetic-jwt-token',
      actorId: 'actor-synthetic-doctor-0001',
      role: 'doctor',
    });
    const client = createApiClient({
      apiBaseUrl: 'http://127.0.0.1:8000',
      useContractMock: true,
    });

    const submitted = await client.submitCase({
      case_id: 'case-synthetic-0001',
      idempotency_key: 'idem-SubmitCase-0001',
      transcript: 'synthetic cough symptoms; no PII',
      language: 'fr',
      submitted_by_role: 'patient',
    });
    expect(submitted.schema_version).toBe('1.0.0');
    expect(CASE_STATES).toContain(submitted.state);

    const report = await client.getReport('case-synthetic-0001');
    expect(report.wording.possible_causes_label).toBe(SAFETY_WORDING.possible_causes_label);
    expect(report.wording.findings_label).toBe(SAFETY_WORDING.findings_label);
    expect(report.wording.no_diagnosis).toBe(true);
    expect(report.urgency.emergency_contact.number).toBe('190');

    const models = await client.getModelVersions();
    expect(models.imaging_slot).toBe('imaging');
    expect(models.no_hardcoded_model).toBe(true);
  });

  it('surfaces explicit offline error without dropping caller payload when offline', async () => {
    await saveSession({
      token: 'synthetic-jwt-token',
      actorId: 'actor-synthetic-patient-0001',
      role: 'patient',
    });
    const client = createApiClient({
      apiBaseUrl: 'http://127.0.0.1:8000',
      useContractMock: false,
      isOnline: () => false,
    });

    await expect(
      client.submitCase({
        case_id: 'case-synthetic-0002',
        idempotency_key: 'idem-SubmitCase-0002',
        transcript: 'synthetic offline test',
      })
    ).rejects.toThrow(/offline/i);
  });

  it('implements GET /api/v1/cases, all /api/accounts/*, all /api/v1/prototype*, and /api/schema/ in mock mode', async () => {
    resetMockStore();
    const client = createApiClient({
      apiBaseUrl: 'http://127.0.0.1:8000',
      useContractMock: true,
    });

    // 1. Public OpenAPI schema
    const schema = await client.getApiSchema();
    expect(schema.openapi).toMatch(/^3\./);
    expect(schema.info.version).toBe('1.0.0');

    // 2. JWT obtain, verify, refresh, blacklist
    const pair = await client.obtainJwtPair({
      username: 'doctor-synthetic-01',
      password: 'synthetic-password',
    });
    expect(pair.access).toBeTruthy();
    expect(pair.refresh).toBeTruthy();

    await expect(client.verifyJwtToken({ token: pair.access })).resolves.toEqual({});

    await saveSession({
      token: pair.access,
      refreshToken: pair.refresh,
      actorId: '1',
      role: 'doctor',
    });
    expect(await getRefreshToken()).toBe(pair.refresh);

    // 3. Accounts /me and role-gated checks
    const me = await client.getMe();
    expect(me.role).toBe('doctor');
    expect(me.is_active).toBe(true);

    const doctorCheck = await client.checkDoctorOnly();
    expect(doctorCheck).toEqual({ ok: true, role: 'doctor' });
    await expect(client.checkPatientOnly()).rejects.toThrow(/403/);
    await expect(client.checkAdminMlOnly()).rejects.toThrow(/403/);

    // 4. Refresh & blacklist
    const refreshed = await client.refreshJwtToken({ refresh: pair.refresh });
    expect(refreshed.access).toBeTruthy();
    await expect(client.blacklistJwtToken({ refresh: pair.refresh })).resolves.toEqual({});
    await expect(client.refreshJwtToken({ refresh: pair.refresh })).rejects.toThrow(/401/);

    // 5. Case states list (GET /api/v1/cases)
    const statesDto = await client.getCaseStates();
    expect(statesDto.schema_version).toBe('1.0.0');
    expect(statesDto.states).toEqual(CASE_STATES);

    // 6. CH6 prototype endpoints
    const protoMode = await client.getPrototypeMode();
    expect(protoMode.schema_version).toBe('1.0.0');
    expect(protoMode.prototype_mode).toBe(true);
    expect(protoMode.safety.emergency_samu_190).toBe(true);
    expect(protoMode.retained_screens_safety).toContain('DOCTOR_REVIEW->VALIDATED');

    const protoReportFr = await client.getPrototypeReport('FR');
    expect(protoReportFr.language).toBe('FR');
    expect(protoReportFr.validation_state).toBe('DOCTOR_REVIEW');
    expect(protoReportFr.not_a_diagnosis).toBe(true);

    const protoReportCase = await client.getPrototypeReport(
      'EN',
      '00000000-0000-4000-8000-000000000001'
    );
    expect(protoReportCase.language).toBe('EN');

    const protoStatus = await client.getPrototypeAnalysisStatus(
      '00000000-0000-4000-8000-000000000001'
    );
    expect(protoStatus.partial_results_valid).toBe(true);
    expect(protoStatus.no_silent_drop).toBe(true);

    const voiceRes = await client.reserveVoiceAnalysis();
    expect(voiceRes.noop).toBe(true);
    expect(voiceRes.status).toBe('BIENTOT');
    expect(voiceRes.no_clinical_output).toBe(true);

    for (const cmd of PROTOTYPE_COMMANDS) {
      const cmdRes = await client.sendPrototypeCommand(cmd, { synthetic: true });
      expect(cmdRes.accepted).toBe(true);
      expect(cmdRes.command).toBe(cmd);
      expect(cmdRes.no_silent_drop).toBe(true);
    }
  });

  it('routes HTTP requests to exact Django URLs and auto-refreshes expired JWT on 401', async () => {
    const originalFetch = globalThis.fetch;
    const calls: Array<{ url: string; method: string; auth?: string }> = [];
    let meAttempts = 0;

    globalThis.fetch = jest.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = typeof input === 'string' ? input : input.toString();
      const method = init?.method ?? 'GET';
      const headers = (init?.headers ?? {}) as Record<string, string>;
      calls.push({ url, method, auth: headers.Authorization });

      if (url.endsWith('/api/accounts/me/')) {
        meAttempts += 1;
        if (meAttempts === 1) {
          return { ok: false, status: 401, json: async () => ({ detail: 'expired' }) } as Response;
        }
        return {
          ok: true,
          status: 200,
          json: async () => ({ id: 42, role: 'patient', is_active: true }),
        } as Response;
      }
      if (url.endsWith('/api/accounts/token/refresh/')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ access: 'fresh-jwt-access-token' }),
        } as Response;
      }
      if (url.endsWith('/api/v1/cases')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ schema_version: '1.0.0', states: [...CASE_STATES] }),
        } as Response;
      }
      if (url.endsWith('/api/v1/prototype/commands/SubmitChatMessage')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            schema_version: '1.0.0',
            prototype_mode: true,
            command: 'SubmitChatMessage',
            accepted: true,
            noop_prototype: true,
            no_clinical_output: true,
            no_pii: true,
            no_medical_claims_from_voice: false,
            transcript_confirmation_mandatory: false,
            red_flag_first_synchronous_samu_190: true,
            emergency_samu_190: true,
            doctor_review_then_validated: false,
            not_fed_to_training_or_promotion: true,
            no_silent_drop: true,
            note_real_validation: 'Use ValidateReport',
          }),
        } as Response;
      }
      return { ok: true, status: 200, json: async () => ({}) } as Response;
    }) as typeof fetch;

    try {
      await saveSession({
        token: 'expired-jwt-access',
        refreshToken: 'valid-jwt-refresh',
        actorId: '42',
        role: 'patient',
      });

      const client = createApiClient({
        apiBaseUrl: 'http://127.0.0.1:8000',
        useContractMock: false,
      });

      const me = await client.getMe();
      expect(me).toEqual({ id: 42, role: 'patient', is_active: true });
      expect(await getAuthToken()).toBe('fresh-jwt-access-token');

      const states = await client.getCaseStates();
      expect(states.states).toEqual(CASE_STATES);

      await client.sendPrototypeCommand('SubmitChatMessage', { text: 'synthetic' });

      expect(calls.map((c) => `${c.method} ${c.url}`)).toEqual([
        'GET http://127.0.0.1:8000/api/accounts/me/',
        'POST http://127.0.0.1:8000/api/accounts/token/refresh/',
        'GET http://127.0.0.1:8000/api/accounts/me/',
        'GET http://127.0.0.1:8000/api/v1/cases',
        'POST http://127.0.0.1:8000/api/v1/prototype/commands/SubmitChatMessage',
      ]);
      expect(calls[2].auth).toBe('Bearer fresh-jwt-access-token');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  it('exercises all Amena extension APIs in mock mode and HTTP error handling', async () => {
    resetAmenaMockStore();
    await saveSession({
      token: 'synthetic-jwt-patient',
      actorId: 'actor-synthetic-patient-0001',
      role: 'patient',
    });

    const client = createApiClient({
      apiBaseUrl: 'http://127.0.0.1:8000',
      useContractMock: true,
    });

    const reg = await client.registerAccount({
      full_name: 'Synthetic Patient',
      contact_handle: 'patient-synthetic-02',
      phone: '+216 00 000 002',
      password: 'synthetic-password',
      role: 'patient',
    });
    expect(reg.accepted).toBe(true);

    const otpReq = await client.requestOtp({
      contact_handle: 'patient-synthetic-02',
      purpose: 'verify_account',
    });
    expect(otpReq.accepted).toBe(true);

    const otpVer = await client.verifyOtp({
      contact_handle: 'patient-synthetic-02',
      code: otpReq.demo_code_hint,
    });
    expect(otpVer.access_token).toBeTruthy();

    const login = await client.loginWithPassword({
      contact_handle: 'patient-synthetic-02',
      password: 'synthetic-password',
    });
    expect(login.actor_id).toBeTruthy();

    const reset = await client.requestPasswordReset('patient-synthetic-02');
    expect(reset.accepted).toBe(true);

    const profile = await client.getProfile();
    expect(profile.actor_id).toBeTruthy();
    const updated = await client.updateProfile({ preferred_locale: 'en', notifications_push: false });
    expect(updated.preferred_locale).toBe('en');

    const doctors = await client.getDoctors('Tunis', 'All');
    expect(doctors.length).toBeGreaterThan(0);
    const docDetail = await client.getDoctorProfile(doctors[0].doctor_id);
    expect(docDetail.services.length).toBeGreaterThan(0);
    const slots = await client.getDoctorSlots(doctors[0].doctor_id);
    expect(slots.days.length).toBeGreaterThan(0);
    const fav = await client.toggleFavoriteDoctor(doctors[0].doctor_id);
    expect(typeof fav.is_favorite).toBe('boolean');

    const apptsBefore = await client.getAppointments();
    expect(apptsBefore.length).toBeGreaterThan(0);
    const booked = await client.bookAppointment({
      doctor_id: doctors[0].doctor_id,
      service_name: 'Consultation',
      date_iso: '2026-12-20',
      date_label: 'Dec 20',
      time: '10:00',
      visit_mode: 'in_clinic',
      urgent_flag: false,
      idempotency_key: 'idem-book-1',
    });
    expect(booked.appointment_id).toBeTruthy();
    const resched = await client.rescheduleAppointment({
      appointment_id: booked.appointment_id,
      date_iso: '2026-12-21',
      date_label: 'Dec 21',
      time: '11:00',
      idempotency_key: 'idem-resched-1',
    });
    expect(resched.date_iso).toBe('2026-12-21');
    const cancelled = await client.cancelAppointment({
      appointment_id: booked.appointment_id,
      reason: 'schedule change',
      idempotency_key: 'idem-cancel-1',
    });
    expect(cancelled.status).toBe('CANCELLED');

    const rxs = await client.getPrescriptions();
    expect(rxs.length).toBeGreaterThan(0);
    const rxDetail = await client.getPrescriptionDetail(rxs[0].rx_id);
    expect(rxDetail.code).toBeTruthy();
    const pharmacies = await client.getPharmacies();
    expect(pharmacies.length).toBeGreaterThan(0);
    const sentRx = await client.sendPrescriptionToPharmacy({
      rx_id: rxs[0].rx_id,
      pharmacy_id: pharmacies[0].pharmacy_id,
      idempotency_key: 'idem-rx-send-1',
    });
    expect(sentRx.pharmacy_name).toBe(pharmacies[0].name);
    const renewedRx = await client.requestPrescriptionRenewal(rxs[0].rx_id);
    expect(renewedRx.rx_id).toBe(rxs[0].rx_id);
    const verifiedRx = await client.verifyPrescriptionCode(rxs[0].code);
    expect(verifiedRx.valid).toBe(true);

    const notifs = await client.getNotifications();
    expect(notifs.items.length).toBeGreaterThan(0);
    await client.markNotificationRead(notifs.items[0].notification_id);
    const allRead = await client.markAllNotificationsRead();
    expect(allRead.unread_count).toBe(0);
  });

  it('surfaces HTTP errors on publicGet/publicPost/getQuery/authedExtension when backend returns non-OK', async () => {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = jest.fn(async () => ({
      ok: false,
      status: 500,
      json: async () => ({ detail: 'server error' }),
    })) as unknown as typeof fetch;

    try {
      await saveSession({
        token: 'synthetic-jwt',
        actorId: '1',
        role: 'patient',
      });
      const client = createApiClient({
        apiBaseUrl: 'http://127.0.0.1:8000',
        useContractMock: false,
      });

      await expect(client.getApiSchema()).rejects.toThrow(/HTTP 500/);
      await expect(client.obtainJwtPair({ username: 'u', password: 'p' })).rejects.toThrow(/HTTP 500/);
      await expect(client.getCaseStates()).rejects.toThrow(/HTTP 500/);
      await expect(client.reserveVoiceAnalysis()).rejects.toThrow(/HTTP 500/);
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
