import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNetworkStatus } from '@/shared/lib';
import { useTranslation } from '@/shared/i18n';
import { SPACING, useAppTheme } from './theme';
import { AmenaIcon } from './AmenaIcons';

export function ScreenContainer({
  children,
  scrollable = true,
  footer,
  header,
}: {
  children: React.ReactNode;
  scrollable?: boolean;
  footer?: React.ReactNode;
  header?: React.ReactNode;
}) {
  const { colors } = useAppTheme();
  const { isOnline } = useNetworkStatus();
  const { t } = useTranslation();

  return (
    <SafeAreaView
      className="flex-1"
      style={[styles.safe, { backgroundColor: colors.background }]}
    >
      {header}

      {!isOnline ? (
        <View
          accessibilityRole="alert"
          style={[styles.offlineBanner, { backgroundColor: colors.warningSurface }]}
        >
          <AmenaIcon name="alert" size={16} color={colors.warning} />
          <Text style={[styles.offlineText, { color: colors.warning }]}>
            {t.offlineBanner}
          </Text>
        </View>
      ) : null}

      {scrollable ? (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={styles.fixedContent}>{children}</View>
      )}

      {footer ? (
        <View style={[styles.footer, { borderTopColor: colors.border, backgroundColor: colors.surface }]}>
          {footer}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: SPACING.lg,
    marginTop: SPACING.sm,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  offlineText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 17,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xl,
    gap: SPACING.md,
  },
  fixedContent: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.md,
    gap: SPACING.md,
  },
  footer: {
    padding: SPACING.md,
    borderTopWidth: 1,
  },
});
