import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from '@/shared/i18n';
import { AmenaCard, AmenaIcon, AmenaIconTile, ScreenContainer, useAppTheme } from '@/shared/ui';
import { RoleGateCard } from '@/features/auth-session';
import { LocaleSwitcher } from '@/features/locale-switch';

/** Amena-styled welcome & role selection page modeled on 01 · Welcome & 02 · Login. */
export function RoleSelectPage() {
  const { colors } = useAppTheme();
  const { t } = useTranslation();

  return (
    <ScreenContainer>
      <View style={styles.heroBlock}>
        <LinearGradient
          colors={['#0EA5E9', '#0E7CC0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.emblem}
        >
          <AmenaIcon name="triage" size={32} color="#FFFFFF" strokeWidth={2.2} />
        </LinearGradient>
        <Text style={[styles.brand, { color: colors.text }]}>{t.appTitle}</Text>
        <Text style={[styles.tagline, { color: colors.textMuted }]}>
          {t.disclaimers.notMedicalDevice}
        </Text>
      </View>

      <View style={styles.pillGrid}>
        <View style={[styles.miniCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <AmenaIconTile icon="mic" tone="info" size={36} />
          <Text style={[styles.miniLabel, { color: colors.text }]}>Derja · FR · EN</Text>
        </View>
        <View style={[styles.miniCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <AmenaIconTile icon="stethoscope" tone="success" size={36} />
          <Text style={[styles.miniLabel, { color: colors.text }]}>Doctor review</Text>
        </View>
        <View style={[styles.miniCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <AmenaIconTile icon="phone" tone="danger" size={36} />
          <Text style={[styles.miniLabel, { color: colors.text }]}>SAMU 190</Text>
        </View>
      </View>

      <LocaleSwitcher />
      <RoleGateCard />

      <AmenaCard>
        <Text style={[styles.item, { color: colors.textMuted }]}>
          {t.disclaimers.noDiagnosis}
        </Text>
        <View style={[styles.divider, { backgroundColor: colors.divider }]} />
        <Text style={[styles.item, { color: colors.textMuted }]}>
          {t.disclaimers.doctorInLoop}
        </Text>
        <View style={[styles.divider, { backgroundColor: colors.divider }]} />
        <Text style={[styles.item, { color: colors.textMuted }]}>
          {t.disclaimers.noRealPatient}
        </Text>
        <View style={[styles.divider, { backgroundColor: colors.divider }]} />
        <Text style={[styles.item, { color: colors.textMuted }]}>
          {t.disclaimers.dataProtection}
        </Text>
      </AmenaCard>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroBlock: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 4,
    gap: 8,
  },
  emblem: {
    width: 68,
    height: 68,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0E7CC0',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    elevation: 5,
  },
  brand: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: 'center',
    paddingHorizontal: 16,
  },
  pillGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  miniCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderRadius: 16,
    borderWidth: 1,
    gap: 8,
  },
  miniLabel: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  item: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  divider: {
    height: 1,
  },
});
