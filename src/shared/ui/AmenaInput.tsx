import React from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { AmenaIcon, AmenaIconName } from './AmenaIcons';
import { RADII, useAppTheme } from './theme';

export interface AmenaInputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  leftIcon?: AmenaIconName;
  rightText?: string;
  rightIcon?: AmenaIconName;
  onRightPress?: () => void;
  rightAccessibilityLabel?: string;
  focused?: boolean;
  error?: string | null;
}

/** Amena-styled input field matching 02 · Login & 03 · Register (50-52dp, 14dp radius). */
export function AmenaInput({
  label,
  leftIcon,
  rightText,
  rightIcon,
  onRightPress,
  rightAccessibilityLabel,
  error,
  onFocus,
  onBlur,
  ...rest
}: AmenaInputProps) {
  const { colors } = useAppTheme();
  const [isFocused, setIsFocused] = React.useState(false);

  const borderColor = error ? colors.danger : isFocused ? colors.primary : colors.border;

  return (
    <View style={styles.fieldGroup}>
      {label ? <Text style={[styles.label, { color: colors.text }]}>{label}</Text> : null}
      <View
        style={[
          styles.inputBox,
          {
            backgroundColor: colors.surface,
            borderColor,
          },
          isFocused && !error ? styles.focusGlow : null,
        ]}
      >
        {leftIcon ? <AmenaIcon name={leftIcon} size={18} color={colors.textMuted} /> : null}
        <TextInput
          {...rest}
          placeholderTextColor={colors.textMuted}
          onFocus={(e) => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          style={[styles.input, { color: colors.text }]}
        />
        {rightText ? <Text style={[styles.rightText, { color: colors.textMuted }]}>{rightText}</Text> : null}
        {rightIcon && onRightPress ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={rightAccessibilityLabel ?? rightIcon}
            onPress={onRightPress}
            hitSlop={8}
            style={({ pressed }) => [
              styles.rightButton,
              { opacity: pressed && Platform.OS === 'ios' ? 0.7 : 1 },
            ]}
          >
            <AmenaIcon name={rightIcon} size={18} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fieldGroup: {
    gap: 7,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 16,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 52,
    borderRadius: RADII.input,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    gap: 10,
  },
  focusGlow: {
    shadowColor: '#0E7CC0',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 6,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
  },
  rightText: {
    fontSize: 11.5,
    fontWeight: '500',
  },
  rightButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
