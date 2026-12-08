import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { useTranslation } from '@/shared/i18n';

export const MEDTRIAGE_BAR_ACCENT_LIGHT = '#4A2FD0';
export const MEDTRIAGE_BAR_INACTIVE = '#33333C';
export const MEDTRIAGE_BAR_GRADIENT: [string, string, string] = ['#3411B8', '#7B45E6', '#C9609F'];

export type MedTriageTabKey = 'triage' | 'discuss' | 'dossiers' | 'about';

export interface MedTriageBarLabels {
  triage: string;
  discuss: string;
  dossiers: string;
  about: string;
  voiceCall: string;
}

export interface MedTriageBarProps {
  activeTab?: MedTriageTabKey | null;
  onTabPress: (tab: MedTriageTabKey) => void;
  onVoicePress: () => void;
  labels?: Partial<MedTriageBarLabels>;
  /** keep SAMU/emergency reachable; identical shell in prototype + production */
  testID?: string;
}

/** Notched bar surface; viewBox 0 0 374 140. Stretched horizontally, geometry kept vertically. */
const BAR_PATH =
  'M28 40H123C140 40 139 50 144 60C152 76 168 86 187 86C206 86 222 76 230 60C235 50 234 40 251 40H346C362 40 374 52 374 68V112C374 128 362 140 346 140H28C12 140 0 128 0 112V68C0 52 12 40 28 40Z';
const BAR_HEIGHT = 140;

const BAR_LIGHT = {
  surface: '#FFFFFF',
  active: MEDTRIAGE_BAR_ACCENT_LIGHT,
  inactive: MEDTRIAGE_BAR_INACTIVE,
  fg: '#17171C',
  voiceShadow: 'rgba(20,20,40,0.14)',
};
const BAR_DARK = {
  surface: '#1D1B2A',
  active: '#C9BDFF',
  inactive: '#D5D3E3',
  fg: '#F2F1F8',
  voiceShadow: 'rgba(0,0,0,0.5)',
};

function tabIcon(tab: MedTriageTabKey, color: string, strokeWidth: number) {
  // prototype SVG paths (24x24, stroke currentColor)
  if (tab === 'triage') {
    return (
      <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round">
        <Path d="M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4z" />
      </Svg>
    );
  }
  if (tab === 'discuss') {
    return (
      <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round">
        <Path d="M4 5h16v11H10l-5 4v-4H4z" />
      </Svg>
    );
  }
  if (tab === 'dossiers') {
    return (
      <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round">
        <Path d="M3 6h7l2 2h9v11H3z" />
      </Svg>
    );
  }
  // about
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round">
      <Circle cx={12} cy={8} r={4} />
      <Path d="M4.5 20c1.5-4 4.5-5 7.5-5s6 1 7.5 5" />
    </Svg>
  );
}

interface BarTabButtonProps {
  tab: MedTriageTabKey;
  label: string;
  active: boolean;
  color: string;
  onPress: (tab: MedTriageTabKey) => void;
  testID: string;
}

/** Static-style array avoids nativewind/css-interop dropping function `style` props on Pressable. */
function BarTabButton({ tab, label, active, color, onPress, testID }: BarTabButtonProps) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      aria-current={active ? 'page' : undefined}
      onPress={() => onPress(tab)}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[styles.tab, pressed ? styles.tabPressed : null]}
      testID={`${testID}-tab-${tab}`}
    >
      {tabIcon(tab, color, active ? 2 : 1.8)}
      <Text numberOfLines={1} style={[styles.tabLabel, { color, fontWeight: active ? '700' : '400' }]}>
        {label}
      </Text>
    </Pressable>
  );
}

