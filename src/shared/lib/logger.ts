const PII_KEYS = new Set([
  'email',
  'e_mail',
  'mail',
  'email_address',
  'phone',
  'telephone',
  'phone_number',
  'mobile',
  'mobile_number',
  'name',
  'full_name',
  'first_name',
  'last_name',
  'patient_name',
  'user_name',
  'username',
  'actor_name',
  'doctor_name',
  'address',
  'date_of_birth',
  'dob',
  'national_id',
  'cin',
  'mrn',
  'patient_id',
  'raw_audio',
  'audio',
  'audio_path',
  'audio_file',
  'image',
  'patient_image',
  'image_path',
  'dicom',
  'secret',
  'secret_key',
  'password',
  'token',
  'access_token',
  'refresh_token',
  'api_key',
]);

export function sanitizeLogPayload<T extends Record<string, unknown>>(payload: T): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (PII_KEYS.has(key.toLowerCase())) {
      clean[key] = '[REDACTED]';
    } else if (value && typeof value === 'object' && !Array.isArray(value)) {
      clean[key] = sanitizeLogPayload(value as Record<string, unknown>);
    } else {
      clean[key] = value;
    }
  }
  return clean;
}

export interface SafeAuditEvent {
  event: string;
  occurredAt: string;
  meta: Record<string, unknown>;
}

const recentEvents: SafeAuditEvent[] = [];

export function recordSafeEvent(event: string, meta: Record<string, unknown> = {}): SafeAuditEvent {
  const entry: SafeAuditEvent = {
    event,
    occurredAt: new Date().toISOString(),
    meta: sanitizeLogPayload(meta),
  };
  recentEvents.push(entry);
  if (recentEvents.length > 50) {
    recentEvents.shift();
  }
  return entry;
}

export function getRecentSafeEvents(): readonly SafeAuditEvent[] {
  return recentEvents;
}
