import React, { ReactNode } from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';

interface TabletSplitViewProps {
  leftPanel: ReactNode;
  rightPanel: ReactNode;
  leftWidth?: number | string; // 支持百分比（0-1）或固定值（px）
  gap?: number;
  style?: ViewStyle;
}

/**
 * 平板左右分栏容器组件
 * 
 * 用于在平板横屏模式下创建左右分栏布局
 * 
 * @param leftPanel 左侧面板内容
 * @param rightPanel 右侧面板内容
 * @param leftWidth 左侧宽度，可以是百分比（0-1）或固定值（px），默认 0.5
 * @param gap 左右间距，默认 16
 */
const TabletSplitView: React.FC<TabletSplitViewProps> = ({
  leftPanel,
  rightPanel,
  leftWidth = 0.5,
  gap = 16,
  style,
}) => {
  // 计算左右宽度
  const getLeftWidth = (): ViewStyle['width'] => {
    if (typeof leftWidth === 'number' && leftWidth <= 1) {
      // 百分比模式
      return `${leftWidth * 100}%`;
    }
    // 固定值模式
    return leftWidth;
  };

  const getRightWidth = (): ViewStyle['flex'] | ViewStyle['width'] => {
    if (typeof leftWidth === 'number' && leftWidth <= 1) {
      // 百分比模式，右侧占剩余空间
      return 1;
    }
    // 固定值模式，右侧占剩余空间
    return 1;
  };

  return (
    <View style={[styles.container, style]}>
      <View style={[styles.leftPanel, { width: getLeftWidth() }]}>
        {leftPanel}
      </View>
      <View style={{ width: gap }} />
      <View style={[styles.rightPanel, { flex: getRightWidth() }]}>
        {rightPanel}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  leftPanel: {
    overflow: 'hidden',
  },
  rightPanel: {
    overflow: 'hidden',
  },
});

export default TabletSplitView;

