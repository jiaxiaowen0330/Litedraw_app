import { useState, useEffect } from 'react';
import { Dimensions, ScaledSize } from 'react-native';

export interface ResponsiveLayoutInfo {
  isTablet: boolean;
  isLandscape: boolean;
  screenWidth: number;
  screenHeight: number;
  isPhone: boolean;
  useTabletLayout: boolean; // isTablet && isLandscape
}

// 平板阈值：宽度 >= 768px
const TABLET_WIDTH_THRESHOLD = 768;

const getLayoutInfo = (window: ScaledSize): ResponsiveLayoutInfo => {
  const { width, height } = window;
  const isLandscape = width > height;
  const isTablet = width >= TABLET_WIDTH_THRESHOLD || height >= TABLET_WIDTH_THRESHOLD;
  const isPhone = !isTablet;
  const useTabletLayout = isTablet && isLandscape;

  return {
    isTablet,
    isLandscape,
    screenWidth: width,
    screenHeight: height,
    isPhone,
    useTabletLayout,
  };
};

/**
 * 响应式布局检测 Hook
 * 
 * 检测设备类型和屏幕方向，返回布局相关信息
 * - 平板判断：宽度或高度 >= 768px
 * - 横屏判断：宽度 > 高度
 * - useTabletLayout: 平板且横屏时为 true（推荐的平板优化布局判断条件）
 * 
 * @returns ResponsiveLayoutInfo
 */
export const useResponsiveLayout = (): ResponsiveLayoutInfo => {
  const [layoutInfo, setLayoutInfo] = useState<ResponsiveLayoutInfo>(() =>
    getLayoutInfo(Dimensions.get('window'))
  );

  useEffect(() => {
    const handleChange = ({ window }: { window: ScaledSize }) => {
      setLayoutInfo(getLayoutInfo(window));
    };

    const subscription = Dimensions.addEventListener('change', handleChange);

    return () => {
      subscription?.remove();
    };
  }, []);

  return layoutInfo;
};

