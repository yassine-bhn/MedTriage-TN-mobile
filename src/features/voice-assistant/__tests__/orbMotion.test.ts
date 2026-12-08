import {
  WAVE_BAR_HEIGHT,
  WAVE_BAR_WEIGHTS,
  isPulseActive,
  pulseDurationMs,
  waveBarScale,
} from '../model/orbMotion';

describe('features/voice-assistant orbMotion (pure reanimated targets)', () => {
  it('keeps the five existing wave weights and bar height', () => {
    expect([...WAVE_BAR_WEIGHTS]).toEqual([0.45, 0.72, 1.0, 0.85, 0.6]);
    expect(WAVE_BAR_HEIGHT).toBe(32);
  });

  it('drives listening wave bars from the live audio level with a 0.25 floor', () => {
    const weight = WAVE_BAR_WEIGHTS[2];
    const silent = waveBarScale('listening', weight, 0);
    const loud = waveBarScale('listening', weight, 1);
    expect(silent).toBeCloseTo((8 + 0.25 * 24) / WAVE_BAR_HEIGHT, 5);
    expect(loud).toBeGreaterThan(silent);
    expect(loud).toBeCloseTo((8 + 1.0 * 24) / WAVE_BAR_HEIGHT, 5);
    // quieter input => shorter bar, louder input => taller bar
    expect(waveBarScale('listening', weight, 0.9)).toBeGreaterThan(waveBarScale('listening', weight, 0.2));
  });

  it('keeps speaking/thinking factors constant regardless of audio level', () => {
    expect(waveBarScale('speaking', 1.0, 0)).toBe(waveBarScale('speaking', 1.0, 1));
    expect(waveBarScale('speaking', 1.0, 0.5)).toBeCloseTo(Math.round(8 + 0.58 * 24) / WAVE_BAR_HEIGHT, 5);
    expect(waveBarScale('thinking', 1.0, 0)).toBe(waveBarScale('thinking', 1.0, 1));
    expect(waveBarScale('thinking', 1.0, 0.5)).toBeCloseTo(Math.round(8 + 0.35 * 24) / WAVE_BAR_HEIGHT, 5);
  });

  it('uses the idle factor 0.16 for idle and emergency phases', () => {
    const idleScale = Math.round(8 + 0.16 * 24) / WAVE_BAR_HEIGHT;
    expect(waveBarScale('idle', 1.0, 1)).toBeCloseTo(idleScale, 5);
    expect(waveBarScale('emergency', 1.0, 1)).toBeCloseTo(idleScale, 5);
  });

  it('guards against non-finite audio levels', () => {
    expect(Number.isFinite(waveBarScale('listening', 1.0, Number.NaN))).toBe(true);
    expect(Number.isFinite(waveBarScale('listening', 1.0, Number.POSITIVE_INFINITY))).toBe(true);
  });

  it('rounds bar height to whole pixels like the current renderer', () => {
    // listening weight 1.0 at level 0.5 => height round(8 + 12) = 20 => scaleY 0.625
    expect(waveBarScale('listening', 1.0, 0.5)).toBeCloseTo(20 / WAVE_BAR_HEIGHT, 5);
  });

  it('pulses only in listening, speaking, and emergency phases', () => {
    expect(isPulseActive('listening')).toBe(true);
    expect(isPulseActive('speaking')).toBe(true);
    expect(isPulseActive('emergency')).toBe(true);
    expect(isPulseActive('idle')).toBe(false);
    expect(isPulseActive('thinking')).toBe(false);
  });

  it('keeps existing pulse durations: emergency 450, listening 750, speaking 950', () => {
    expect(pulseDurationMs('emergency')).toBe(450);
    expect(pulseDurationMs('listening')).toBe(750);
    expect(pulseDurationMs('speaking')).toBe(950);
    expect(pulseDurationMs('idle')).toBe(950);
  });
});
