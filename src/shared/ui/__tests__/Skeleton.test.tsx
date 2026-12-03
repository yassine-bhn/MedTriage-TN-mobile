import React from 'react';
import { Animated } from 'react-native';
import { render } from '@testing-library/react-native';
import { Skeleton } from '@/shared/ui/Skeleton';
import { useReducedMotion } from '@/shared/ui/useReducedMotion';

jest.mock('@/shared/ui/useReducedMotion', () => ({ useReducedMotion: jest.fn(() => false) }));

const mockUseReducedMotion = useReducedMotion as jest.Mock;

function mockLoop() {
  const animation = { start: jest.fn(), stop: jest.fn(), reset: jest.fn() };
  const spy = jest.spyOn(Animated, 'loop').mockReturnValue(animation as unknown as ReturnType<typeof Animated.loop>);
  return { spy, animation };
}

describe('Skeleton', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    mockUseReducedMotion.mockReturnValue(false);
  });

  it('renders a sized block hidden from assistive tech', async () => {
    const { getByTestId } = await render(<Skeleton width={80} height={20} radius={4} testID="sk" />);
    const el = getByTestId('sk', { includeHiddenElements: true });
    expect(el).toBeTruthy();
    expect(el.props.accessible).toBe(false);
    expect(el.props.accessibilityElementsHidden).toBe(true);
    expect(el.props.importantForAccessibility).toBe('no-hide-descendants');
    expect(el.props.accessibilityLabel).toBeUndefined();
  });

  it('defaults width 100%, height 14', async () => {
    const { getByTestId } = await render(<Skeleton testID="sk" animated={false} />);
    const style = (getByTestId('sk', { includeHiddenElements: true }).props.style ?? {}) as Record<string, unknown>;
    expect(style.width).toBe('100%');
    expect(style.height).toBe(14);
  });

  it('does not animate when animated=false', async () => {
    const { spy } = mockLoop();
    await render(<Skeleton animated={false} />);
    expect(spy).not.toHaveBeenCalled();
  });

  it('does not animate when reduce-motion is on', async () => {
    mockUseReducedMotion.mockReturnValue(true);
    const { spy } = mockLoop();
    await render(<Skeleton animated />);
    expect(spy).not.toHaveBeenCalled();
  });

  it('starts shimmer when animated and stops it on unmount', async () => {
    const { spy, animation } = mockLoop();
    const { unmount } = await render(<Skeleton animated />);
    expect(spy).toHaveBeenCalled();
    expect(animation.start).toHaveBeenCalled();
    expect(animation.stop).not.toHaveBeenCalled();
    await unmount();
    expect(animation.stop).toHaveBeenCalled();
  });
});
