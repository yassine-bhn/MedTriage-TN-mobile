import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { AmenaIcon, AmenaIconName } from './AmenaIcons';
import { RADII, useAppTheme } from './theme';

export type AmenaSurfaceTone = 'default' | 'info' | 'teal' | 'warning' | 'danger' | 'success';

export function AmenaCard({
  children,
  tone = 'default',
  style,
  className,
}: {
  children: React.ReactNode;
  tone?: AmenaSurfaceTone;
  style?: ViewStyle;
  className?: string;
}) {
  const { colors } = useAppTheme();

  const backgroundColor =
    tone === 'info'
      ? colors.surfaceInfoSoft
      : tone === 'warning'
        ? colors.warningSurface
        : tone === 'danger'
          ? colors.dangerSurface
          : tone === 'success'
            ? colors.successSurface
            : colors.surface;

  const borderColor =
    tone === 'info'
      ? colors.outlineBorder
      : tone === 'warning'
        ? colors.warning
        : tone === 'danger'
          ? colors.danger
          : tone === 'success'
            ? colors.success
            : colors.border;

  return (
    <View
      className={className}
      style={[
        styles.card,
        { backgroundColor, borderColor, borderWidth: tone === 'danger' || tone === 'warning' ? 1.5 : 1 },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function AmenaIconTile({
  icon,
  tone = 'info',
  size = 38,
}: {
  icon: AmenaIconName;
  tone?: Exclude<AmenaSurfaceTone, 'default'> | 'neutral';
  size?: number;
}) {
  const { colors } = useAppTheme();

  const bg =
    tone === 'danger'
      ? colors.dangerSurface
      : tone === 'warning'
        ? colors.warningSurface
        : tone === 'success'
          ? colors.successSurface
          : tone === 'teal'
            ? colors.tealSurface
            : tone === 'neutral'
              ? colors.surfaceElevated
              : colors.infoSurface;

  const fg =
    tone === 'danger'
      ? colors.danger
      : tone === 'warning'
        ? colors.warning
        : tone === 'success'
          ? colors.success
          : tone === 'teal'
            ? colors.teal
            : tone === 'neutral'
              ? colors.textMuted
              : colors.primary;

  return (
    <View
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: size >= 44 ? 14 : 11,
          backgroundColor: bg,
        },
      ]}
    >
      <AmenaIcon name={icon} size={Math.round(size * 0.5)} color={fg} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: RADII.card,
    padding: 16,
    gap: 10,
  },
  tile: {
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
});
