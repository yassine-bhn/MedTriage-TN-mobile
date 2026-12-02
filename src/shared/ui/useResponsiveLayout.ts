import { useWindowDimensions } from 'react-native';

export type WindowSizeClass = 'compact' | 'medium' | 'expanded';

export interface ResponsiveLayout {
  width: number;
  height: number;
  sizeClass: WindowSizeClass;
  isTablet: boolean;
  useRail: boolean;
  useSplitView: boolean;
}

export function useResponsiveLayout(): ResponsiveLayout {
  const { width, height } = useWindowDimensions();
  const sizeClass: WindowSizeClass =
    width >= 840 ? 'expanded' : width >= 600 ? 'medium' : 'compact';

  return {
    width,
    height,
    sizeClass,
    isTablet: sizeClass !== 'compact',
    useRail: sizeClass !== 'compact',
    useSplitView: sizeClass === 'expanded' || (sizeClass === 'medium' && width > height),
  };
}
