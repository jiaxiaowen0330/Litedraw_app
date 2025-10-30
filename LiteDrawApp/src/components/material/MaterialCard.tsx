/**
 * MaterialCard 组件
 * 
 * 展示单个素材的卡片，包含预览、状态、操作按钮
 */

import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { MaterialData } from '../../types/material';

interface MaterialCardProps {
  material: MaterialData;
  onUpload: () => void;
  onGenerate: () => void;
  onRemoveBackground: () => void;
  onToggleEnabled: () => void;
  isGenerating: boolean;
}

/**
 * MaterialCard 组件
 */
const MaterialCard: React.FC<MaterialCardProps> = ({
  material,
  onUpload,
  onGenerate,
  onRemoveBackground,
  onToggleEnabled,
  isGenerating,
}) => {
  
  // 获取状态文本
  const getStatusText = () => {
    if (isGenerating) return '生成中...';
    if (material.generationStatus === 'failed') return '生成失败';
    if (material.source === 'placeholder') return '待处理';
    if (material.source === 'uploaded') return '已上传';
    if (material.source === 'generated') return '已生成';
    return '未知';
  };
  
  // 获取状态颜色
  const getStatusColor = () => {
    if (isGenerating) return '#F59E0B';
    if (material.generationStatus === 'failed') return '#EF4444';
    if (material.source === 'placeholder') return '#9CA3AF';
    return '#10B981';
  };
  
  // 获取图层类型图标
  const getLayerTypeIcon = () => {
    switch (material.layerType) {
      case 'background':
        return '🖼️';
      case 'subject':
        return '🎭';
      case 'decoration':
        return '✨';
      default:
        return '📦';
    }
  };
  
  // 获取图层类型文本
  const getLayerTypeText = () => {
    switch (material.layerType) {
      case 'background':
        return '背景层';
      case 'subject':
        return '主体层';
      case 'decoration':
        return '装饰层';
      default:
        return '未知';
    }
  };
  
  return (
    <View style={styles.card}>
      {/* 卡片头部 */}
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View style={styles.titleLeft}>
            <Text style={styles.layerIcon}>{getLayerTypeIcon()}</Text>
            <Text style={styles.layerName}>{material.layerName}</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: getStatusColor() }]}>
            <Text style={styles.badgeText}>{getStatusText()}</Text>
          </View>
        </View>
        <Text style={styles.layerType}>{getLayerTypeText()}</Text>
      </View>
      
      {/* 预览区域 */}
      <View style={styles.preview}>
        {material.uri ? (
          <Image 
            source={{ uri: material.uri }} 
            style={styles.previewImage}
            resizeMode="contain"
          />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderIcon}>🖼️</Text>
            <Text style={styles.placeholderText}>暂无素材</Text>
          </View>
        )}
        
        {/* 加载遮罩 */}
        {isGenerating && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#7667FA" />
            <Text style={styles.loadingText}>正在生成...</Text>
          </View>
        )}
        
        {/* 已抠图标识 */}
        {material.hasTransparentBg && (
          <View style={styles.transparentBadge}>
            <Text style={styles.transparentBadgeText}>✓ 已抠图</Text>
          </View>
        )}
      </View>
      
      {/* 提示词 */}
      {material.prompt && (
        <View style={styles.promptSection}>
          <Text style={styles.promptLabel}>AI 提示词:</Text>
          <Text style={styles.promptText} numberOfLines={2}>
            {material.prompt}
          </Text>
        </View>
      )}
      
      {/* 错误信息 */}
      {material.generationError && (
        <View style={styles.errorSection}>
          <Text style={styles.errorText}>⚠️ {material.generationError}</Text>
        </View>
      )}
      
      {/* 操作按钮 */}
      <View style={styles.actions}>
        {/* 上传按钮 */}
        <TouchableOpacity 
          style={[styles.actionButton, styles.uploadButton]}
          onPress={onUpload}
          disabled={isGenerating}
        >
          <Text style={styles.actionButtonText}>📤 上传</Text>
        </TouchableOpacity>
        
        {/* AI生成按钮 */}
        <TouchableOpacity 
          style={[
            styles.actionButton, 
            styles.primaryButton,
            (!material.prompt || isGenerating) && styles.actionButtonDisabled
          ]}
          onPress={onGenerate}
          disabled={isGenerating || !material.prompt}
        >
          <Text style={[
            styles.actionButtonText, 
            styles.primaryButtonText,
            (!material.prompt || isGenerating) && styles.actionButtonDisabledText
          ]}>
            ✨ AI生成
          </Text>
        </TouchableOpacity>
        
        {/* 抠图按钮 */}
        {material.uri && material.layerType !== 'background' && (
          <TouchableOpacity 
            style={[
              styles.actionButton,
              styles.removeBackgroundButton,
              (isGenerating || material.hasTransparentBg) && styles.actionButtonDisabled
            ]}
            onPress={onRemoveBackground}
            disabled={isGenerating || material.hasTransparentBg}
          >
            <Text style={[
              styles.actionButtonText,
              (isGenerating || material.hasTransparentBg) && styles.actionButtonDisabledText
            ]}>
              {material.hasTransparentBg ? '✅ 已抠图' : '🎨 抠图'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      
      {/* 启用/禁用开关 */}
      <TouchableOpacity 
        style={styles.toggleRow}
        onPress={onToggleEnabled}
        activeOpacity={0.7}
      >
        <Text style={styles.toggleLabel}>启用此素材</Text>
        <View style={[
          styles.toggle, 
          material.enabled && styles.toggleActive
        ]}>
          <View style={[
            styles.toggleThumb,
            material.enabled && styles.toggleThumbActive
          ]} />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  titleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  layerIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  layerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F1F1F',
    flex: 1,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  layerType: {
    fontSize: 13,
    color: '#6B7280',
    marginLeft: 28,
  },
  preview: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
    marginBottom: 12,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderIcon: {
    fontSize: 48,
    marginBottom: 8,
    opacity: 0.3,
  },
  placeholderText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#7667FA',
    fontWeight: '500',
  },
  transparentBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(16, 185, 129, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  transparentBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  promptSection: {
    backgroundColor: '#F9FAFB',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  promptLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#7667FA',
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  promptText: {
    fontSize: 12,
    color: '#4B5563',
    lineHeight: 18,
  },
  errorSection: {
    backgroundColor: '#FEE2E2',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  errorText: {
    fontSize: 12,
    color: '#991B1B',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadButton: {
    backgroundColor: '#F3F4F6',
  },
  primaryButton: {
    backgroundColor: '#7667FA',
  },
  removeBackgroundButton: {
    backgroundColor: '#F3F4F6',
  },
  actionButtonDisabled: {
    backgroundColor: '#F9FAFB',
    opacity: 0.6,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
  },
  primaryButtonText: {
    color: '#FFFFFF',
  },
  actionButtonDisabledText: {
    color: '#9CA3AF',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  toggleLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#D1D5DB',
    padding: 2,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: '#7667FA',
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleThumbActive: {
    transform: [{ translateX: 20 }],
  },
});

export default MaterialCard;

