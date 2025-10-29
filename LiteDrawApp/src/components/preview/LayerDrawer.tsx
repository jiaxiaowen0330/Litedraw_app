import React, { useCallback } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { PreviewLayer } from '../../types/preview';

interface LayerDrawerProps {
  visible: boolean;
  layers: PreviewLayer[];
  onClose: () => void;
  onSelect: (layerId: string) => void;
  onToggleVisibility: (layerId: string) => void;
  onToggleLock: (layerId: string) => void;
  onDelete: (layerId: string) => void;
  onReplace: (layer: PreviewLayer) => void;
}

const LayerDrawer: React.FC<LayerDrawerProps> = ({
  visible,
  layers,
  onClose,
  onSelect,
  onToggleVisibility,
  onToggleLock,
  onDelete,
  onReplace,
}) => {
  const renderLayerItem = useCallback(
    ({ item }: { item: PreviewLayer }) => {
      // 获取图层来源信息
      const generatedBy = item.metadata?.generatedBy;
      const generationMethod = item.metadata?.generationMethod;
      const layerType = item.metadata?.layerType;
      
      // 构建来源标签文本
      let sourceLabel = '';
      if (generatedBy === 'ai') {
        if (generationMethod === 'layered') {
          const typeLabel = layerType === 'background' ? '背景' : 
                           layerType === 'subject' ? '主体' : 
                           layerType === 'decoration' ? '装饰' : '';
          sourceLabel = `AI 分层 ${typeLabel}`.trim();
        } else {
          sourceLabel = 'AI 生成';
        }
      }

      return (
        <View style={styles.layerItem}>
          <TouchableOpacity onPress={() => onSelect(item.id)} style={styles.layerMeta}>
            <View style={[styles.layerBadge, item.hidden && styles.layerBadgeHidden]}>
              <Text style={styles.layerBadgeText}>{item.type === 'image' ? '图' : '文'}</Text>
            </View>
            <View style={styles.layerInfo}>
              <Text style={styles.layerName}>{item.name}</Text>
              {sourceLabel ? (
                <Text style={styles.layerSourceLabel}>✨ {sourceLabel}</Text>
              ) : null}
              {item.binding?.label ? (
                <Text style={styles.layerBindingLabel}>{item.binding.label}</Text>
              ) : null}
            </View>
          </TouchableOpacity>
          <View style={styles.layerActions}>
            <TouchableOpacity onPress={() => onToggleVisibility(item.id)} style={styles.actionButton}>
              <Text style={styles.actionText}>{item.hidden ? '显示' : '隐藏'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => onToggleLock(item.id)} style={styles.actionButton}>
              <Text style={styles.actionText}>{item.locked ? '解锁' : '锁定'}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => onReplace(item)} style={styles.actionButton}>
              <Text style={styles.actionText}>替换</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => onDelete(item.id)} style={styles.deleteButton}>
              <Text style={styles.deleteText}>删除</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    },
    [onDelete, onReplace, onSelect, onToggleLock, onToggleVisibility],
  );
  const renderSeparator = useCallback(() => <View style={styles.separator} />, []);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop} />
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>图层管理</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeText}>关闭</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={layers}
          keyExtractor={item => item.id}
          renderItem={renderLayerItem}
          ItemSeparatorComponent={renderSeparator}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    paddingBottom: 32,
    paddingHorizontal: 20,
    maxHeight: '70%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#111',
  },
  closeText: {
    fontSize: 15,
    color: '#6A62D2',
  },
  layerItem: {
    paddingVertical: 12,
  },
  layerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  layerBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F0EFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  layerBadgeHidden: {
    backgroundColor: '#E5E5EA',
  },
  layerBadgeText: {
    fontSize: 12,
    color: '#5A45DD',
  },
  layerInfo: {
    flex: 1,
  },
  layerName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1F',
  },
  layerSourceLabel: {
    fontSize: 11,
    color: '#8B7FFF',
    marginTop: 2,
    fontWeight: '500',
  },
  layerBindingLabel: {
    fontSize: 12,
    color: '#8B8B98',
    marginTop: 2,
  },
  layerActions: {
    flexDirection: 'row',
    marginTop: 12,
    gap: 12,
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#F5F5FA',
  },
  actionText: {
    color: '#3C3C43',
    fontSize: 13,
  },
  deleteButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#FFEAEA',
  },
  deleteText: {
    color: '#DB3A3A',
    fontSize: 13,
  },
  separator: {
    height: 1,
    backgroundColor: '#F0F0F3',
  },
});

export default LayerDrawer;