/** MedTriage-TN Chat Redesign unified bottom bar. One identical shell on every screen; light + dark. */
export function MedTriageBar({
  activeTab = null,
  onTabPress,
  onVoicePress,
  labels,
  testID = 'medtriage-bar',
}: MedTriageBarProps) {
  const { t } = useTranslation();
  const isDark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const palette = isDark ? BAR_DARK : BAR_LIGHT;
  const [voicePressed, setVoicePressed] = useState(false);

  const L: MedTriageBarLabels = {
    triage: labels?.triage ?? (t.nav.triage || 'Triage'),
    discuss: labels?.discuss ?? 'Discuss',
    dossiers: labels?.dossiers ?? (t.nav.cases || 'Dossiers'),
    about: labels?.about ?? (t.nav.about || 'À propos'),
    voiceCall: labels?.voiceCall ?? 'Appel vocal',
  };

  const renderTab = (tab: MedTriageTabKey, label: string) => {
    const active = activeTab === tab;
    const color = active ? palette.active : palette.inactive;
    return (
      <BarTabButton
        key={tab}
        tab={tab}
        label={label}
        active={active}
        color={color}
        onPress={onTabPress}
        testID={testID}
      />
    );
  };

  return (
    <View style={styles.outer} testID={testID}>
      <View
        style={styles.bar}
        accessibilityRole="navigation"
        accessibilityLabel="Navigation principale"
      >
        {/* notched bar shape (prototype SVG, full 140px height) */}
        <Svg
          width="100%"
          height={BAR_HEIGHT}
          viewBox={`0 0 374 ${BAR_HEIGHT}`}
          preserveAspectRatio="none"
          style={styles.notchSvg}
          pointerEvents="none"
        >
          <Path fill={palette.surface} d={BAR_PATH} stroke="none" />
        </Svg>

        {/* 4 tabs in two groups */}
        <View style={styles.leftGroup}>
          {renderTab('triage', L.triage)}
          {renderTab('discuss', L.discuss)}
        </View>
        <View style={styles.rightGroup}>
          {renderTab('dossiers', L.dossiers)}
          {renderTab('about', L.about)}
        </View>

        {/* raised center voice button aligned inside the notch curve */}
        <View style={styles.voiceSlot} pointerEvents="box-none" testID={`${testID}-voice-slot`}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Démarrer un appel vocal avec l'assistant. ${L.voiceCall}`}
            onPress={onVoicePress}
            onPressIn={() => setVoicePressed(true)}
            onPressOut={() => setVoicePressed(false)}
            style={[styles.voiceWrap, voicePressed ? styles.voicePressed : null]}
            testID={`${testID}-voice`}
          >
            <View style={[styles.voiceOuter, { backgroundColor: palette.surface, shadowColor: palette.voiceShadow }]}>
              <LinearGradient
                colors={MEDTRIAGE_BAR_GRADIENT}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.voiceInner}
              >
                {/* waveform icon */}
                <Svg width={30} height={30} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.2} strokeLinecap="round">
                  <Path d="M3 10.5v3M7.5 7v10M12 3.5v17M16.5 7v10M21 10.5v3" />
                </Svg>
              </LinearGradient>
            </View>
          </Pressable>
        </View>
        <View style={styles.voiceLabelSlot} pointerEvents="none">
          <Text style={[styles.voiceLabel, { color: palette.fg }]} numberOfLines={1} testID={`${testID}-voice-label`}>
            {L.voiceCall}
          </Text>
        </View>
      </View>

      {/* fill under the bar down to the device edge (home indicator area) */}
      <View style={{ height: insets.bottom, backgroundColor: palette.surface }} pointerEvents="none" />
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { width: '100%', alignSelf: 'stretch' },
  bar: { height: BAR_HEIGHT, marginHorizontal: 8, position: 'relative', overflow: 'visible' },
  notchSvg: { position: 'absolute', left: 0, top: 0, width: '100%' },
  voiceSlot: { position: 'absolute', left: 0, right: 0, top: 4, alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  voiceWrap: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center' },
  voicePressed: { opacity: 0.85 },
  voiceOuter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    shadowOpacity: 0.14,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  voiceInner: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  voiceLabelSlot: { position: 'absolute', left: 0, right: 0, top: 102, alignItems: 'center' },
  voiceLabel: { width: 120, textAlign: 'center', fontSize: 12, fontWeight: '700' },
  leftGroup: { position: 'absolute', left: 4, top: 60, width: 128, flexDirection: 'row' },
  rightGroup: { position: 'absolute', right: 4, top: 60, width: 128, flexDirection: 'row' },
  tab: { flex: 1, height: 64, alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: 'transparent' },
  tabPressed: { opacity: 0.7 },
  tabLabel: { fontSize: 11, textAlign: 'center' },
});
