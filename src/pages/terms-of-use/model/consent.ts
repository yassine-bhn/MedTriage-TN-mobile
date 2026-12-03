import * as SecureStore from 'expo-secure-store';

/** Bumped when contrat d'utilisation / consent wording changes; new approval required for new uses. */
export const CONSENT_VERSION = '1.0.0-draft';

/** Separate consents — never bundle silently. No PII; no raw audio; no images; pseudonymous subject. */
export interface ConsentScope {
  /** Use for clinical triage / care. */
  care: boolean;
  /** Store artifacts in the data platform (not only local). */
  store: boolean;
  /** Use for model training. Separate + explicit. NOT auto-enabled; Sprint-6 + `01-decisions` + doctor-validated. */
  training: boolean;
  /** Share with third parties. Not default. */
  share: boolean;
  /** Voice audio + transcript + voice-chat ("voice-disease" = patient-reported, not AI diagnosis). */
  voice: boolean;
  /** Patient data / case data / doctor actions / corrections / `VALIDATED`. */
  patientData: boolean;
  /** Real clinical pictures (`clinical_pictures`). */
  pictures: boolean;
  /** Real chest X-rays (DICOM de-id; burned-in check; `NEEDS_REUPLOAD`). */
  xray: boolean;
}

export const EMPTY_SCOPE: ConsentScope = {
  care: false,
  store: false,
  training: false,
  share: false,
  voice: false,
  patientData: false,
  pictures: false,
  xray: false,
};

/** Pseudonymous consent record. No PII. No raw audio. No images. No diagnosis. */
export interface ConsentRecord {
  consentVersion: string;
  /** ISO timestamp. */
  consentedAt: string;
  /** Pseudonymous id only; never a name/email/phone; not logged with PII. */
  subjectId?: string;
  scope: ConsentScope;
}

function keyFor(subjectId?: string): string {
  return `medtriage_terms_consent:${subjectId ?? 'self'}`;
}

export async function saveConsent(
  subjectId: string | undefined,
  scope: Partial<ConsentScope>,
  consentVersion: string = CONSENT_VERSION
): Promise<ConsentRecord> {
  const record: ConsentRecord = {
    consentVersion,
    consentedAt: new Date().toISOString(),
    subjectId, // pseudonymous; no PII
    scope: { ...EMPTY_SCOPE, ...scope },
  };
  await SecureStore.setItemAsync(keyFor(subjectId), JSON.stringify(record));
  return record;
}

export async function loadConsent(subjectId?: string): Promise<ConsentRecord | null> {
  try {
    const raw = await SecureStore.getItemAsync(keyFor(subjectId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ConsentRecord;
    return { ...parsed, scope: { ...EMPTY_SCOPE, ...parsed.scope } };
  } catch {
    return null;
  }
}

/** Revoke all scopes but keep the record versioned. */
export async function revokeConsent(subjectId?: string): Promise<void> {
  const existing = await loadConsent(subjectId);
  await SecureStore.setItemAsync(
    keyFor(subjectId),
    JSON.stringify({
      consentVersion: existing?.consentVersion ?? CONSENT_VERSION,
      consentedAt: new Date().toISOString(),
      subjectId,
      scope: EMPTY_SCOPE,
    } satisfies ConsentRecord)
  );
}

/** Erase the consent record entirely. (Separate from clinical data erasure; see contrat §7/§8.) */
export async function eraseConsent(subjectId?: string): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(keyFor(subjectId));
  } catch {
    // ignore
  }
}

export async function hasCareConsent(subjectId?: string): Promise<boolean> {
  return (await loadConsent(subjectId))?.scope.care === true;
}

export async function hasStoreConsent(subjectId?: string): Promise<boolean> {
  return (await loadConsent(subjectId))?.scope.store === true;
}

export async function hasTrainingConsent(subjectId?: string): Promise<boolean> {
  return (await loadConsent(subjectId))?.scope.training === true;
}

/** Voice requires care + voice; never implies training. */
export async function hasVoiceConsent(subjectId?: string): Promise<boolean> {
  const scope = (await loadConsent(subjectId))?.scope;
  return scope?.care === true && scope?.voice === true;
}
