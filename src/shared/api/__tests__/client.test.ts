import * as SecureStore from 'expo-secure-store';
import {
  clearSession,
  getAuthToken,
  getSessionMeta,
  saveSession,
} from '@/shared/api/secureTokenStore';
import { createApiClient } from '@/shared/api/client';
import { CASE_STATES, SAFETY_WORDING } from '@/shared/config/contract';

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
});
