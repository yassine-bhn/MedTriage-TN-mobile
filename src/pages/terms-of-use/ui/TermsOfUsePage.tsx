import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AmenaHeader, ScreenContainer, useAppTheme } from '@/shared/ui';
import { VoiceDataConsentCard } from './VoiceDataConsentCard';

/** Contrat d'utilisation & consentement (données + voix + images + X-ray). Draft; `01-decisions.md` wins. */
export function TermsOfUsePage({ subjectId }: { subjectId?: string }) {
  const { colors } = useAppTheme();
  return (
    <ScreenContainer>
      <AmenaHeader title="Contrat d’utilisation" />
      <View style={styles.body}>
        <Text style={[styles.text, { color: colors.textMuted }]}>
          Brouillon non juridique. `01-decisions.md` l’emporte. `AGENTS.md`. `vision/` non modifié.
          Pas de conseil juridique. Pas d’invention. Médecin réel confirme ; `reviewed_by`. Pas de diagnostic ;
          « possible causes to discuss with a doctor » / « findings for the doctor to review » ; urgence ; SAMU 190
          (197/198) ; pas de médicament/dose v1 ; pas un dispositif médical ; `DOCTOR_REVIEW→VALIDATED`.
          Données : voix, données patient, photos cliniques, X-rays, données dérivées. Pas de PII dans logs ;
          pseudonymisation ; `.env`/tokens hors git ; secure store ; effacement/révocation. Entraînement séparé +
          Sprint-6 + pas de régression sous-triage/red-flag recall + `01-decisions`. Texte juridique final : revue.
        </Text>
        <VoiceDataConsentCard subjectId={subjectId} />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  body: { padding: 16 },
  text: { fontSize: 12, lineHeight: 18, marginBottom: 8 },
});
