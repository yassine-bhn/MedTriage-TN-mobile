import React from 'react';
import { Animated } from 'react-native';
import { render } from '@testing-library/react-native';
import { ProgressBar, clampProgress } from '@/shared/ui/ProgressBar';
import { useReducedMotion } from '@/shared/ui/useReducedMotion';

jest.mock('@/shared/ui/useReducedMotion', () => ({ useReducedMotion: jest.fn(() => false) }));
const mockUseReducedMotion = useReducedMotion as jest.Mock;

function mockLoop() {
  const animation = { start: jest.fn(), stop: jest.fn(), reset: jest.fn() };
  const spy = jest.spyOn(Animated, 'loop').mockReturnValue(animation as unknown as ReturnType<typeof Animated.loop>);
  return { spy, animation };
}

describe('clampProgress', () => {
  it('clamps to [0,1], NaN/Infinity -> NaN (indeterminate)', () => {
    expect(clampProgress(-1)).toBe(0);
    expect(clampProgress(0)).toBe(0);
    expect(clampProgress(0.5)).toBe(0.5);
    expect(clampProgress(1)).toBe(1);
    expect(clampProgress(2)).toBe(1);
    expect(Number.isNaN(clampProgress(NaN))).toBe(true);
    expect(Number.isNaN(clampProgress(Infinity))).toBe(true);
  });
});

describe('ProgressBar', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    mockUseReducedMotion.mockReturnValue(false);
  });

  it('renders accessible progressbar, non-interactive', async () => {
    const { getByRole } = await render(<ProgressBar testID="pb" accessibilityLabel="Uploading" />);
    const el = getByRole('progressbar');
    expect(el.props.testID).toBe('pb');
    expect(el.props.accessibilityLabel).toBe('Uploading');
  });

  it('indeterminate when progress omitted or NaN', async () => {
    const { getByRole, rerender } = await render(<ProgressBar />);
    expect(getByRole('progressbar').props.accessibilityValue?.now).toBeUndefined();
    await rerender(<ProgressBar progress={NaN} />);
    expect(getByRole('progressbar').props.accessibilityValue?.now).toBeUndefined();
  });

  it('determinate accessibilityValue.now reflects clamped rounded percent', async () => {
    const { getByRole, rerender } = await render(<ProgressBar progress={0.5} />);
    expect(getByRole('progressbar').props.accessibilityValue).toMatchObject({ min: 0, max: 100, now: 50 });
    await rerender(<ProgressBar progress={5} />);
    expect(getByRole('progressbar').props.accessibilityValue?.now).toBe(100);
    await rerender(<ProgressBar progress={-1} />);
    expect(getByRole('progressbar').props.accessibilityValue?.now).toBe(0);
  });

  it('indeterminate slides via native-driver loop, stops on unmount', async () => {
    const { spy, animation } = mockLoop();
    const { unmount } = await render(<ProgressBar />);
    expect(spy).toHaveBeenCalled();
    expect(animation.start).toHaveBeenCalled();
    await unmount();
    expect(animation.stop).toHaveBeenCalled();
  });

  it('reduce-motion disables indeterminate slide', async () => {
    mockUseReducedMotion.mockReturnValue(true);
    const { spy } = mockLoop();
    await render(<ProgressBar />);
    expect(spy).not.toHaveBeenCalled();
  });

  it('determinate does not run indeterminate loop', async () => {
    const { spy } = mockLoop();
    await render(<ProgressBar progress={0.3} />);
    expect(spy).not.toHaveBeenCalled();
  });
});
