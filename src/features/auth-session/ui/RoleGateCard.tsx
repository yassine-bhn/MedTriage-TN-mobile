import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTranslation } from '@/shared/i18n';
import { AmenaCard, AmenaInput, StatusBadge, TouchButton, useAppTheme } from '@/shared/ui';
import { useAuthSession } from '../model/AuthSessionContext';

/** Amena-styled role selection card modeled on 01 · Welcome & 02 · Login. */
export function RoleGateCard() {
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  const { signInAsRole, signInWithCredentials } = useAuthSession();
  const [busyRole, setBusyRole] = useState<'patient' | 'doctor' | 'jwt' | null>(null);
  const [showJwtForm, setShowJwtForm] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSelect = async (role: 'patient' | 'doctor') => {
    setErrorMsg(null);
    setBusyRole(role);
    try {
      await signInAsRole(role);
    } finally {
      setBusyRole(null);
    }
  };

  const handleJwtLogin = async () => {
    setErrorMsg(null);
    setBusyRole('jwt');
    try {
      await signInWithCredentials(username.trim(), password);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'JWT authentication failed');
    } finally {
      setBusyRole(null);
    }
  };

  return (
    <AmenaCard style={styles.card}>
      <StatusBadge label="SYNTHETIC PROTOTYPE" tone="warning" />
      <Text style={[styles.title, { color: colors.text }]}>{t.auth.title}</Text>
      <Text style={[styles.subtitle, { color: colors.textMuted }]}>{t.auth.subtitle}</Text>
      <View style={[styles.noticeBox, { backgroundColor: colors.warningSurface }]}>
        <Text style={[styles.notice, { color: colors.warning }]}>{t.auth.syntheticNotice}</Text>
      </View>

      <View style={styles.actions}>
        <TouchButton
          label={t.auth.patientRole}
          loading={busyRole === 'patient'}
          disabled={busyRole !== null}
          onPress={() => void handleSelect('patient')}
        />
        <TouchButton
          label={t.auth.doctorRole}
          variant="outline"
          loading={busyRole === 'doctor'}
          disabled={busyRole !== null}
          onPress={() => void handleSelect('doctor')}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => setShowJwtForm((prev) => !prev)}
        style={styles.toggleRow}
      >
        <Text style={[styles.toggleText, { color: colors.primary }]}>
          {showJwtForm ? 'Hide backend JWT sign-in' : 'Sign in with backend JWT credentials'}
        </Text>
      </Pressable>

      {showJwtForm ? (
        <View style={styles.jwtForm}>
          <AmenaInput
            label="Pseudonymous handle"
            placeholder="patient-0001 or doctor-0001"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
          <AmenaInput
            label="Password"
            placeholder="Enter password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          {errorMsg ? (
            <Text style={[styles.errorText, { color: colors.danger }]}>{errorMsg}</Text>
          ) : null}
          <TouchButton
            label="Sign in with JWT"
            variant="secondary"
            loading={busyRole === 'jwt'}
            disabled={busyRole !== null || !username.trim() || !password}
            onPress={() => void handleJwtLogin()}
          />
        </View>
      ) : null}
    </AmenaCard>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 20,
    borderRadius: 20,
    gap: 12,
  },
  title: {
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.4,
    lineHeight: 29,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
  },
  noticeBox: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  notice: {
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 18,
  },
  actions: {
    gap: 12,
    marginTop: 4,
  },
  toggleRow: {
    paddingVertical: 6,
    alignItems: 'center',
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '600',
  },
  jwtForm: {
    gap: 10,
    paddingTop: 4,
  },
  errorText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
});
