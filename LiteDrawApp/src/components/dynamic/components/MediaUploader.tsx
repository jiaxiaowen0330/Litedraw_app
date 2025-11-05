import React, { useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { images } from '../../../assets/images';
import {
  MediaUploaderConfig,
  MediaUploaderSlotState,
} from '../../../types/editLayout';
import { pickImageFromLibrary } from '../../../utils/imagePicker';

interface MediaUploaderProps {
  config: MediaUploaderConfig;
  value: MediaUploaderSlotState[];
  onChange: (value: MediaUploaderSlotState[]) => void;
  onSlotClick?: (slotId: string) => void;  // 🔥 点击插槽回调
  onGenerateAll?: () => void;  // 🔥 一键生成所有素材回调
  generatingMaterialIds?: Set<string>;  // 🔥 正在生成的素材ID集合
}

const DEFAULT_TOGGLE_LABEL = '用户上传';
const DEFAULT_PLACEHOLDER_LABEL = '待上传';
const DEFAULT_ADD_LABEL = '新增素材';

const MediaUploader: React.FC<MediaUploaderProps> = ({
  config,
  value = [],
  onChange,
  onSlotClick,
  onGenerateAll,
  generatingMaterialIds,
}) => {
  const slots = useMemo(() => {
    const valueMap = new Map<string, MediaUploaderSlotState>();
    value.forEach(item => valueMap.set(item.id, item));

    const ordered: MediaUploaderSlotState[] = [];
    (config.slots ?? []).forEach(slotConfig => {
      const existing = valueMap.get(slotConfig.id);
      if (existing) {
        ordered.push({
          ...existing,
          label: existing.label || slotConfig.label,
        });
        valueMap.delete(slotConfig.id);
      } else {
        // 处理 defaultUri：如果是 require() 返回的 number，转换为 uri
        let uriValue = slotConfig.defaultUri ?? null;
        if (typeof uriValue === 'number') {
          try {
            const resolvedSource = Image.resolveAssetSource(uriValue);
            uriValue = resolvedSource?.uri || null;
          } catch (error) {
            console.warn('Failed to resolve image source:', error);
            uriValue = null;
          }
        }
        
        ordered.push({
          id: slotConfig.id,
          label: slotConfig.label,
          enabled: slotConfig.defaultEnabled ?? true,
          uri: uriValue,
          custom: false,
          metadata: slotConfig.metadata,
        });
      }
    });

    valueMap.forEach(item => {
      ordered.push(item);
    });

    return ordered;
  }, [config.slots, value]);

  useEffect(() => {
    if (!value || value.length === 0) {
      if (slots.length > 0) {
        onChange(slots);
      }
      return;
    }

    if (slots.length !== value.length) {
      onChange(slots);
      return;
    }

    const hasDifference = slots.some((slot, index) => {
      const original = value[index];
      if (!original) {
        return true;
      }

      return (
        original.id !== slot.id ||
        original.label !== slot.label ||
        original.enabled !== slot.enabled ||
        (original.uri ?? null) !== (slot.uri ?? null) ||
        !!original.custom !== !!slot.custom ||
        JSON.stringify(original.metadata ?? {}) !==
          JSON.stringify(slot.metadata ?? {})
      );
    });

    if (hasDifference) {
      onChange(slots);
    }
  }, [slots, value, onChange]);

  const toggleLabel = config.uploadToggleLabel ?? DEFAULT_TOGGLE_LABEL;
  const placeholderLabel = config.placeholderLabel ?? DEFAULT_PLACEHOLDER_LABEL;
  const addLabel = config.addButtonLabel ?? DEFAULT_ADD_LABEL;

  const getSlotConfig = (slotId: string) =>
    config.slots?.find(item => item.id === slotId);

  const handleToggle = (slotId: string) => {
    const updated = slots.map(slot =>
      slot.id === slotId ? { ...slot, enabled: !slot.enabled } : slot,
    );
    onChange(updated);
  };

  const handleUpload = async (slotId: string) => {
    const image = await pickImageFromLibrary({
      includeBase64: false,
      quality: 0.9,
    });

    if (!image) {
      return;
    }

    const updated = slots.map(slot =>
      slot.id === slotId
        ? {
            ...slot,
            enabled: true,
            uri: image.uri,
            custom: true,
            metadata: {
              fileName: image.fileName,
              width: image.width,
              height: image.height,
              mimeType: image.type,
              source: 'device',
              timestamp: Date.now(),
            },
          }
        : slot,
    );

    onChange(updated);
  };

  const handleOpenSettings = (slotId: string) => {
    // 🔥 如果有点击回调，打开详情弹窗
    if (onSlotClick) {
      onSlotClick(slotId);
      return;
    }
    
    // 否则显示原有的提示
    const slot = slots.find(item => item.id === slotId);
    const label = slot?.label ?? '素材';
    Alert.alert('功能开发中', `"${label}"的详细设置正在设计中。`);
  };

  const handleDelete = (slotId: string) => {
    const slot = slots.find(item => item.id === slotId);
    if (!slot) {
      return;
    }

    const slotConfig = getSlotConfig(slotId);
    const canDelete = slot.custom || slotConfig?.removable;
    if (!canDelete) {
      Alert.alert('提示', '该素材为必要元素，暂不支持删除。');
      return;
    }

    onChange(slots.filter(item => item.id !== slotId));
  };

  const handleAddSlot = () => {
    const uniqueId = `custom-${Date.now()}`;
    const index = slots.length + 1;
    const newSlot: MediaUploaderSlotState = {
      id: uniqueId,
      label: `${addLabel} ${index}`,
      enabled: true,
      uri: null,
      custom: true,
    };
    onChange([...slots, newSlot]);
  };

  return (
    <View>
      <View style={styles.header}>
        {config.title ? <Text style={styles.title}>{config.title}</Text> : null}
        
        <View style={styles.headerActions}>
          {/* 🔥 一键生成所有素材按钮 */}
          {onGenerateAll && (
            <TouchableOpacity
              style={styles.generateAllButton}
              onPress={onGenerateAll}
              activeOpacity={0.85}
            >
              <Text style={styles.generateAllButtonText}>✨ 一键生成</Text>
            </TouchableOpacity>
          )}
          
          {/* 添加素材按钮 */}
          {config.allowMultiple && (
            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAddSlot}
              activeOpacity={0.85}
            >
              <Image source={images.icons.add} style={styles.addIcon} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {config.description ? (
        <Text style={styles.description}>{config.description}</Text>
      ) : null}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.carouselContent}
      >
        {slots.map(slot => {
          const slotConfig = getSlotConfig(slot.id);
          const canDelete = slot.custom || slotConfig?.removable;
          return (
            <View key={slot.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Switch
                  value={slot.enabled}
                  onValueChange={() => handleToggle(slot.id)}
                  thumbColor={slot.enabled ? '#5746D6' : '#FFFFFF'}
                  trackColor={{ true: '#DDD4FF', false: '#D9D9D9' }}
                />
                <Text style={styles.toggleLabel}>{toggleLabel}</Text>
              </View>

              <TouchableOpacity
                style={styles.thumbnail}
                onPress={() => handleUpload(slot.id)}
                activeOpacity={0.85}
              >
                {slot.uri ? (
                  <Image 
                    source={{ uri: slot.uri }} 
                    style={styles.thumbnailImage}
                    resizeMode="cover"
                  />
                ) : slotConfig?.defaultUri ? (
                  <Image
                    source={typeof slotConfig.defaultUri === 'number' ? slotConfig.defaultUri : { uri: slotConfig.defaultUri }}
                    style={styles.thumbnailImage}
                    resizeMode="cover"
                  />
                ) : slotConfig?.placeholderImage ? (
                  <Image
                    source={slotConfig.placeholderImage}
                    style={styles.thumbnailImage}
                    resizeMode="cover"
                  />
                ) : (
                  <View style={styles.placeholder}>
                    <Image source={images.icons.upload} style={styles.placeholderIcon} />
                    <Text style={styles.placeholderLabel}>{slot.label}</Text>
                    <Text style={styles.placeholderHint}>{placeholderLabel}</Text>
                  </View>
                )}
                
                {/* 🔥 生成中的 Loading 遮罩 */}
                {generatingMaterialIds?.has(slot.id) && (
                  <View style={styles.loadingOverlay}>
                    <ActivityIndicator size="large" color="#7667FA" />
                    <Text style={styles.loadingText}>生成中...</Text>
                  </View>
                )}
              </TouchableOpacity>

              <Text style={styles.slotLabel}>{slot.label}</Text>

              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleOpenSettings(slot.id)}
                  activeOpacity={0.85}
                >
                  <Image source={images.icons.parameter} style={styles.actionIcon} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.actionButton,
                    !canDelete && styles.actionButtonDisabled,
                  ]}
                  onPress={() => handleDelete(slot.id)}
                  activeOpacity={canDelete ? 0.85 : 1}
                  disabled={!canDelete}
                >
                  <Image
                    source={images.icons.delete}
                    style={[
                      styles.actionIcon,
                      !canDelete && styles.actionIconDisabled,
                    ]}
                  />
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default MediaUploader;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: '500',
    color: '#2F2F2F',
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  } as any,
  generateAllButton: {
    backgroundColor: '#7667FA',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    shadowColor: '#7667FA',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  generateAllButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  addButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D9D5FF',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F2FF',
  },
  addIcon: {
    width: 14,
    height: 14,
    tintColor: '#5746D6',
    resizeMode: 'contain',
  },
  description: {
    fontSize: 12,
    color: '#6B6B6B',
    marginBottom: 12,
  },
  carouselContent: {
    paddingRight: 8,
  },
  card: {
    width: 148,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E4E4F5',
    backgroundColor: '#FFFFFF',
    padding: 12,
    marginRight: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  toggleLabel: {
    marginLeft: 8,
    fontSize: 12,
    color: '#4C3BD4',
    fontWeight: '500',
  },
  thumbnail: {
    borderRadius: 12,
    backgroundColor: '#F6F4FF',
    height: 104,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  } as any,
  placeholderIcon: {
    width: 24,
    height: 24,
    tintColor: '#5746D6',
  },
  placeholderLabel: {
    fontSize: 14,
    color: '#312F56',
    fontWeight: '500',
  },
  placeholderHint: {
    fontSize: 11,
    color: '#8F8EB2',
  },
  slotLabel: {
    fontSize: 13,
    color: '#3F3F3F',
    fontWeight: '500',
    marginBottom: 12,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#D7D3FF',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F9F7FF',
    marginHorizontal: 3,
  },
  actionButtonDisabled: {
    borderColor: '#E7E7E7',
    backgroundColor: '#F7F7F7',
  },
  actionIcon: {
    width: 16,
    height: 16,
    tintColor: '#5746D6',
    resizeMode: 'contain',
  },
  actionIconDisabled: {
    tintColor: '#C4C4C4',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(246, 244, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    gap: 8,
  } as any,
  loadingText: {
    fontSize: 12,
    color: '#7667FA',
    fontWeight: '600',
    marginTop: 8,
  },
});
