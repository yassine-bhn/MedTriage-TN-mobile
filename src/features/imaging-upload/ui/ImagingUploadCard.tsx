import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTranslation } from '@/shared/i18n';
import { recordSafeEvent } from '@/shared/lib';
import { AmenaCard, AmenaIconTile, ProgressBar, StatusBadge, TouchButton, useAppTheme } from '@/shared/ui';

export interface ImagingUploadCardProps {
  needsReupload?: boolean;
  reuploadReason?: string;
  onImageSelected: (selected: boolean) => void;
  onRequestReupload: (reason: string) => Promise<void>;
  /** Optional 0..1 progress for a long-running upload; no API/contract change; no optimistic state. */
  progress?: number;
}

/** Amena-styled synthetic imaging selection & NEEDS_REUPLOAD card. */
export function ImagingUploadCard({
  needsReupload = false,
  reuploadReason,
  onImageSelected,
  onRequestReupload,
  progress,
}: ImagingUploadCardProps) {
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handlePickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      recordSafeEvent('image_picker_permission_denied', {});
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets.length > 0) {
      const asset = result.assets[0];
      setSelectedLabel(`Synthetic image staged (${asset.width ?? 0}x${asset.height ?? 0})`);
      recordSafeEvent('synthetic_image_staged', { width: asset.width, height: asset.height });
      onImageSelected(true);
    }
  };

  const handleRequestReupload = async () => {
    setBusy(true);
    try {
      await onRequestReupload(reuploadReason || 'Quality check requires re-upload');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AmenaCard>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <AmenaIconTile icon="image" tone="teal" size={38} />
          <Text style={[styles.title, { color: colors.text }]}>{t.triage.imagingHeading}</Text>
        </View>
        {needsReupload ? <StatusBadge label="NEEDS_REUPLOAD" tone="warning" /> : null}
      </View>

      {needsReupload && reuploadReason ? (
        <View
          accessibilityRole="alert"
          style={[styles.alertBox, { backgroundColor: colors.warningSurface }]}
        >
          <Text style={[styles.alertText, { color: colors.warning }]}>
            {`${t.triage.reuploadBanner}: ${reuploadReason}`}
          </Text>
        </View>
      ) : null}

      {selectedLabel ? (
        <View style={[styles.selectedBox, { backgroundColor: colors.successSurface }]}>
          <Text style={[styles.selectedText, { color: colors.success }]}>{selectedLabel}</Text>
        </View>
      ) : null}

      <View style={[styles.infoStrip, { backgroundColor: colors.infoSurface }]}>
        <Text style={[styles.meta, { color: colors.primaryDeep }]}>
          {t.triage.retrainHandoffNote}
        </Text>
      </View>

      {busy || progress !== undefined ? (
        <ProgressBar progress={progress} accessibilityLabel={t.common.loading} />
      ) : null}

      <View style={styles.actions}>
        <TouchButton
          label={t.triage.pickImageButton}
          variant="secondary"
          onPress={() => void handlePickImage()}
        />
        <TouchButton
          label={t.triage.reuploadButton}
          variant="outline"
          loading={busy}
          onPress={() => void handleRequestReupload()}
        />
      </View>
    </AmenaCard>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  title: {
    fontSize: 15.5,
    fontWeight: '700',
    flexShrink: 1,
  },
  alertBox: {
    padding: 12,
    borderRadius: 12,
  },
  alertText: {
    fontSize: 13,
    fontWeight: '600',
  },
  selectedBox: {
    padding: 10,
    borderRadius: 10,
  },
  selectedText: {
    fontSize: 13,
    fontWeight: '600',
  },
  infoStrip: {
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  meta: {
    fontSize: 12.5,
    lineHeight: 18,
  },
  actions: {
    gap: 10,
  },
});
