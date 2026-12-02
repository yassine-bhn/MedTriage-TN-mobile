import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ModelVersion } from '@/shared/config';
import { useTranslation } from '@/shared/i18n';
import { AmenaIconTile, StatusBadge, useAppTheme } from '@/shared/ui';

/** Amena-styled registered model slot rows modeled on 10 · Prescription detail items. */
export const ModelVersionsList = React.memo(function ModelVersionsList({
  models,
}: {
  models: ModelVersion[];
}) {
  const { colors } = useAppTheme();
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <Text style={[styles.note, { color: colors.textMuted }]}>
        {t.about.noHardcodedModel}
      </Text>
      {models.map((item) => (
        <View
          key={`${item.slot}-${item.adapter}`}
          style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <AmenaIconTile icon="shield" tone="info" size={36} />
          <View style={styles.metaCol}>
            <Text style={[styles.slot, { color: colors.text }]}>{`Slot: ${item.slot}`}</Text>
            <Text style={[styles.sub, { color: colors.textMuted }]}>{`Adapter: ${item.adapter}`}</Text>
          </View>
          <StatusBadge label={item.version} tone="info" />
        </View>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  note: {
    fontSize: 12.5,
    lineHeight: 17,
  },
  row: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metaCol: {
    flex: 1,
    gap: 2,
  },
  slot: {
    fontSize: 14,
    fontWeight: '700',
  },
  sub: {
    fontSize: 12,
  },
});
