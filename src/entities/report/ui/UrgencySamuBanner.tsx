import React from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { Urgency } from '@/shared/config';
import { useTranslation } from '@/shared/i18n';
import { AmenaCard, AmenaIcon, TouchButton, useAppTheme } from '@/shared/ui';

/** Amena-styled SAMU 190 urgency banner (never hidden on emergency or report views). */
export const UrgencySamuBanner = React.memo(function UrgencySamuBanner({
  urgency,
}: {
  urgency: Urgency;
}) {
  const { colors } = useAppTheme();
  const { t } = useTranslation();
  const contact = urgency.emergency_contact;

  const isEmergency = urgency.emergency || urgency.urgency_label === 'EMERGENCY';
  const fg = isEmergency ? colors.danger : colors.warning;

  const callNumber = (num: string) => {
    void Linking.openURL(`tel:${num}`);
  };

  return (
    <AmenaCard tone={isEmergency ? 'danger' : 'warning'}>
      <View accessibilityRole="alert" style={styles.headerRow}>
        <View style={[styles.iconBox, { backgroundColor: colors.surface }]}>
          <AmenaIcon name={isEmergency ? 'phone' : 'alert'} size={19} color={fg} />
        </View>
        <View style={styles.textCol}>
          <Text style={[styles.title, { color: fg }]}>
            {isEmergency
              ? t.emergency.urgentTitle
              : `${t.report.urgencyHeading}: ${urgency.urgency_label}`}
          </Text>
          <Text style={[styles.samu, { color: fg }]}>
            {`${contact.service} ${contact.number} · ${t.emergency.policeLabel} · ${t.emergency.civilProtectionLabel}`}
          </Text>
        </View>
      </View>

      <Text style={[styles.meta, { color: colors.textMuted }]}>
        {`${t.emergency.clinicianPendingNote} (reviewed_by: ${contact.reviewed_by})`}
      </Text>

      <TouchButton
        label={`${t.emergency.callSamu} (${contact.number})`}
        variant="danger"
        onPress={() => callNumber(contact.number)}
      />
    </AmenaCard>
  );
});

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  textCol: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 15.5,
    fontWeight: '800',
    lineHeight: 20,
  },
  samu: {
    fontSize: 13.5,
    fontWeight: '700',
    lineHeight: 18,
  },
  meta: {
    fontSize: 12,
    lineHeight: 16,
  },
});
