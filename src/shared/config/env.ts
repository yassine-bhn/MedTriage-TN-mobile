import { DEFAULT_EMERGENCY_CONTACTS, SamuEmergencyContact } from './contract';

export interface MobileRuntimeConfig {
  apiBaseUrl: string;
  useContractMock: boolean;
  emergencyContacts: SamuEmergencyContact;
}

const LOCAL_HOST_RE = /^http:\/\/(127\.0\.0\.1|localhost|10\.0\.2\.2)(:\d+)?(\/|$)/i;

export function assertSafeApiBaseUrl(url: string, isDev: boolean): string {
  const trimmed = url.trim().replace(/\/+$/, '');
  if (!trimmed) {
    throw new Error('API base URL must not be empty');
  }
  if (trimmed.startsWith('https://')) {
    return trimmed;
  }
  if (isDev && LOCAL_HOST_RE.test(trimmed)) {
    return trimmed;
  }
  throw new Error('Non-local API base URL must use HTTPS (security invariant)');
}

export function getRuntimeConfig(
  env: Record<string, string | undefined> = process.env,
  isDev: boolean = typeof __DEV__ !== 'undefined' ? __DEV__ : true
): MobileRuntimeConfig {
  const rawUrl = env.EXPO_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000';
  const apiBaseUrl = assertSafeApiBaseUrl(rawUrl, isDev);
  const useContractMock = (env.EXPO_PUBLIC_USE_CONTRACT_MOCK ?? 'true').toLowerCase() === 'true';

  return {
    apiBaseUrl,
    useContractMock,
    emergencyContacts: {
      ...DEFAULT_EMERGENCY_CONTACTS,
      number: env.EXPO_PUBLIC_EMERGENCY_SAMU_NUMBER || DEFAULT_EMERGENCY_CONTACTS.number,
      police: env.EXPO_PUBLIC_EMERGENCY_POLICE_NUMBER || DEFAULT_EMERGENCY_CONTACTS.police,
      civil_protection:
        env.EXPO_PUBLIC_EMERGENCY_CIVIL_PROTECTION_NUMBER ||
        DEFAULT_EMERGENCY_CONTACTS.civil_protection,
    },
  };
}
