/**
 * 离线预览页面
 * 显示最终合成图片 + 图层预览列表（只读）
 * 样式参考 PreviewScreen
 */

import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  ScrollView,
  Dimensions,
} from 'react-native';
import GradientBackground from '../components/GradientBackground';
import { images } from '../assets/images';
import PlaybackService from '../services/PlaybackService';
import { resolvePresetUri } from '../utils/presetUriResolver';
import { useAppConfig } from '../context/AppConfigContext';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface OfflinePreviewScreenProps {
  navigation: any;
  route: any;
}

interface LayerData {
  layerId: string;
  layerName: string;
  layerType: string;
  uri: string;
  enabled: boolean;
  source?: string;
  hasTransparentBg?: boolean;
}

const OfflinePreviewScreen: React.FC<OfflinePreviewScreenProps> = ({
  navigation,
  route,
}) => {
  const { offlineMode, setOfflineMode } = useAppConfig();
  const { layers = [], background } = route.params || {};
  
  const [previewImageUri, setPreviewImageUri] = useState<string | null>(null);

  useEffect(() => {
    loadPreviewImage();
  }, []);

  const loadPreviewImage = async () => {
    try {
      // 从 PlaybackService 获取预览数据
      if (PlaybackService.hasActiveSession()) {
        const previewData = PlaybackService.getPreviewData();
        
        if (previewData && previewData.background) {
          // 解析背景图 URI
          const bgUri = resolvePresetUri(previewData.background.imageUri || 'camping-background');
          setPreviewImageUri(bgUri);
          console.log('🎬 [OFFLINE PREVIEW] Loaded preview image:', bgUri);
          return;
        }
      }

      // 备用：使用第一个图层或默认背景
      if (layers.length > 0 && layers[0].uri) {
        const uri = resolvePresetUri(layers[0].uri);
        setPreviewImageUri(uri);
      } else {
        // 默认使用露营背景图
        const defaultUri = resolvePresetUri('camping-background');
        setPreviewImageUri(defaultUri);
      }
    } catch (error) {
      console.error('❌ Failed to load offline preview:', error);
      // 使用默认图片
      const defaultUri = resolvePresetUri('camping-background');
      setPreviewImageUri(defaultUri);
    }
  };

  const handleGoBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('ChatScreen');
    }
  };

  const handleExitOffline = () => {
    console.log('🎬 [OFFLINE] Exiting offline mode');
    PlaybackService.clearSession();
    setOfflineMode(false);
    navigation.navigate('ChatScreen');
  };

  const handleReturnToEdit = () => {
    navigation.goBack();
  };

  const handleRestart = () => {
    console.log('🎬 [OFFLINE] Restarting session');
    PlaybackService.clearSession();
    setOfflineMode(false);
    navigation.navigate('ChatScreen');
  };

  // 解析图层 URI
  const resolvedLayers = useMemo(() => {
    return layers.map((layer: LayerData) => ({
      ...layer,
      resolvedUri: resolvePresetUri(layer.uri),
    }));
  }, [layers]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <GradientBackground />
      
      <SafeAreaView style={styles.safeArea}>
        {/* 导航栏 */}
        <View style={styles.navigationBar}>
          <TouchableOpacity onPress={handleGoBack}>
            <Image source={images.icons.back} style={styles.backIcon} />
          </TouchableOpacity>
          <Text style={styles.navTitle}>预览与微调</Text>
          <View style={styles.offlineBadge}>
            <Text style={styles.offlineBadgeText}>离线</Text>
          </View>
        </View>

        {/* 主内容区 */}
        <View style={styles.body}>
        {/* 预览图区域 */}
        <View style={styles.previewContainer}>
          {previewImageUri ? (
            <Image
              source={{ uri: previewImageUri }}
              style={styles.previewImage}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.placeholderContainer}>
              <Text style={styles.placeholderText}>加载中...</Text>
            </View>
          )}
        </View>

        {/* 图层列表区域 */}
        <View style={styles.layersSection}>
          <View style={styles.layersSectionHeader}>
            <Text style={styles.sectionTitle}>图层预览</Text>
            <Text style={styles.sectionSubtitle}>共 {resolvedLayers.length} 个图层</Text>
          </View>
          
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.layersScrollContent}
          >
            {resolvedLayers.map((layer: any, index: number) => (
              <View key={layer.layerId || `layer-${index}`} style={styles.layerCard}>
                <View style={styles.layerThumbnailContainer}>
                  <Image
                    source={{ uri: layer.resolvedUri }}
                    style={styles.layerThumbnail}
                    resizeMode="cover"
                  />
                  {layer.hasTransparentBg && (
                    <View style={styles.transparentBadge}>
                      <Text style={styles.transparentBadgeText}>PNG</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.layerName} numberOfLines={1}>
                  {layer.layerName}
                </Text>
                <View style={styles.layerTypeBadge}>
                  <Text style={styles.layerTypeText}>{layer.layerType}</Text>
                </View>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* 操作按钮区域 */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleReturnToEdit}
          >
            <Text style={styles.secondaryButtonText}>返回编辑</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleRestart}
          >
            <Text style={styles.primaryButtonText}>重新开始</Text>
          </TouchableOpacity>
        </View>
      </View>
      </SafeAreaView>
    </View>
  );
};

// 样式（参考 PreviewScreen）
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  navigationBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 10,
  },
  backIcon: {
    width: 24,
    height: 24,
    tintColor: '#000',
  },
  navTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#141414',
  },
  offlineBadge: {
    backgroundColor: '#7667FA',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  offlineBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  body: {
    flex: 1,
    justifyContent: 'space-between',
  },
  previewContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewImage: {
    width: Math.min(SCREEN_WIDTH - 32, 400),
    height: Math.min((SCREEN_WIDTH - 32) * 1.33, 533), // 3:4 比例
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
  },
  placeholderContainer: {
    width: Math.min(SCREEN_WIDTH - 32, 400),
    height: Math.min((SCREEN_WIDTH - 32) * 1.33, 533),
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  layersSection: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 5,
    maxHeight: 220,
  },
  layersSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  sectionSubtitle: {
    fontSize: 13,
    color: '#6B7280',
  },
  layersScrollContent: {
    paddingRight: 16,
  },
  layerCard: {
    width: 100,
    marginRight: 12,
  },
  layerThumbnailContainer: {
    position: 'relative',
    width: 100,
    height: 100,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
    marginBottom: 8,
  },
  layerThumbnail: {
    width: '100%',
    height: '100%',
  },
  transparentBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  transparentBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  layerName: {
    fontSize: 13,
    fontWeight: '500',
    color: '#1F2937',
    marginBottom: 4,
  },
  layerTypeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EEF2FF',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  layerTypeText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#6366F1',
  },
  buttonContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 12,
    paddingTop: 12,
    gap: 12,
    backgroundColor: '#FFFFFF',
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
  },
  primaryButton: {
    flex: 1,
    backgroundColor: '#7667FA',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7667FA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});

export default OfflinePreviewScreen;
