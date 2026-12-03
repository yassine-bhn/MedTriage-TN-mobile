/**
 * TDD: pseudonymous, no-PII consent record for Terms-of-Use + data/voice.
 * Separate scopes; revocation; no raw audio / no PII; training not auto-enabled.
 */
import {
  CONSENT_VERSION,
  EMPTY_SCOPE,
  eraseConsent,
  hasCareConsent,
  hasStoreConsent,
  hasTrainingConsent,
  hasVoiceConsent,
  loadConsent,
  revokeConsent,
  saveConsent,
} from '../model/consent';

jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    setItemAsync: jest.fn(async (k: string, v: string) => void store.set(k, v)),
    getItemAsync: jest.fn(async (k: string) => store.get(k) ?? null),
    deleteItemAsync: jest.fn(async (k: string) => void store.delete(k)),
    __store: store,
  };
});

// re-import after mock
// eslint-disable-next-line @typescript-eslint/no-var-requires
const SecureStore = require('expo-secure-store') as { __store: Map<string, string> };

beforeEach(() => {
  SecureStore.__store.clear();
});

describe('terms-consent', () => {
  it('saves a pseudonymous, no-PII record with separate scopes; training NOT auto-enabled', async () => {
    await saveConsent('patient-1', { care: true, store: true, voice: true, pictures: true, xray: true, patientData: true });
    const rec = await loadConsent('patient-1');
    expect(rec).not.toBeNull();
    expect(rec!.consentVersion).toBe(CONSENT_VERSION);
    expect(rec!.scope.care).toBe(true);
    expect(rec!.scope.store).toBe(true);
    expect(rec!.scope.voice).toBe(true);
    expect(rec!.scope.pictures).toBe(true);
    expect(rec!.scope.xray).toBe(true);
    expect(rec!.scope.patientData).toBe(true);
    // separate + default-off
    expect(rec!.scope.training).toBe(false);
    expect(rec!.scope.share).toBe(false);
    // no PII fields
    expect(JSON.stringify(rec)).not.toMatch(/@/);
    expect((rec as unknown as Record<string, unknown>).name).toBeUndefined();
  });

  it('hasCare/Voice/Store/Training reflect scope', async () => {
    await saveConsent('patient-1', { care: true, voice: true, store: true, training: true });
    expect(await hasCareConsent('patient-1')).toBe(true);
    expect(await hasVoiceConsent('patient-1')).toBe(true);
    expect(await hasStoreConsent('patient-1')).toBe(true);
    expect(await hasTrainingConsent('patient-1')).toBe(true);
  });

  it('voice consent requires care + voice', async () => {
    await saveConsent('patient-1', { voice: true, care: false });
    expect(await hasVoiceConsent('patient-1')).toBe(false);
  });

  it('revocation disables all scopes', async () => {
    await saveConsent('patient-1', { care: true, voice: true, training: true });
    await revokeConsent('patient-1');
    const rec = await loadConsent('patient-1');
    expect(rec!.scope).toEqual(EMPTY_SCOPE);
    expect(await hasCareConsent('patient-1')).toBe(false);
    expect(await hasTrainingConsent('patient-1')).toBe(false);
  });

  it('erase removes the record', async () => {
    await saveConsent('patient-1', { care: true });
    await eraseConsent('patient-1');
    expect(await loadConsent('patient-1')).toBeNull();
  });

  it('no consent => false', async () => {
    expect(await hasCareConsent('nobody')).toBe(false);
    expect(await hasVoiceConsent('nobody')).toBe(false);
  });
});
