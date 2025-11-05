import React, { useCallback, useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Image,
  Alert,
} from 'react-native';
import GradientBackground from '../components/GradientBackground';
import { images } from '../assets/images';
import PreviewCanvas from '../components/preview/PreviewCanvas';
import LayerDrawer from '../components/preview/LayerDrawer';
import BottomToolbar from '../components/preview/BottomToolbar';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import TabletSideToolbar from '../components/preview/TabletSideToolbar';
import { useAppConfig } from '../context/AppConfigContext';

// 🔥 硬编码图层数据（从预设案例中获取）
const HARDCODED_LAYERS = [
  {
    id: 'tent-layer',
    type: 'image' as const,
    name: '黄色帐篷',
    uri: Image.resolveAssetSource(images.presets.campingTent).uri,
    visible: true,
    locked: false,
    opacity: 1,
    zIndex: 1,
    transform: { x: 0, y: 80, scale: 1.8 },
    metadata: {
      source: 'preset',
      hasTransparentBg: true,
    },
  },
  {
    id: 'hiker-layer',
    type: 'image' as const,
    name: '背包客背影',
    uri: Image.resolveAssetSource(images.presets.hikerBackpack).uri,
    visible: true,
    locked: false,
    opacity: 1,
    zIndex: 2,
    transform: { x: 20, y:80, scale: 1 },
    metadata: {
      source: 'preset',
      hasTransparentBg: true,
    },
  },
  {
    id: 'text-overlay',
    type: 'image' as const,
    name: '标题文字',
    uri: Image.resolveAssetSource(images.presets.campingText).uri,
    visible: true,
    locked: false,
    opacity: 1,
    zIndex: 3,
    transform: { x: -40, y: -150, scale: 1 },
    metadata: {
      source: 'preset',
      hasTransparentBg: true,
    },
  },
];

const HARDCODED_BACKGROUND = {
  mode: 'image' as const,
  imageUri: Image.resolveAssetSource(images.presets.campingBackground).uri,
  opacity: 1,
  color: '#FFFFFF',
  blurRadius: 0,
  fitMode: 'cover' as const,
};

const OfflinePreviewScreen = ({ navigation, route }: any) => {
  // 检测平板横屏模式
  const { useTabletLayout, isTablet } = useResponsiveLayout();
  
  // 离线模式
  const { setOfflineMode } = useAppConfig();

  // 本地状态
  const [layers] = useState(HARDCODED_LAYERS);
  const [background] = useState(HARDCODED_BACKGROUND);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const [layerDrawerVisible, setLayerDrawerVisible] = useState(false);

  const aspectRatio = 3 / 4; // 默认纵向

  const handleSelectLayer = useCallback((layerId: string) => {
    setSelectedLayerId(layerId);
  }, []);

  const handleToggleLayers = useCallback(() => {
    setLayerDrawerVisible(prev => !prev);
  }, []);

  const handleGoBack = useCallback(() => {
    Alert.alert(
      '确认返回',
      '是否返回到编辑页面？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          onPress: () => navigation.goBack(),
        },
      ],
    );
  }, [navigation]);

  const handleRestart = useCallback(() => {
    Alert.alert(
      '重新开始',
      '是否退出离线模式并返回聊天页面？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          onPress: () => {
            setOfflineMode(false);
            navigation.navigate('ChatScreen');
          },
        },
      ],
    );
  }, [navigation, setOfflineMode]);

  const handleExport = useCallback(() => {
    Alert.alert('提示', '离线模式下无法导出图片。');
  }, []);

  const handleNoOp = useCallback(() => {
    Alert.alert('提示', '离线模式下无法修改内容。');
  }, []);

  return (
    <GradientBackground style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#F1F0FF" />

        <View style={[
          styles.navigationBar,
          useTabletLayout && styles.navigationBarTablet,
        ]}>
          <TouchableOpacity onPress={handleGoBack}>
            <Image source={images.icons.back} style={[
              styles.backIcon,
              isTablet && styles.iconTablet,
            ]} />
          </TouchableOpacity>
          
          <Text style={[
            styles.navTitle,
            isTablet && styles.navTitleTablet,
          ]}>预览与微调</Text>
          
          <View style={styles.offlineBadge}>
            <Text style={styles.offlineBadgeText}>离线</Text>
          </View>
        </View>

        <View style={[
          styles.body,
          useTabletLayout && styles.bodyTablet,
        ]}>
          {/* 平板横屏：显示侧边工具栏 */}
          {useTabletLayout && (
            <TabletSideToolbar
              onToggleLayers={handleToggleLayers}
              onTogglePrompts={handleNoOp}
              onToggleBackground={handleNoOp}
              onExport={handleExport}
              position="left"
            />
          )}

          <View style={[
            styles.canvasContainer,
            useTabletLayout && styles.canvasContainerTablet,
          ]}>
            <PreviewCanvas
              layers={layers}
              background={background}
              selectedLayerId={selectedLayerId}
              aspectRatio={aspectRatio}
              performanceMode="full"
              onSelectLayer={handleSelectLayer}
              onUpdateTransform={() => {}} // 禁用拖动
              onRequestEditText={handleNoOp}
            />
          </View>

          {/* 平板横屏：底部按钮 */}
          {useTabletLayout ? (
            <View style={styles.tabletBottomBar}>
              <TouchableOpacity
                onPress={handleGoBack}
                style={styles.tabletActionButton}
                activeOpacity={0.8}
              >
                <Text style={styles.tabletActionButtonText}>返回编辑</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleRestart}
                style={[styles.tabletActionButton, styles.tabletRestartButton]}
                activeOpacity={0.8}
              >
                <Text style={styles.tabletActionButtonText}>重新开始</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <BottomToolbar
              onRegenerate={handleGoBack}
              onExport={handleExport}
              onToggleLayers={handleToggleLayers}
              onTogglePrompts={handleNoOp}
              onToggleBackground={handleNoOp}
              hasUnsyncedChanges={false}
            />
          )}
        </View>
      </SafeAreaView>

      {/* 图层抽屉（只读） */}
      <LayerDrawer
        visible={layerDrawerVisible}
        layers={layers}
        onClose={() => setLayerDrawerVisible(false)}
        onSelect={handleSelectLayer}
        onToggleVisibility={handleNoOp}
        onToggleLock={handleNoOp}
        onDelete={handleNoOp}
        onReplace={handleNoOp}
      />
    </GradientBackground>
  );
};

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
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: '#FFE6E6',
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },
  offlineBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#D63031',
  },
  body: {
    flex: 1,
    justifyContent: 'space-between',
  },
  canvasContainer: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 6,
    alignItems: 'center',
  },
  // 🔥 平板专用样式
  navigationBarTablet: {
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  iconTablet: {
    width: 28,
    height: 28,
  },
  navTitleTablet: {
    fontSize: 19,
  },
  bodyTablet: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  canvasContainerTablet: {
    flex: 1,
    paddingHorizontal: 20,
  },
  tabletBottomBar: {
    paddingHorizontal: 24,
    paddingBottom: 28,
    paddingTop: 12,
    flexDirection: 'row',
    gap: 12,
  },
  tabletActionButton: {
    flex: 1,
    backgroundColor: '#7667FA',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    shadowColor: '#7667FA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  tabletRestartButton: {
    backgroundColor: '#FF6B6B',
    shadowColor: '#FF6B6B',
  },
  tabletActionButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default OfflinePreviewScreen;
