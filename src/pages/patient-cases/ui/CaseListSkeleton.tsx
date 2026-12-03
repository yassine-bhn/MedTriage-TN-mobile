import React from 'react';
import { StyleSheet, View } from 'react-native';
import { AmenaCard, Skeleton, SPACING, useAppTheme } from '@/shared/ui';

const ROWS = 4;

/**
 * Known-shape placeholder for the case list (matches CaseSummaryCard layout).
 * Decorative; hidden from assistive tech; shimmer is on the shared Skeleton.
 */
export const CaseListSkeleton = React.memo(function CaseListSkeleton({ testID = 'case-list-skeleton' }: { testID?: string }) {
  const { colors } = useAppTheme();
  return (
    <View testID={testID} style={styles.wrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: ROWS }, (_, i) => (
        <AmenaCard key={i}>
          <View style={styles.topRow}>
            <Skeleton width={38} height={38} radius={12} />
            <View style={styles.meta}>
              <Skeleton width="55%" height={14} />
              <Skeleton width="35%" height={12} />
            </View>
          </View>
          <View style={[styles.strip, { backgroundColor: colors.surfaceElevated }]}>
            <Skeleton width={90} height={20} radius={999} />
          </View>
        </AmenaCard>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: { gap: SPACING.sm },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  meta: { flex: 1, gap: 6 },
  strip: { marginTop: 10, padding: 8, borderRadius: 12 },
});
