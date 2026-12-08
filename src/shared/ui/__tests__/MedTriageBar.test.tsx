import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SafeAreaProvider, Metrics } from 'react-native-safe-area-context';
import { MedTriageBar } from '../MedTriageBar';
import { I18nProvider } from '@/shared/i18n';

const METRICS: Metrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom: 34 },
};

async function renderBar(props: Partial<React.ComponentProps<typeof MedTriageBar>> = {}) {
  const onTabPress = jest.fn();
  const onVoicePress = jest.fn();
  const utils = await render(
    <SafeAreaProvider initialMetrics={METRICS}>
      <I18nProvider>
        <MedTriageBar activeTab="discuss" onTabPress={onTabPress} onVoicePress={onVoicePress} {...props} />
      </I18nProvider>
    </SafeAreaProvider>,
  );
  return { onTabPress, onVoicePress, ...utils };
}

describe('MedTriageBar (unified bar, prototype matching, light+dark shell)', () => {
  it('renders all four tabs + center voice button with accessible labels', async () => {
    const { getByText, getByLabelText } = await renderBar();
    expect(getByText('Triage')).toBeTruthy();
    expect(getByText('Discuss')).toBeTruthy();
    expect(getByText('Dossiers')).toBeTruthy();
    expect(getByText('À propos')).toBeTruthy();
    expect(getByText('Appel vocal')).toBeTruthy();
    expect(getByLabelText(/Démarrer un appel vocal/)).toBeTruthy();
    expect(getByLabelText('Navigation principale')).toBeTruthy();
  });

  it('marks active tab selected (not color-only) via accessibilityState', async () => {
    const { getByTestId } = await renderBar({ activeTab: 'discuss' });
    expect(getByTestId('medtriage-bar-tab-discuss').props.accessibilityState.selected).toBe(true);
    expect(getByTestId('medtriage-bar-tab-triage').props.accessibilityState.selected).toBe(false);
  });

  it('routes tab presses', async () => {
    const { getByTestId, onTabPress } = await renderBar();
    await fireEvent.press(getByTestId('medtriage-bar-tab-dossiers'));
    expect(onTabPress).toHaveBeenCalledWith('dossiers');
    await fireEvent.press(getByTestId('medtriage-bar-tab-triage'));
    expect(onTabPress).toHaveBeenCalledWith('triage');
  });

  it('opens voice call from center button', async () => {
    const { getByTestId, onVoicePress } = await renderBar();
    await fireEvent.press(getByTestId('medtriage-bar-voice'));
    expect(onVoicePress).toHaveBeenCalledTimes(1);
  });

  it('supports label overrides (i18n/RTL)', async () => {
    const { getByText } = await renderBar({ labels: { voiceCall: 'Appel vocal', discuss: 'Discuter' } });
    expect(getByText('Discuter')).toBeTruthy();
  });

  it('keeps clinical danger reachable shell; identical across roles (no role-specific bar)', async () => {
    const { queryByText } = await renderBar();
    // exactly 4 tabs, nothing role-specific injected
    expect(queryByText('File Médecin')).toBeNull();
    expect(queryByText('Rendez-vous')).toBeNull();
  });

  it('centers the voice button inside the notch curve without function style props (nativewind-safe)', async () => {
    const { StyleSheet } = require('react-native');
    const { getByTestId } = await renderBar();
    const slotStyle = StyleSheet.flatten(getByTestId('medtriage-bar-voice-slot').props.style);
    expect(slotStyle).toMatchObject({
      position: 'absolute',
      left: 0,
      right: 0,
      top: 4,
      alignItems: 'center',
    });

    const voiceBtn = getByTestId('medtriage-bar-voice');
    expect(typeof voiceBtn.props.style).not.toBe('function');
    const voiceStyle = StyleSheet.flatten(voiceBtn.props.style);
    expect(voiceStyle).toMatchObject({ width: 72, height: 72 });

    const tabBtn = getByTestId('medtriage-bar-tab-triage');
    expect(typeof tabBtn.props.style).not.toBe('function');
    const tabStyle = StyleSheet.flatten(tabBtn.props.style);
    expect(tabStyle).toMatchObject({ flex: 1, height: 64 });
  });
});


describe('MedTriageBar dark mode (AA shell, not color-only, emergency legible)', () => {
  it('renders in dark theme without losing labels/active semantics', async () => {
    const rn = require('react-native');
    jest.spyOn(rn, 'useColorScheme').mockReturnValue('dark');
    const { getByText, getByTestId } = await renderBar({ activeTab: 'triage' });
    expect(getByText('Triage')).toBeTruthy();
    expect(getByText('Discuss')).toBeTruthy();
    expect(getByText('Dossiers')).toBeTruthy();
    expect(getByText('À propos')).toBeTruthy();
    expect(getByText('Appel vocal')).toBeTruthy();
    expect(getByTestId('medtriage-bar-tab-triage').props.accessibilityState.selected).toBe(true);
    (rn.useColorScheme as jest.Mock).mockRestore();
  });
});
