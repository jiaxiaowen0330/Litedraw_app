import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface TabletSideToolbarProps {
  onToggleLayers: () => void;
  onTogglePrompts: () => void;
  onToggleBackground: () => void;
  onExport: () => void;
  position?: 'left' | 'right';
}

/**
 * 平板侧边工具栏（P0 基础版）
 * 
 * 固定在左侧或右侧的垂直工具栏，包含常用操作
 */
const TabletSideToolbar: React.FC<TabletSideToolbarProps> = ({
  onToggleLayers,
  onTogglePrompts,
  onToggleBackground,
  onExport,
  position = 'left',
}) => {
  const toolbarStyle = position === 'left' 
    ? [styles.toolbar, styles.toolbarLeft] 
    : [styles.toolbar, styles.toolbarRight];

  return (
    <View style={toolbarStyle}>
      <TouchableOpacity 
        onPress={onToggleLayers} 
        style={styles.toolButton}
        activeOpacity={0.7}
      >
        <View style={styles.toolIcon}>
          <Text style={styles.toolIconText}>📚</Text>
        </View>
        <Text style={styles.toolLabel}>图层</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        onPress={onToggleBackground} 
        style={styles.toolButton}
        activeOpacity={0.7}
      >
        <View style={styles.toolIcon}>
          <Text style={styles.toolIconText}>🖼️</Text>
        </View>
        <Text style={styles.toolLabel}>背景</Text>
      </TouchableOpacity>

      <TouchableOpacity 
        onPress={onTogglePrompts} 
        style={styles.toolButton}
        activeOpacity={0.7}
      >
        <View style={styles.toolIcon}>
          <Text style={styles.toolIconText}>💬</Text>
        </View>
        <Text style={styles.toolLabel}>提示词</Text>
      </TouchableOpacity>

      <View style={styles.separator} />

      <TouchableOpacity 
        onPress={onExport} 
        style={styles.toolButton}
        activeOpacity={0.7}
      >
        <View style={styles.toolIcon}>
          <Text style={styles.toolIconText}>💾</Text>
        </View>
        <Text style={styles.toolLabel}>导出</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  toolbar: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  toolbarLeft: {
    marginLeft: 16,
  },
  toolbarRight: {
    marginRight: 16,
  },
  toolButton: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  toolIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#F5F5FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  toolIconText: {
    fontSize: 24,
  },
  toolLabel: {
    fontSize: 12,
    color: '#3C3C43',
    fontWeight: '500',
    textAlign: 'center',
  },
  separator: {
    height: 1,
    backgroundColor: '#E5E5EA',
    marginVertical: 12,
    marginHorizontal: 8,
  },
});

export default TabletSideToolbar;

