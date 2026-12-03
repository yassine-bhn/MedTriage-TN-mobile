import React from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { MIN_TOUCH_TARGET, RADII, SPACING, useAppTheme } from './theme';
import { Spinner } from './Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'outline' | 'dangerOutline';

export interface TouchButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  accessibilityHint?: string;
  testID?: string;
  style?: ViewStyle;
  className?: string;
  compact?: boolean;
}

/** Amena-styled accessible button (54px primary/outline or >=48px compact pill). */
export const TouchButton = React.memo(function TouchButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  accessibilityHint,
  testID,
  style,
  className,
  compact = false,
}: TouchButtonProps) {
  const { colors } = useAppTheme();
  const isBlocked = disabled || loading;

  const backgroundColor =
    variant === 'primary'
      ? colors.primary
      : variant === 'danger'
        ? colors.danger
        : variant === 'secondary'
          ? colors.infoSurface
          : colors.surface;

  const textColor =
    variant === 'primary' || variant === 'danger'
      ? colors.onPrimary
      : variant === 'dangerOutline'
        ? colors.danger
        : variant === 'outline'
          ? colors.primary
          : colors.primaryDeep;

  const borderColor =
    variant === 'outline'
      ? colors.outlineBorder
      : variant === 'dangerOutline'
        ? colors.dangerBorder
        : colors.border;

  const hasBorder = variant === 'outline' || variant === 'dangerOutline';

  const handlePress = () => {
    if (isBlocked) return;
    if (Platform.OS !== 'web') {
      void Haptics.impactAsync(
        variant === 'danger' || variant === 'dangerOutline'
          ? Haptics.ImpactFeedbackStyle.Heavy
          : Haptics.ImpactFeedbackStyle.Light
      );
    }
    onPress();
  };

  return (
    <Pressable
      testID={testID}
      className={className}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isBlocked, busy: loading }}
      disabled={isBlocked}
      onPress={handlePress}
      android_ripple={{ color: 'rgba(14,124,192,0.12)' }}
      style={({ pressed }) => [
        styles.base,
        compact ? styles.compact : styles.regular,
        {
          backgroundColor,
          borderColor,
          borderWidth: hasBorder ? 1.5 : 0,
          opacity: isBlocked ? 0.5 : pressed && Platform.OS === 'ios' ? 0.85 : 1,
        },
        variant === 'primary' ? styles.primaryShadow : null,
        style,
      ]}
    >
      {loading ? (
        <Spinner color={textColor} />
      ) : (
        <Text style={[styles.label, compact ? styles.compactLabel : null, { color: textColor }]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  base: {
    minHeight: MIN_TOUCH_TARGET,
    minWidth: MIN_TOUCH_TARGET,
    borderRadius: RADII.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  regular: {
    minHeight: 54,
    paddingVertical: 14,
    paddingHorizontal: SPACING.md,
  },
  compact: {
    minHeight: MIN_TOUCH_TARGET,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  primaryShadow: {
    shadowColor: '#0E7CC0',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 3,
  },
  label: {
    fontSize: 15.5,
    fontWeight: '600',
    textAlign: 'center',
  },
  compactLabel: {
    fontSize: 13.5,
  },
});
