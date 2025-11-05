/**
 * 布局工具函数
 * 用于计算响应式样式值
 */

/**
 * 根据设备类型计算响应式间距
 * @param baseValue 基础值（手机端）
 * @param isTablet 是否为平板
 * @param multiplier 平板端倍数，默认 1.5
 */
export const getResponsiveSpacing = (
  baseValue: number,
  isTablet: boolean,
  multiplier: number = 1.5
): number => {
  return isTablet ? baseValue * multiplier : baseValue;
};

/**
 * 根据设备类型计算响应式字体大小
 * @param baseSize 基础字号（手机端）
 * @param isTablet 是否为平板
 * @param multiplier 平板端倍数，默认 1.25
 */
export const getResponsiveFontSize = (
  baseSize: number,
  isTablet: boolean,
  multiplier: number = 1.25
): number => {
  return isTablet ? baseSize * multiplier : baseSize;
};

/**
 * 根据屏幕宽度计算列数
 * @param screenWidth 屏幕宽度
 * @param minColumnWidth 每列最小宽度
 * @param maxColumns 最大列数，默认 4
 */
export const getColumnCount = (
  screenWidth: number,
  minColumnWidth: number,
  maxColumns: number = 4
): number => {
  const calculated = Math.floor(screenWidth / minColumnWidth);
  return Math.max(1, Math.min(calculated, maxColumns));
};

/**
 * 根据设备类型和屏幕宽度计算响应式值
 * @param phoneValue 手机端值
 * @param tabletValue 平板端值
 * @param isTablet 是否为平板
 */
export const getResponsiveValue = <T>(
  phoneValue: T,
  tabletValue: T,
  isTablet: boolean
): T => {
  return isTablet ? tabletValue : phoneValue;
};

/**
 * 计算网格布局的列宽和间距
 * @param containerWidth 容器宽度
 * @param columnCount 列数
 * @param gap 间距
 */
export const calculateGridLayout = (
  containerWidth: number,
  columnCount: number,
  gap: number
): {
  columnWidth: number;
  totalGapWidth: number;
} => {
  const totalGapWidth = gap * (columnCount - 1);
  const columnWidth = (containerWidth - totalGapWidth) / columnCount;
  
  return {
    columnWidth,
    totalGapWidth,
  };
};

/**
 * 根据屏幕方向返回不同的值
 * @param portraitValue 竖屏值
 * @param landscapeValue 横屏值
 * @param isLandscape 是否为横屏
 */
export const getOrientationValue = <T>(
  portraitValue: T,
  landscapeValue: T,
  isLandscape: boolean
): T => {
  return isLandscape ? landscapeValue : portraitValue;
};

