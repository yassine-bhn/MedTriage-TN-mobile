import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { useChatTheme } from './chatTheme';

export function NotADiagnosis() {
  const { c } = useChatTheme();
  return (
    <Text style={[styles.nota, { color: c.muted }]}>
      Ce n’est pas un diagnostic. Vous aurez des causes possibles à discuter avec un médecin / des résultats à faire
      revoir par un médecin. L’urgence reste SAMU 190 (197 / 198).
    </Text>
  );
}

const styles = StyleSheet.create({
  nota: { fontSize: 12, lineHeight: 17 },
});
