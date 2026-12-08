import type { VoicePhase } from './voiceDialogue';

/** Wave bar layout: 5 bars, fixed 32px layout height animated via scaleY (GPU). */
export const WAVE_BAR_WEIGHTS = [0.45, 0.72, 1.0, 0.85, 0.6] as const;
export const WAVE_BAR_MIN_HEIGHT = 8;
export const WAVE_BAR_EXTRA_HEIGHT = 24;
export const WAVE_BAR_HEIGHT = WAVE_BAR_MIN_HEIGHT + WAVE_BAR_EXTRA_HEIGHT;
/** Smoothing duration applied to wave-bar targets (ms), matching the ~80ms live level cadence. */
export const WAVE_TRANSITION_MS = 90;

const LISTENING_FLOOR = 0.25;
const SPEAKING_FACTOR = 0.58;
const THINKING_FACTOR = 0.35;
const IDLE_FACTOR = 0.16;

/** Phases whose orb halo loops (existing states; nothing new is invented). */
export function isPulseActive(phase: VoicePhase): boolean {
  return phase === 'listening' || phase === 'speaking' || phase === 'emergency';
}

/** Existing pulse durations in ms: emergency 450, listening 750, speaking 950. */
export function pulseDurationMs(phase: VoicePhase): number {
  if (phase === 'emergency') return 450;
  if (phase === 'listening') return 750;
  return 950;
}

/**
 * scaleY target for one wave bar, preserving current visuals exactly:
 * - listening: max(0.25, audioLevel * weight), live from the current level
 * - speaking: 0.58 * weight
 * - thinking: 0.35 * weight
 * - idle/emergency: 0.16
 * Height = round(8 + factor * 24) px over a fixed 32px bar -> scaleY = height / 32.
 */
export function waveBarScale(phase: VoicePhase, weight: number, audioLevel: number): number {
  'worklet';
  const level = Number.isFinite(audioLevel) ? audioLevel : 0;
  let activeFactor: number;
  if (phase === 'listening') {
    activeFactor = Math.max(LISTENING_FLOOR, level * weight);
  } else if (phase === 'speaking') {
    activeFactor = SPEAKING_FACTOR * weight;
  } else if (phase === 'thinking') {
    activeFactor = THINKING_FACTOR * weight;
  } else {
    activeFactor = IDLE_FACTOR;
  }
  const barHeight = Math.round(WAVE_BAR_MIN_HEIGHT + activeFactor * WAVE_BAR_EXTRA_HEIGHT);
  return barHeight / WAVE_BAR_HEIGHT;
}
