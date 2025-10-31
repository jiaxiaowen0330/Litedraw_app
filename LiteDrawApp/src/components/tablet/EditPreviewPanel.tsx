import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';

interface EditPreviewPanelProps {
  currentState: Record<string, any>;
  onReset?: () => void;
}

/**
 * 编辑页右侧预览面板（简化版 - P0）
 * 
 * 显示当前编辑状态的参数预览
 * P1 阶段将增强为可视化画布预览
 */
const EditPreviewPanel: React.FC<EditPreviewPanelProps> = ({
  currentState,
  onReset,
}) => {
  // 格式化状态值用于显示
  const formatValue = (value: any): string => {
    if (value === null || value === undefined) {
      return '-';
    }
    if (Array.isArray(value)) {
      if (value.length === 0) {
        return '未选择';
      }
      return value.join(', ');
    }
    if (typeof value === 'object') {
      return JSON.stringify(value, null, 2);
    }
    return String(value);
  };

  // 过滤出有值的参数
  const activeParams = Object.entries(currentState).filter(
    ([key, value]) => {
      // 过滤掉空值和默认值
      if (value === null || value === undefined) return false;
      if (Array.isArray(value) && value.length === 0) return false;
      return true;
    }
  );

  return (
    <View style={styles.container}>
      {/* 头部 */}
      <View style={styles.header}>
        <Text style={styles.title}>当前参数</Text>
        {onReset && (
          <TouchableOpacity onPress={onReset} style={styles.resetButton}>
            <Text style={styles.resetButtonText}>重置</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* 参数列表 */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {activeParams.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>暂无参数</Text>
            <Text style={styles.emptyHint}>调整左侧选项后会在此显示</Text>
          </View>
        ) : (
          activeParams.map(([key, value]) => (
            <View key={key} style={styles.paramItem}>
              <Text style={styles.paramKey}>{formatParamKey(key)}</Text>
              <Text style={styles.paramValue}>{formatValue(value)}</Text>
            </View>
          ))
        )}
      </ScrollView>

      {/* 底部提示 */}
      <View style={styles.footer}>
        <Text style={styles.footerHint}>
          💡 调整完成后点击底部按钮生成预览
        </Text>
      </View>
    </View>
  );
};

/**
 * 格式化参数键名为可读文本
 */
const formatParamKey = (key: string): string => {
  // 移除前缀（如 'color-', 'style-'）
  const cleaned = key.replace(/^[a-z]+-/i, '');
  
  // 将下划线和短横线替换为空格
  const spaced = cleaned.replace(/[-_]/g, ' ');
  
  // 首字母大写
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    borderRadius: 16,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EFEFEF',
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1A1A1F',
  },
  resetButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
  },
  resetButtonText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  paramItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  paramKey: {
    fontSize: 13,
    color: '#8B8B98',
    marginBottom: 6,
    fontWeight: '500',
  },
  paramValue: {
    fontSize: 15,
    color: '#1A1A1F',
    lineHeight: 22,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#B0B0B0',
    marginBottom: 8,
  },
  emptyHint: {
    fontSize: 13,
    color: '#D0D0D0',
    textAlign: 'center',
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#EFEFEF',
    backgroundColor: '#FFFFFF',
  },
  footerHint: {
    fontSize: 13,
    color: '#8B8B98',
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default EditPreviewPanel;

