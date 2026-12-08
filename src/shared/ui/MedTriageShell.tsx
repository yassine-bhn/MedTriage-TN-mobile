import React from 'react';
import { StyleSheet, View } from 'react-native';
import { MedTriageBar, MedTriageTabKey } from './MedTriageBar';

export interface MedTriageShellProps {
  children: React.ReactNode;
  activeTab?: MedTriageTabKey | null;
  onTabPress: (tab: MedTriageTabKey) => void;
  onVoicePress: () => void;
}

/** Persistent shell: renders the SAME identical MedTriageBar on every screen (tab roots + pushed), light + dark. */
export function MedTriageShell({ children, activeTab = null, onTabPress, onVoicePress }: MedTriageShellProps) {
  return (
    <View style={styles.root}>
      <View style={styles.content}>{children}</View>
      <MedTriageBar activeTab={activeTab} onTabPress={onTabPress} onVoicePress={onVoicePress} />
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 }, content: { flex: 1 } });
