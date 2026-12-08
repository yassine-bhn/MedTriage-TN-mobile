import React from 'react';
import { StyleSheet } from 'react-native';
import { render } from '@testing-library/react-native';
import { I18nProvider } from '@/shared/i18n';
import { VoiceOrb } from '../ui/VoiceOrb';
import { VoicePhase } from '../model/voiceDialogue';
import { WAVE_BAR_HEIGHT, WAVE_BAR_WEIGHTS, waveBarScale } from '../model/orbMotion';

async function renderOrb(phase: VoicePhase, audioLevel: number) {
  return render(
    <I18nProvider>
      <VoiceOrb
        phase={phase}
        audioLevel={audioLevel}
        accessibilityLabel="talk"
        onPress={() => undefined}
      />
    </I18nProvider>
  );
}

function waveBarStyle(root: { getByTestId: (id: string) => { props: { style?: unknown } } }, index: number) {
  const bar = root.getByTestId(`wave-bar-${index}`);
  return StyleSheet.flatten((bar.props.style ?? null) as Parameters<typeof StyleSheet.flatten>[0]) as {
    height?: number;
    transform?: { scaleY?: number }[];
  };
}

describe('features/voice-assistant VoiceOrb reanimated', () => {
  it('keeps the existing orb states (phase) and live audioLevel props', async () => {
    for (const phase of ['idle', 'listening', 'thinking', 'speaking', 'emergency'] as const) {
      await renderOrb(phase, 0.5);
    }
  });

  it('renders five wave bars', async () => {
    const root = await renderOrb('listening', 0.5);
    expect(WAVE_BAR_WEIGHTS).toHaveLength(5);
    for (let i = 0; i < 5; i += 1) {
      expect(root.getByTestId(`wave-bar-${i}`)).toBeTruthy();
    }
  });

  it('drives wave-bar scaleY from the live audio level (not layout height)', async () => {
    const root = await renderOrb('listening', 0.9);
    const style = waveBarStyle(root, 2); // weight 1.0 bar
    expect(style.height).toBe(WAVE_BAR_HEIGHT); // fixed layout height; animate transform only
    const scaleY = style.transform?.find((t) => typeof t.scaleY === 'number')?.scaleY;
    expect(scaleY).toBeCloseTo(waveBarScale('listening', WAVE_BAR_WEIGHTS[2], 0.9), 5);
  });

  it('uses a taller wave bar when audio is louder in listening phase', async () => {
    const quiet = await renderOrb('listening', 0.1);
    const loud = await renderOrb('listening', 1);
    const quietScale = waveBarStyle(quiet, 2).transform?.find((t) => typeof t.scaleY === 'number')?.scaleY ?? 0;
    const loudScale = waveBarStyle(loud, 2).transform?.find((t) => typeof t.scaleY === 'number')?.scaleY ?? 0;
    expect(loudScale).toBeGreaterThan(quietScale);
  });
});
