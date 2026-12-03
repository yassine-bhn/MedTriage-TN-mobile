import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { QueueSkeleton } from './QueueSkeleton';
import { DoctorQueueItem, ReportDTO } from '@/shared/config';
import { useTranslation } from '@/shared/i18n';
import { createIdempotencyKey } from '@/shared/lib';
import {
  AmenaCard,
  AmenaHeader,
  AmenaIcon,
  RADII,
  ScreenContainer,
  SPACING,
  TouchButton,
  useAppTheme,
  useResponsiveLayout,
} from '@/shared/ui';
import { CaseStateBadge, CaseSummaryCard } from '@/entities/case';
import { ReportView } from '@/entities/report';
import { useAuthSession } from '@/features/auth-session';
import { DoctorValidationCard } from '@/features/doctor-validate';

/** Amena-styled doctor review queue modeled on 21 · Doctor search & 08 · My appointments. */
export function DoctorQueuePage({
  onSelectCase,
}: {
  onSelectCase: (caseId: string) => void;
}) {
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  const { apiClient, session } = useAuthSession();
  const { useSplitView } = useResponsiveLayout();

  const [items, setItems] = useState<DoctorQueueItem[]>([]);
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true); // avoid an "empty queue" flash before first load
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState<ReportDTO | null>(null);

  const loadQueue = useCallback(async () => {
    setRefreshing(true);
    setLoadError(null);
    try {
      const dto = await apiClient.getDoctorQueue();
      setItems(dto.items);
      if (useSplitView && dto.items[0]) {
        const rep = await apiClient.getReport(dto.items[0].case_id);
        setSelectedReport(rep);
      }
    } catch (err) {
      // Keep partial results valid; surface a retryable error instead of a silent empty queue.
      setLoadError(err instanceof Error ? err.message : t.common.loadError);
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, [apiClient, useSplitView, t.common.loadError]);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.case_id.toLowerCase().includes(q) ||
        item.state.toLowerCase().includes(q) ||
        (item.urgency?.urgency_label ?? '').toLowerCase().includes(q)
    );
  }, [items, query]);

  const handlePressItem = useCallback(
    (caseId: string) => {
      if (useSplitView) {
        void apiClient.getReport(caseId).then(setSelectedReport);
      } else {
        onSelectCase(caseId);
      }
    },
    [apiClient, onSelectCase, useSplitView]
  );

  const renderItem = useCallback(
    ({ item }: { item: DoctorQueueItem }) => (
      <CaseSummaryCard
        caseId={item.case_id}
        state={item.state}
        urgencyLabel={item.urgency?.urgency_label ?? 'UNKNOWN'}
        onPress={handlePressItem}
      />
    ),
    [handlePressItem]
  );

  const keyExtractor = useCallback((item: DoctorQueueItem) => item.case_id, []);

  return (
    <ScreenContainer scrollable={false} header={<AmenaHeader title={t.doctor.queueHeading} />}>
      <View style={styles.headerBlock}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <AmenaIcon name="search" size={18} color={colors.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Filter by case ID or state..."
            placeholderTextColor={colors.textMuted}
            accessibilityLabel={t.doctor.queueHeading}
            style={[styles.searchInput, { color: colors.text }]}
          />
        </View>
      </View>

      <View style={useSplitView ? styles.splitRow : styles.single}>
        <View style={styles.listPane}>
          {loadError ? (
            <AmenaCard tone="danger">
              <Text accessibilityRole="alert" style={[styles.empty, { color: colors.danger }]}>
                {t.common.loadError}
              </Text>
              <TouchButton
                label={t.common.retry}
                variant="danger"
                loading={refreshing}
                onPress={() => void loadQueue()}
              />
            </AmenaCard>
          ) : loading && items.length === 0 ? (
            <View style={styles.centerBox} accessible accessibilityRole="progressbar" accessibilityLabel={t.common.loading}>
              <QueueSkeleton />
              <Text style={[styles.empty, { color: colors.textMuted }]}>{t.common.loading}</Text>
            </View>
          ) : (
            <FlatList
              data={filteredItems}
              renderItem={renderItem}
              keyExtractor={keyExtractor}
              contentContainerStyle={styles.listContent}
              ListEmptyComponent={
                !loading && !refreshing ? (
                  <AmenaCard>
                    <Text style={[styles.empty, { color: colors.textMuted }]}>
                      {t.doctor.emptyQueue}
                    </Text>
                  </AmenaCard>
                ) : undefined
              }
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={() => void loadQueue()} />
              }
            />
          )}
        </View>

        {useSplitView && selectedReport ? (
          <ScrollView style={styles.detailPane} contentContainerStyle={styles.detailContent}>
            <CaseStateBadge state={selectedReport.state} />
            <ReportView report={selectedReport} />
            <DoctorValidationCard
              caseId={selectedReport.case_id}
              onValidate={async ({ finalLabel, signature }) => {
                const actorId = session?.actorId ?? 'actor-synthetic-doctor-0001';
                await apiClient.validateReport({
                  case_id: selectedReport.case_id,
                  idempotency_key: createIdempotencyKey('ValidateReport'),
                  actor_id: actorId,
                  actor_role: 'doctor',
                  reviewed_by: actorId,
                  signature,
                  final_label: finalLabel,
                });
                const updated = await apiClient.getReport(selectedReport.case_id);
                setSelectedReport(updated);
                await loadQueue();
              }}
              onReject={async (reason) => {
                const actorId = session?.actorId ?? 'actor-synthetic-doctor-0001';
                await apiClient.rejectReport({
                  case_id: selectedReport.case_id,
                  idempotency_key: createIdempotencyKey('RejectReport'),
                  actor_id: actorId,
                  actor_role: 'doctor',
                  reason,
                });
                const updated = await apiClient.getReport(selectedReport.case_id);
                setSelectedReport(updated);
              }}
            />
          </ScrollView>
        ) : null}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerBlock: {
    gap: 10,
  },
  heading: {
    fontSize: 18,
    fontWeight: '800',
  },
  searchBox: {
    height: 50,
    borderRadius: RADII.input,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14.5,
  },
  single: {
    flex: 1,
  },
  splitRow: {
    flex: 1,
    flexDirection: 'row',
    gap: SPACING.md,
  },
  listPane: {
    flex: 1,
  },
  detailPane: {
    flex: 1.4,
  },
  detailContent: {
    gap: SPACING.md,
    paddingBottom: 16,
  },
  listContent: {
    gap: 12,
    paddingBottom: 16,
  },
  empty: {
    fontSize: 14,
    textAlign: 'center',
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 24,
  },
});
