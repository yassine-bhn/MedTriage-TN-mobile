import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { AmenaCard, TouchButton, useAppTheme } from '@/shared/ui';
import {
  CONSENT_VERSION,
  ConsentScope,
  EMPTY_SCOPE,
  loadConsent,
  revokeConsent,
  saveConsent,
} from '../model/consent';

export interface VoiceDataConsentCardProps {
  /** Pseudonymous id only; no PII. */
  subjectId?: string;
  onChange?: (scope: ConsentScope) => void;
}

/**
 * Separate consents for Terms-of-Use + data/voice. No PII; no raw audio; no diagnosis.
 * `training` is separate, explicit, default-off; NOT enough for retraining (Sprint-6 + `01-decisions` + doctor-validated).
 */
export function VoiceDataConsentCard({ subjectId, onChange }: VoiceDataConsentCardProps) {
  const { colors } = useAppTheme();
  const [scope, setScope] = useState<ConsentScope>(EMPTY_SCOPE);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    loadConsent(subjectId).then((rec) => {
      if (active && rec) setScope(rec.scope);
    });
    return () => {
      active = false;
    };
  }, [subjectId]);

  const toggle = useCallback(
    (key: keyof ConsentScope, value: boolean) => {
      setScope((prev) => ({ ...prev, [key]: value }));
      setSaved(false);
    },
    []
  );

  const accept = useCallback(async () => {
    await saveConsent(subjectId, scope);
    setSaved(true);
    onChange?.(scope);
  }, [subjectId, scope, onChange]);

  const revoke = useCallback(async () => {
    await revokeConsent(subjectId);
    setScope(EMPTY_SCOPE);
    setSaved(false);
    onChange?.(EMPTY_SCOPE);
  }, [subjectId, onChange]);

  const rows: Array<{ key: keyof ConsentScope; label: string; note: string }> = [
    { key: 'care', label: 'Utilisation pour le soin / triage', note: 'Analyser, transcrire, confirmer.' },
    { key: 'store', label: 'Stockage des données', note: 'Pas seulement local. Pseudonymisé.' },
    { key: 'voice', label: 'Voix (audio + transcription + chat vocal)', note: 'Confirmation de transcription. Pas de PII dans logs.' },
    { key: 'patientData', label: 'Données patient / dossier', note: 'Cas, actions médecin, corrections, `VALIDATED`.' },
    { key: 'pictures', label: 'Photos cliniques', note: '`clinical_pictures`. Pas d’image dans git.' },
    { key: 'xray', label: 'Radiographies (X-ray)', note: 'DICOM dé-id. Identifiant gravé. `NEEDS_REUPLOAD`.' },
    { key: 'training', label: 'Utilisation pour l’entraînement', note: 'Séparé. Pas automatique. Sprint-6 + `01-decisions`.' },
    { key: 'share', label: 'Partage tiers', note: 'Pas par défaut.' },
  ];

  return (
    <AmenaCard style={styles.card}>
      <Text style={[styles.title, { color: colors.text }]}>Contrat d’utilisation & consentement</Text>
      <Text style={[styles.help, { color: colors.textMuted }]}>
        Sans votre approbation explicite, rien n’est envoyé, stocké, utilisé ni partagé. Consentements séparés.
        Pas de diagnostic. Pas de « probable disease ». Médecin confirme. `DOCTOR_REVIEW→VALIDATED`. SAMU 190.
        Pas de médicament/dose v1. Pas un dispositif médical. Pas de conseil juridique. `01-decisions.md` l’emporte.
        Brouillon : `docs/CONTRAT-D-UTILISATION.md`.
      </Text>

      {rows.map((row) => (
        <View key={row.key} style={styles.row}>
          <View style={styles.rowText}>
            <Text style={[styles.rowLabel, { color: colors.text }]}>{row.label}</Text>
            <Text style={[styles.rowNote, { color: colors.textMuted }]}>{row.note}</Text>
          </View>
          <Switch
            accessibilityLabel={row.label}
            value={scope[row.key]}
            onValueChange={(v) => toggle(row.key, v)}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor={colors.onPrimary}
          />
        </View>
      ))}

      <View style={styles.actions}>
        <TouchButton label="J’approuve" onPress={() => void accept()} />
        <TouchButton label="Révoquer" variant="outline" onPress={() => void revoke()} />
      </View>
      {saved ? (
        <Text accessibilityRole="alert" style={[styles.help, { color: colors.textMuted }]}>
          Approbation enregistrée (version {CONSENT_VERSION} brouillon).
        </Text>
      ) : null}
    </AmenaCard>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 12 },
  title: { fontSize: 17, fontWeight: '800', marginBottom: 8 },
  help: { fontSize: 12, lineHeight: 18, marginBottom: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8, gap: 12 },
  rowText: { flex: 1 },
  rowLabel: { fontSize: 13, fontWeight: '600' },
  rowNote: { fontSize: 12, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 12 },
});
