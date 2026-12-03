import React from 'react';
import { ActivityIndicator } from 'react-native';
import { useAppTheme } from './theme';

export interface SpinnerProps {
  /** RN sizes, or a numeric size. Default 'small'. */
  size?: 'small' | 'large' | number;
  /** Defaults to theme primary color. */
  color?: string;
  /** Accessibility label; reuse `t.common.loading` at call site. */
  accessibilityLabel?: string;
  testID?: string;
}

/**
 * Themed wrapper over RN `ActivityIndicator`.
 * Small-action / unknown-shape loading. `accessibilityRole="progressbar"`.
 * No timers, no clinical meaning, no swallowed errors.
 */
export const Spinner = React.memo(function Spinner({
  size = 'small',
  color,
  accessibilityLabel,
  testID,
}: SpinnerProps) {
  const { colors } = useAppTheme();
  return (
    <ActivityIndicator
      size={size}
      color={color ?? colors.primary}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      testID={testID}
    />
  );
});
