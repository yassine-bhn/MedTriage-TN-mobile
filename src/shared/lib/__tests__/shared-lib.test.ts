import { sanitizeLogPayload } from '@/shared/lib/logger';
import { createIdempotencyKey, createSyntheticCaseId } from '@/shared/lib/idempotency';
import { getRuntimeConfig, assertSafeApiBaseUrl } from '@/shared/config/env';

describe('shared/config/env', () => {
  it('allows localhost HTTP only in dev and requires HTTPS in production', () => {
    expect(assertSafeApiBaseUrl('http://127.0.0.1:8000/', true)).toBe('http://127.0.0.1:8000');
    expect(assertSafeApiBaseUrl('https://api.medtriage.example', false)).toBe(
      'https://api.medtriage.example'
    );
    expect(() => assertSafeApiBaseUrl('http://api.medtriage.example', false)).toThrow(/HTTPS/i);
    expect(() => assertSafeApiBaseUrl('http://127.0.0.1:8000', false)).toThrow(/HTTPS/i);
  });

  it('builds configurable emergency contacts with SAMU 190 default', () => {
    const cfg = getRuntimeConfig({}, true);
    expect(cfg.emergencyContacts.number).toBe('190');
    expect(cfg.emergencyContacts.police).toBe('197');
    expect(cfg.emergencyContacts.civil_protection).toBe('198');
  });
});

describe('shared/lib/logger (no PII / no secrets / no raw audio)', () => {
  it('redacts any PII, token, raw_audio, or image fields from metadata', () => {
    const sanitized = sanitizeLogPayload({
      case_id: 'case-synthetic-0001',
      email: 'user@example.invalid',
      phone_number: '+21612345678',
      raw_audio: 'file://secret.wav',
      token: 'jwt-secret-value',
      patient_name: 'Redacted Person',
      state: 'DOCTOR_REVIEW',
    });

    expect(sanitized.case_id).toBe('case-synthetic-0001');
    expect(sanitized.state).toBe('DOCTOR_REVIEW');
    expect(sanitized.email).toBe('[REDACTED]');
    expect(sanitized.phone_number).toBe('[REDACTED]');
    expect(sanitized.raw_audio).toBe('[REDACTED]');
    expect(sanitized.token).toBe('[REDACTED]');
    expect(sanitized.patient_name).toBe('[REDACTED]');
  });
});

describe('shared/lib/idempotency', () => {
  it('generates pseudonymous case_id and idempotency_key with no PII', () => {
    const caseId = createSyntheticCaseId();
    const idem1 = createIdempotencyKey('SubmitCase');
    const idem2 = createIdempotencyKey('SubmitCase');

    expect(caseId).toMatch(/^case-synthetic-[a-z0-9-]+$/);
    expect(idem1).toMatch(/^idem-SubmitCase-[a-z0-9-]+$/);
    expect(idem1).not.toBe(idem2);
  });
});
