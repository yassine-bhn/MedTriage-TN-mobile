import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from './theme';

export type BadgeTone = 'neutral' | 'info' | 'teal' | 'warning' | 'danger' | 'success';

/** Amena-styled pill badge with 6px status dot and tinted fill. */
export const StatusBadge = React.memo(function StatusBadge({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: BadgeTone;
}) {
  const { colors } = useAppTheme();

  const bg =
    tone === 'danger'
      ? colors.dangerSurface
      : tone === 'warning'
        ? colors.warningSurface
        : tone === 'success'
          ? colors.successSurface
          : tone === 'info'
            ? colors.infoSurface
            : tone === 'teal'
              ? colors.tealSurface
              : colors.surfaceElevated;

  const fg =
    tone === 'danger'
      ? colors.danger
      : tone === 'warning'
        ? colors.warning
        : tone === 'success'
          ? colors.success
          : tone === 'info'
            ? colors.info
            : tone === 'teal'
              ? colors.teal
              : colors.textMuted;

  return (
    <View
      className="flex-row items-center self-start rounded-full px-2.5 h-6 gap-1.5"
      style={[styles.badge, { backgroundColor: bg }]}
    >
      <View style={[styles.dot, { backgroundColor: fg }]} />
      <Text style={[styles.text, { color: fg }]}>{label}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    height: 24,
    paddingHorizontal: 9,
    borderRadius: 999,
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 999,
  },
  text: {
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
