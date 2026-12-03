import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { CaseListSkeleton } from './CaseListSkeleton';
import { CaseDTO, ReportDTO } from '@/shared/config';
import { useTranslation } from '@/shared/i18n';
import { AmenaCard, AmenaHeader, AmenaIcon, ScreenContainer, SPACING, TouchButton, useAppTheme, useResponsiveLayout } from '@/shared/ui';
import { CaseSummaryCard } from '@/entities/case';
import { ReportView } from '@/entities/report';
import { useAuthSession } from '@/features/auth-session';

export interface PatientCasesPageProps {
  caseIds: string[];
  onOpenCase: (caseId: string) => void;
}

type CaseFilter = 'all' | 'review' | 'validated' | 'emergency';

/** Amena-styled cases list modeled on 08 · My appointments & 09 · Prescriptions. */
export function PatientCasesPage({ caseIds, onOpenCase }: PatientCasesPageProps) {
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  const { apiClient } = useAuthSession();
  const { useSplitView } = useResponsiveLayout();
  const [cases, setCases] = useState<CaseDTO[]>([]);
  const [filter, setFilter] = useState<CaseFilter>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true); // avoid a "no cases" flash before first load
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedReport, setSelectedReport] = useState<ReportDTO | null>(null);

  const idsToLoad = caseIds.length > 0 ? caseIds : ['case-synthetic-0001'];

  const loadCases = useCallback(async () => {
    setRefreshing(true);
    setLoadError(null);
    try {
      const results = await Promise.all(idsToLoad.map((id) => apiClient.getCase(id)));
      setCases(results);
      if (useSplitView && results[0]) {
        const rep = await apiClient.getReport(results[0].case_id);
        setSelectedReport(rep);
      }
    } catch (err) {
      // Keep partial results valid; surface a retryable error instead of a silent empty list.
      setLoadError(err instanceof Error ? err.message : t.common.loadError);
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, [apiClient, idsToLoad.join(','), useSplitView, t.common.loadError]);

  useEffect(() => {
    void loadCases();
  }, [loadCases]);

  const filteredCases = useMemo(() => {
    if (filter === 'all') return cases;
    if (filter === 'validated') return cases.filter((c) => c.state === 'VALIDATED');
    if (filter === 'emergency') {
      return cases.filter((c) => c.state === 'EMERGENCY' || c.urgency.emergency);
    }
    return cases.filter((c) => c.state !== 'VALIDATED');
  }, [cases, filter]);

  const handleSelectCase = useCallback(
    (caseId: string) => {
      if (useSplitView) {
        void apiClient.getReport(caseId).then(setSelectedReport);
      } else {
        onOpenCase(caseId);
      }
    },
    [apiClient, onOpenCase, useSplitView]
  );

  const renderItem = useCallback(
    ({ item }: { item: CaseDTO }) => (
      <CaseSummaryCard
        caseId={item.case_id}
        state={item.state}
        urgencyLabel={item.urgency.urgency_label}
        partial={item.partial}
        onPress={handleSelectCase}
      />
    ),
    [handleSelectCase]
  );

  const keyExtractor = useCallback((item: CaseDTO) => item.case_id, []);

  const pills: Array<{ key: CaseFilter; label: string }> = [
    { key: 'all', label: `All · ${cases.length}` },
    { key: 'review', label: 'In review' },
    { key: 'validated', label: 'Validated' },
    { key: 'emergency', label: 'Emergency' },
  ];

  return (
    <ScreenContainer scrollable={false} header={<AmenaHeader title={t.nav.cases} />}>
      <View style={styles.filterRow}>
        {pills.map((pill) => {
          const active = pill.key === filter;
          return (
            <Pressable
              key={pill.key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setFilter(pill.key)}
              style={[
                styles.pill,
                {
                  backgroundColor: active ? colors.primary : colors.surface,
                  borderColor: active ? colors.primary : colors.border,
                  borderWidth: active ? 0 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.pillText,
                  { color: active ? colors.onPrimary : colors.textMuted },
                ]}
              >
                {pill.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={useSplitView ? styles.splitRow : styles.single}>
        <View style={styles.listPane}>
          {loadError ? (
            <AmenaCard tone="danger">
              <View style={styles.emptyBox}>
                <AmenaIcon name="alert" size={24} color={colors.danger} />
                <Text accessibilityRole="alert" style={[styles.emptyText, { color: colors.danger }]}>
                  {t.common.loadError}
                </Text>
                <TouchButton
                  label={t.common.retry}
                  variant="danger"
                  loading={refreshing}
                  onPress={() => void loadCases()}
                />
              </View>
            </AmenaCard>
          ) : loading && cases.length === 0 ? (
            <View style={styles.centerBox} accessible accessibilityRole="progressbar" accessibilityLabel={t.common.loading}>
              <CaseListSkeleton />
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>{t.common.loading}</Text>
            </View>
          ) : (
            <FlatList
              data={filteredCases}
              renderItem={renderItem}
              keyExtractor={keyExtractor}
              contentContainerStyle={styles.listContent}
              ListEmptyComponent={
                !loading && !refreshing ? (
                  <AmenaCard>
                    <View style={styles.emptyBox}>
                      <AmenaIcon name="cases" size={24} color={colors.textMuted} />
                      <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                        {t.common.noResults}
                      </Text>
                    </View>
                  </AmenaCard>
                ) : undefined
              }
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={() => void loadCases()} />
              }
            />
          )}
        </View>
        {useSplitView && selectedReport ? (
          <View style={styles.detailPane}>
            <ReportView report={selectedReport} />
          </View>
        ) : null}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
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
  listContent: {
    gap: 12,
    paddingBottom: 16,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  emptyText: {
    fontSize: 13.5,
    fontWeight: '600',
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
