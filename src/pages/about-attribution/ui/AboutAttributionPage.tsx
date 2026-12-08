import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { CaseState, ModelVersion } from '@/shared/config';
import { useTranslation } from '@/shared/i18n';
import {
  AmenaCard,
  AmenaIconTile,
  RADII,
  ScreenContainer,
  TouchButton,
  useAppTheme,
} from '@/shared/ui';
import { ModelVersionsList } from '@/entities/model-registry';
import { useAuthSession } from '@/features/auth-session';
import { LocaleSwitcher } from '@/features/locale-switch';
import { ProviderConnectCard } from '@/features/provider-fallback';

/** Amena-styled Profile, Language, Safety & Attribution page modeled on 12 · Profile. */
export function AboutAttributionPage() {
  const { colors } = useAppTheme();
  const { t, locale } = useTranslation();
  const { apiClient, session, signOut } = useAuthSession();
  const navigation = useNavigation();
  const [models, setModels] = useState<ModelVersion[]>([]);
  const [caseStates, setCaseStates] = useState<CaseState[]>([]);
  const [prototypeMode, setPrototypeMode] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    apiClient
      .getModelVersions()
      .then((dto) => {
        if (active) setModels(dto.model_versions);
      })
      .catch(() => undefined);
    apiClient
      .getCaseStates?.()
      .then((dto) => {
        if (active && Array.isArray(dto?.states)) setCaseStates(dto.states);
      })
      .catch(() => undefined);
    apiClient
      .getPrototypeMode?.()
      .then((dto) => {
        if (active && typeof dto?.prototype_mode === 'boolean') {
          setPrototypeMode(dto.prototype_mode);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [apiClient]);

  const roleInitials = session?.role === 'doctor' ? 'DR' : 'PT';
  const roleTitle = session?.role === 'doctor' ? 'Doctor (Synthetic)' : 'Patient (Synthetic)';

  return (
    <ScreenContainer>
      <LinearGradient
        colors={['#0E7CC0', '#0A6399']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.profileHero}
      >
        <View style={styles.heroAvatar}>
          <Text style={styles.heroAvatarText}>{roleInitials}</Text>
        </View>
        <View style={styles.flexOne}>
          <Text style={styles.heroName}>{t.about.title}</Text>
          <Text style={styles.heroSub}>{`${roleTitle} · ${locale}`}</Text>
        </View>
        <View style={styles.verifiedPill}>
          <Text style={styles.verifiedText}>SYNTHETIC</Text>
        </View>
      </LinearGradient>

      <Text style={[styles.sectionEyebrow, { color: colors.textMuted }]}>PREFERENCES</Text>
      <AmenaCard>
        <LocaleSwitcher />
      </AmenaCard>

      <Text style={[styles.sectionEyebrow, { color: colors.textMuted }]}>PROVIDER FALLBACK</Text>
      <ProviderConnectCard />

      <Text style={[styles.sectionEyebrow, { color: colors.textMuted }]}>SAFETY & COMPLIANCE</Text>
      <AmenaCard style={styles.groupedCard}>
        <View style={[styles.groupedRow, { borderBottomColor: colors.divider, borderBottomWidth: 1 }]}>
          <AmenaIconTile icon="shield" tone="info" size={34} />
          <Text style={[styles.rowBody, { color: colors.text }]}>
            {t.disclaimers.notMedicalDevice}
          </Text>
        </View>
        <View style={[styles.groupedRow, { borderBottomColor: colors.divider, borderBottomWidth: 1 }]}>
          <AmenaIconTile icon="alert" tone="warning" size={34} />
          <Text style={[styles.rowBody, { color: colors.text }]}>{t.disclaimers.noDiagnosis}</Text>
        </View>
        <View style={[styles.groupedRow, { borderBottomColor: colors.divider, borderBottomWidth: 1 }]}>
          <AmenaIconTile icon="stethoscope" tone="success" size={34} />
          <Text style={[styles.rowBody, { color: colors.text }]}>{t.disclaimers.doctorInLoop}</Text>
        </View>
        <View style={[styles.groupedRow, { borderBottomColor: colors.divider, borderBottomWidth: 1 }]}>
          <AmenaIconTile icon="fileText" tone="teal" size={34} />
          <Text style={[styles.rowBody, { color: colors.text }]}>
            {t.disclaimers.noRealPatient}
          </Text>
        </View>
        <View style={styles.groupedRow}>
          <AmenaIconTile icon="globe" tone="info" size={34} />
          <Text style={[styles.rowBody, { color: colors.text }]}>
            {t.disclaimers.dataProtection}
          </Text>
        </View>
      </AmenaCard>

      <Text style={[styles.sectionEyebrow, { color: colors.textMuted }]}>MODEL REGISTRY</Text>
      <AmenaCard>
        <Text style={[styles.sectionHeading, { color: colors.text }]}>
          {t.about.modelsHeading}
        </Text>
        <ModelVersionsList models={models} />
      </AmenaCard>

      <AmenaCard>
        <Text style={[styles.sectionHeading, { color: colors.text }]}>
          {t.about.attributionHeading}
        </Text>
        <Text style={[styles.body, { color: colors.textMuted }]}>
          {t.about.datasetsAttributionPending}
        </Text>
        {caseStates.length > 0 ? (
          <Text style={[styles.body, { color: colors.textMuted }]}>
            {`Persisted workflow states: ${caseStates.length}`}
          </Text>
        ) : null}
        {prototypeMode !== null ? (
          <Text style={[styles.body, { color: colors.textMuted }]}>
            {`Prototype mode: ${prototypeMode ? 'enabled (synthetic)' : 'disabled'}`}
          </Text>
        ) : null}
      </AmenaCard>

      <TouchButton
        label="Contrat d’utilisation & consentement"
        variant="outline"
        onPress={() => navigation.navigate('TermsOfUse' as never)}
      />

      {session ? (
        <TouchButton
          label={`${t.auth.signOut} (${session.role})`}
          variant="dangerOutline"
          onPress={() => void signOut()}
        />
      ) : null}

      <Text style={[styles.footerNote, { color: colors.textMuted }]}>
        MedTriage-TN v1.0 · Amena-styled FSD prototype
      </Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  profileHero: {
    borderRadius: RADII.hero,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  heroAvatar: {
    width: 56,
    height: 56,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderColor: 'rgba(255,255,255,0.45)',
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroAvatarText: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '800',
  },
  flexOne: {
    flex: 1,
    gap: 2,
  },
  heroName: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },
  heroSub: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 12.5,
  },
  verifiedPill: {
    backgroundColor: 'rgba(0,0,0,0.18)',
    borderRadius: 999,
    paddingHorizontal: 9,
    height: 24,
    justifyContent: 'center',
  },
  verifiedText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  sectionEyebrow: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginTop: 2,
  },
  groupedCard: {
    padding: 0,
    gap: 0,
    overflow: 'hidden',
  },
  groupedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 13,
    paddingHorizontal: 14,
  },
  rowBody: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 18,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '700',
  },
  body: {
    fontSize: 13,
    lineHeight: 19,
  },
  footerNote: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
});
