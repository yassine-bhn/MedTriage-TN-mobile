import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CaseState, UrgencyLabel } from '@/shared/config';
import { AmenaIcon, MIN_TOUCH_TARGET, RADII, StatusBadge, useAppTheme } from '@/shared/ui';
import { CaseStateBadge } from './CaseStateBadge';

export interface CaseSummaryCardProps {
  caseId: string;
  state: CaseState;
  urgencyLabel: UrgencyLabel;
  partial?: boolean;
  onPress: (caseId: string) => void;
}

/** Amena-styled case list card modeled on 08 · My appointments & 09 · Prescriptions. */
export const CaseSummaryCard = React.memo(function CaseSummaryCard({
  caseId,
  state,
  urgencyLabel,
  partial = false,
  onPress,
}: CaseSummaryCardProps) {
  const { colors } = useAppTheme();
  const isEmergency = urgencyLabel === 'EMERGENCY' || state === 'EMERGENCY';
  const isValidated = state === 'VALIDATED';

  const avatarGradient: [string, string] = isEmergency
    ? ['#BA1A1A', '#93000A']
    : isValidated
      ? ['#00813A', '#006E2F']
      : ['#0A6399', '#075E8F'];

  return (
    <Pressable
      className="rounded-card"
      accessibilityRole="button"
      accessibilityLabel={`${caseId}, ${state}, ${urgencyLabel}`}
      onPress={() => onPress(caseId)}
      android_ripple={{ color: 'rgba(14,124,192,0.08)' }}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: isEmergency ? colors.danger : colors.border,
          opacity: pressed && Platform.OS === 'ios' ? 0.88 : 1,
        },
      ]}
    >
      <View style={styles.topRow}>
        <LinearGradient
          colors={avatarGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.avatar}
        >
          <AmenaIcon name={isEmergency ? 'alert' : 'fileText'} size={20} color="#FFFFFF" />
        </LinearGradient>

        <View style={styles.meta}>
          <View style={styles.headerRow}>
            <Text numberOfLines={1} style={[styles.caseId, { color: colors.text }]}>
              {caseId}
            </Text>
            <CaseStateBadge state={state} />
          </View>
        </View>

        <AmenaIcon name="chevronRight" size={16} color={colors.textMuted} />
      </View>

      <View style={[styles.strip, { backgroundColor: colors.surfaceElevated }]}>
        <StatusBadge
          label={urgencyLabel}
          tone={isEmergency ? 'danger' : 'info'}
        />
        {partial ? <StatusBadge label="PARTIAL" tone="warning" /> : null}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    minHeight: MIN_TOUCH_TARGET,
    padding: 14,
    borderRadius: RADII.card,
    borderWidth: 1,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  meta: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  caseId: {
    fontSize: 14.5,
    fontWeight: '700',
    flexShrink: 1,
  },
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
});
