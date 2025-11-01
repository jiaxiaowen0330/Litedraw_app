import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Image,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import GradientBackground from '../components/GradientBackground';
import { images } from '../assets/images';
import PreviewCanvas from '../components/preview/PreviewCanvas';
import LayerDrawer from '../components/preview/LayerDrawer';
import PromptModal from '../components/preview/PromptModal';
import BottomToolbar from '../components/preview/BottomToolbar';
import BackgroundSheet from '../components/preview/BackgroundSheet';
import {
  usePreviewStore,
  previewStoreSelectors,
} from '../store/usePreviewStore';
import { StableDiffusionPromptPayload } from '../types/preview';
import {
  loadPreviewSnapshot,
  savePreviewSnapshot,
} from '../utils/previewPersistence';
import { pickImageFromLibrary } from '../utils/imagePicker';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import TabletSideToolbar from '../components/preview/TabletSideToolbar';
import SessionRecorder from '../utils/sessionRecorder';
import PlaybackService from '../services/PlaybackService';
import { useAppConfig } from '../context/AppConfigContext';

const buildDataUri = (base64?: string | null) =>
  base64 ? `data:image/png;base64,${base64}` : undefined;

const normalizePromptPayload = (
  value: unknown,
): StableDiffusionPromptPayload => {
  if (!value) {
    return { positive: '', negative: '', raw: '' };
  }
  if (typeof value === 'string') {
    return { positive: value, negative: '', raw: value };
  }
  if (typeof value === 'object') {
    const payload = value as Partial<StableDiffusionPromptPayload>;
    return {
      positive: payload.positive ?? payload.raw ?? '',
      negative: payload.negative ?? '',
      raw: payload.raw ?? payload.positive ?? '',
    };
  }
  return { positive: '', negative: '', raw: '' };
};

const deriveAspectRatio = (generationContext: any): number => {
  const raw = generationContext?.uiState?.['aspect-ratio'];
  const candidate = Array.isArray(raw) ? raw[0] : raw;
  if (typeof candidate === 'string' && candidate.includes(':')) {
    const [w, h] = candidate.split(':').map(part => Number(part.trim()));
    if (w > 0 && h > 0) {
      return w / h;
    }
  }
  return 3 / 4;
};

const PreviewScreen = ({ navigation, route }: any) => {
  const params = route?.params ?? {};
  const playbackMode = params.playbackMode || false;
  const routePrompt = useMemo(
    () => normalizePromptPayload(params.stableDiffusionPrompt),
    [params.stableDiffusionPrompt],
  );
  const routeGenerationContext = params.generationContext;
  const routeImageUri = useMemo(
    () => buildDataUri(params.imageBase64),
    [params.imageBase64],
  );
  
  // 检测平板横屏模式
  const { useTabletLayout, isTablet } = useResponsiveLayout();
  
  // 离线模式
  const { offlineMode, setOfflineMode } = useAppConfig();

  const layers = usePreviewStore(state => state.layers);
  const background = usePreviewStore(state => state.background);
  const prompts = usePreviewStore(state => state.prompts);
  const baseImageBase64 = usePreviewStore(state => state.baseImageBase64);
  const selectedLayerId = usePreviewStore(state => state.selectedLayerId);
  const performanceMode = usePreviewStore(state => state.performanceMode);
  const lowResourceHints = usePreviewStore(state => state.lowResourceHints);
  const generationContext = usePreviewStore(state => state.generationContext);
  const hasUnsyncedChanges = usePreviewStore(state =>
    Object.values(state.bindings).some(
      binding => binding.hasUnsyncedChanges,
    ),
  );

  // 调试日志：查看图层数据
  useEffect(() => {
    console.log('🎨 PreviewScreen 渲染');
    console.log('图层数量:', layers.length);
    console.log('图层详情:', JSON.stringify(layers, null, 2));
    console.log('背景:', JSON.stringify(background, null, 2));
  }, [layers, background]);

  const setPromptsInStore = usePreviewStore(state => state.setPrompts);
  const setGenerationContextInStore = usePreviewStore(
    state => state.setGenerationContext,
  );
  const setBaseImageInStore = usePreviewStore(state => state.setBaseImage);
  const setBackgroundInStore = usePreviewStore(state => state.setBackground);
  const setPerformanceMode = usePreviewStore(
    state => state.setPerformanceMode,
  );
  const selectLayer = usePreviewStore(state => state.selectLayer);
  const updateLayerTransform = usePreviewStore(
    state => state.updateLayerTransform,
  );
  const updateLayerContent = usePreviewStore(
    state => state.updateLayerContent,
  );
  const toggleLayerLock = usePreviewStore(state => state.toggleLayerLock);
  const toggleLayerVisibility = usePreviewStore(
    state => state.toggleLayerVisibility,
  );
  const removeLayer = usePreviewStore(state => state.removeLayer);
  const recordChange = usePreviewStore(state => state.recordChange);

  const baseImageUri = useMemo(
    () => buildDataUri(baseImageBase64),
    [baseImageBase64],
  );

  const [layerDrawerVisible, setLayerDrawerVisible] = useState(false);
  const [promptModalVisible, setPromptModalVisible] = useState(false);
  const [backgroundSheetVisible, setBackgroundSheetVisible] = useState(false);
  const [textEditorVisible, setTextEditorVisible] = useState(false);
  const [textEditorValue, setTextEditorValue] = useState('');
  const [textEditingLayerId, setTextEditingLayerId] = useState<string | null>(
    null,
  );

  useEffect(() => {
    // 如果有 imageBase64 或明确要求跳过快照，则不加载快照
    if (params.imageBase64 || params.skipSnapshot) {
      console.log('🚫 跳过快照加载', {
        hasImageBase64: !!params.imageBase64,
        skipSnapshot: params.skipSnapshot,
      });
      return;
    }
    
    console.log('📂 加载本地快照...');
    let mounted = true;
    (async () => {
      const snapshot = await loadPreviewSnapshot();
      if (snapshot && mounted) {
        console.log('✅ 快照加载成功，恢复数据');
        usePreviewStore.getState().hydrateFromSnapshot(snapshot);
      } else {
        console.log('⚠️ 没有找到本地快照');
      }
    })();
    return () => {
      mounted = false;
    };
  }, [params.imageBase64, params.skipSnapshot]);

  useEffect(() => {
    if (
      (routePrompt.positive || routePrompt.raw) &&
      !prompts.positive &&
      !prompts.raw
    ) {
      setPromptsInStore(routePrompt);
    }
  }, [prompts, routePrompt, setPromptsInStore]);

  useEffect(() => {
    if (routeGenerationContext) {
      setGenerationContextInStore(routeGenerationContext);
    }
  }, [routeGenerationContext, setGenerationContextInStore]);

  // 完成会话记录并保存（仅在正常模式下）
  useEffect(() => {
    if (playbackMode) {
      return;
    }
    
    if (!SessionRecorder.isRecording()) {
      return;
    }
    
    // 确保有足够的数据后再记录
    if (layers.length === 0 && !background.imageUri) {
      return;
    }
    
    console.log('📝 Recording preview step...');
    
    // 记录预览步骤
    SessionRecorder.recordPreview(
      layers,
      background,
      generationContext,
      background.imageUri || undefined
    );
    
    // 完成会话并保存
    (async () => {
      try {
        await SessionRecorder.finalizeSession();
        console.log('✅ Session saved successfully');
      } catch (error) {
        console.error('❌ Failed to save session:', error);
      }
    })();
  }, [playbackMode, layers, background, generationContext]);

  useEffect(() => {
    if (params.imageBase64 && !baseImageBase64) {
      setBaseImageInStore(params.imageBase64);
    }
  }, [baseImageBase64, params.imageBase64, setBaseImageInStore]);

  useEffect(() => {
    const candidateUri = baseImageUri ?? routeImageUri;
    if (!candidateUri) {
      return;
    }

    // 如果没有背景图片，或者新生成的图片与当前背景不同，则更新背景
    if (!background.imageUri || background.imageUri !== candidateUri) {
      setBackgroundInStore({
        mode: 'image',
        imageUri: candidateUri,
        opacity: 1,
      });
    }
  }, [background.imageUri, baseImageUri, routeImageUri, setBackgroundInStore]);

  useEffect(() => {
    let cancelled = false;
    const timeoutId = setTimeout(async () => {
      const store = usePreviewStore.getState();
      const snapshot = store.createSnapshot();
      store.markAutosave(true);
      const success = await savePreviewSnapshot(snapshot);
      if (!cancelled) {
        store.markAutosave(false, success ? undefined : '保存失败');
        if (success) {
          store.markAutosaveComplete(snapshot.timestamp);
        }
      }
    }, 3500);

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, [layers, background, prompts]);

  useEffect(() => {
    if (
      performanceMode === 'full' &&
      (layers.length > 6 || lowResourceHints.performance)
    ) {
      setPerformanceMode('lite');
    }
  }, [
    layers.length,
    lowResourceHints.performance,
    performanceMode,
    setPerformanceMode,
  ]);

  const aspectRatio = useMemo(
    () => deriveAspectRatio(generationContext ?? routeGenerationContext),
    [generationContext, routeGenerationContext],
  );

  const handleSelectLayer = useCallback(
    (layerId: string) => {
      selectLayer(layerId);
    },
    [selectLayer],
  );

  const handleUpdateTransform = useCallback(
    (layerId: string, transform: { x: number; y: number; scale: number }) => {
      updateLayerTransform(layerId, transform);
    },
    [updateLayerTransform],
  );

  const handleToggleLayers = useCallback(() => {
    setLayerDrawerVisible(prev => !prev);
  }, []);

  const handleTogglePrompts = useCallback(() => {
    setPromptModalVisible(prev => !prev);
  }, []);

  const handleToggleBackgroundSheet = useCallback(() => {
    setBackgroundSheetVisible(prev => !prev);
  }, []);

  const handleRequestEditText = useCallback(
    (layer: any) => {
      setTextEditingLayerId(layer.id);
      setTextEditorValue(layer.text ?? '');
      setTextEditorVisible(true);
      selectLayer(layer.id);
    },
    [selectLayer],
  );

  const handleConfirmTextEdit = useCallback(() => {
    if (textEditingLayerId) {
      updateLayerContent(textEditingLayerId, {
        text: textEditorValue,
      });
    }
    setTextEditorVisible(false);
  }, [textEditingLayerId, textEditorValue, updateLayerContent]);

  const handleCancelTextEdit = useCallback(() => {
    setTextEditorVisible(false);
  }, []);

  const handleReplaceLayer = useCallback(
    (layer: any) => {
      if (layer.type !== 'image') {
        Alert.alert('暂不支持', '当前仅支持替换图片素材。');
        return;
      }

      const fallbackUri = Image.resolveAssetSource(
        images.examples.previewImage,
      ).uri;
      const candidateUri = baseImageUri ?? routeImageUri ?? fallbackUri;

      Alert.alert('替换素材', '选择新的素材来源', [
        {
          text: '使用最新生成结果',
          onPress: () => {
            updateLayerContent(layer.id, { uri: candidateUri });
          },
        },
        {
          text: '使用示例素材',
          onPress: () => {
            updateLayerContent(layer.id, { uri: fallbackUri });
          },
        },
        {
          text: '取消',
          style: 'cancel',
        },
      ]);
    },
    [baseImageUri, routeImageUri, updateLayerContent],
  );

  const handleDeleteLayer = useCallback(
    (layerId: string) => {
      Alert.alert('确认删除', '删除后将无法恢复该图层，确定要继续吗？', [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: () => removeLayer(layerId, '通过图层面板删除'),
        },
      ]);
    },
    [removeLayer],
  );

  const handleRegenerate = useCallback(() => {
    const unsyncedSummary = previewStoreSelectors.getUnsyncedBindingSummaries();
    if (unsyncedSummary.length > 0) {
      Alert.alert(
        '检测到画布改动',
        `以下元素在预览中被修改：\n${unsyncedSummary
          .map(label => `• ${label}`)
          .join('\n')}\n\n返回编辑页前请确认是否同步这些改动。`,
        [
          {
            text: '继续返回',
            onPress: () => navigation.goBack(),
          },
          { text: '取消', style: 'cancel' },
        ],
      );
      return;
    }
    navigation.goBack();
  }, [navigation]);

  const handleExport = useCallback(() => {
    Alert.alert('导出成功', '预览图已保存到相册（示例功能）。');
  }, []);

  const handleBackgroundReset = useCallback(() => {
    const timestamp = Date.now();
    setBackgroundInStore({
      mode: 'solid',
      color: '#FFFFFF',
      imageUri: buildDataUri(baseImageBase64) ?? routeImageUri ?? null,
      opacity: 1,
      blurRadius: 0,
    });
    recordChange({
      layerId: 'background',
      timestamp,
      reason: 'content',
      summary: '恢复默认背景',
    });
  }, [baseImageBase64, recordChange, routeImageUri, setBackgroundInStore]);

  const handleBackgroundChange = useCallback(
    (next: Partial<typeof background>) => {
      setBackgroundInStore(next);
    },
    [setBackgroundInStore],
  );

  const handleBackgroundPick = useCallback(async () => {
    const image = await pickImageFromLibrary({
      mediaType: 'photo',
      includeBase64: false,
      quality: 0.9,
    });
    if (!image?.uri) {
      return;
    }
    const timestamp = Date.now();
    setBackgroundInStore({
      mode: 'image',
      imageUri: image.uri,
      opacity: 1,
      fitMode: background.fitMode,
      metadata: {
        fileName: image.fileName,
        width: image.width,
        height: image.height,
        mimeType: image.type,
        source: 'device',
        timestamp,
      },
    });
    recordChange({
      layerId: 'background',
      timestamp,
      reason: 'content',
      summary: '更新为本地背景图',
    });
  }, [background.fitMode, recordChange, setBackgroundInStore]);

  const handleUseGeneratedBackground = useCallback(() => {
    const candidateUri = baseImageUri ?? routeImageUri;
    if (!candidateUri) {
      return;
    }
    const timestamp = Date.now();
    setBackgroundInStore({
      mode: 'image',
      imageUri: candidateUri,
      opacity: 1,
      fitMode: background.fitMode ?? 'contain',
      metadata: {
        source: 'generated',
        timestamp,
      },
    });
    recordChange({
      layerId: 'background',
      timestamp,
      reason: 'content',
      summary: '应用最新生成背景',
    });
  }, [background.fitMode, baseImageUri, recordChange, routeImageUri, setBackgroundInStore]);

  const performanceLabel =
    performanceMode === 'lite' ? '简化模式' : '完整模式';

  return (
    <GradientBackground style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#F1F0FF" />

        <View style={[
          styles.navigationBar,
          useTabletLayout && styles.navigationBarTablet,
        ]}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Image source={images.icons.back} style={[
              styles.backIcon,
              isTablet && styles.iconTablet,
            ]} />
          </TouchableOpacity>
          
          {playbackMode ? (
            <>
              <Text style={[
                styles.navTitle,
                isTablet && styles.navTitleTablet,
              ]}>回放模式</Text>
              <TouchableOpacity 
                onPress={() => {
                  PlaybackService.clearSession();
                  setOfflineMode(false);
                  navigation.navigate('ChatScreen');
                }}
                style={styles.exitPlaybackButton}
              >
                <Text style={styles.exitPlaybackText}>退出回放</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={[
                styles.navTitle,
                isTablet && styles.navTitleTablet,
              ]}>预览与微调</Text>
              <TouchableOpacity onPress={() => setPerformanceMode(
                  performanceMode === 'full' ? 'lite' : 'full',
                )}>
                <View style={styles.modeBadge}>
                  <Text style={styles.modeBadgeText}>{performanceLabel}</Text>
                </View>
              </TouchableOpacity>
            </>
          )}
        </View>

        <View style={[
          styles.body,
          useTabletLayout && styles.bodyTablet,
        ]}>
          {/* 平板横屏：显示侧边工具栏 */}
          {useTabletLayout && (
            <TabletSideToolbar
              onToggleLayers={handleToggleLayers}
              onTogglePrompts={handleTogglePrompts}
              onToggleBackground={handleToggleBackgroundSheet}
              onExport={handleExport}
              position="left"
            />
          )}

          <View style={[
            styles.canvasContainer,
            useTabletLayout && styles.canvasContainerTablet,
          ]}>
            {performanceMode === 'lite' ? (
              <View style={styles.performanceBanner}>
                <Text style={styles.performanceBannerText}>
                  设备进入简化模式，画布以缩略图方式呈现。
                </Text>
              </View>
            ) : null}
            <PreviewCanvas
              layers={layers}
              background={background}
              selectedLayerId={selectedLayerId}
              aspectRatio={aspectRatio}
              performanceMode={performanceMode}
              onSelectLayer={handleSelectLayer}
              onUpdateTransform={handleUpdateTransform}
              onRequestEditText={handleRequestEditText}
            />
          </View>

          {/* 平板横屏：只显示重新生成按钮 */}
          {useTabletLayout ? (
            <View style={styles.tabletBottomBar}>
              <TouchableOpacity
                onPress={handleRegenerate}
                style={[
                  styles.tabletRegenerateButton,
                  hasUnsyncedChanges && styles.tabletRegenerateButtonWarning,
                ]}
                activeOpacity={0.8}
              >
                <Text style={styles.tabletRegenerateButtonText}>
                  {hasUnsyncedChanges ? '重新生成（有改动）' : '重新生成'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <BottomToolbar
              onRegenerate={handleRegenerate}
              onExport={handleExport}
              onToggleLayers={handleToggleLayers}
              onTogglePrompts={handleTogglePrompts}
              onToggleBackground={handleToggleBackgroundSheet}
              hasUnsyncedChanges={hasUnsyncedChanges}
            />
          )}
        </View>
      </SafeAreaView>

      <LayerDrawer
        visible={layerDrawerVisible}
        layers={layers}
        onClose={() => setLayerDrawerVisible(false)}
        onSelect={handleSelectLayer}
        onToggleVisibility={toggleLayerVisibility}
        onToggleLock={toggleLayerLock}
        onDelete={handleDeleteLayer}
        onReplace={handleReplaceLayer}
      />

      <PromptModal
        visible={promptModalVisible}
        prompts={
          prompts.positive || prompts.raw ? prompts : routePrompt
        }
        onClose={() => setPromptModalVisible(false)}
      />

      <BackgroundSheet
        visible={backgroundSheetVisible}
        background={background}
        onClose={() => setBackgroundSheetVisible(false)}
        onChange={handleBackgroundChange}
        onReset={handleBackgroundReset}
        onPickImage={handleBackgroundPick}
        onUseGenerated={handleUseGeneratedBackground}
        canUseGenerated={Boolean(baseImageUri ?? routeImageUri)}
      />

      <Modal
        visible={textEditorVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCancelTextEdit}
      >
        <View style={styles.textEditorBackdrop} />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.textEditorContainer}
        >
          <View style={styles.textEditorCard}>
            <Text style={styles.textEditorTitle}>编辑文本</Text>
            <TextInput
              style={styles.textEditorInput}
              multiline
              value={textEditorValue}
              onChangeText={setTextEditorValue}
              placeholder="输入文本内容"
            />
            <View style={styles.textEditorActions}>
              <TouchableOpacity
                onPress={handleCancelTextEdit}
                style={styles.textEditorSecondary}
              >
                <Text style={styles.textEditorSecondaryText}>取消</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleConfirmTextEdit}
                style={styles.textEditorPrimary}
              >
                <Text style={styles.textEditorPrimaryText}>保存</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  modeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: '#ECE9FF',
  },
  modeBadgeText: {
    fontSize: 12,
    color: '#5946D2',
  },
  exitPlaybackButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: '#FFF4E6',
    borderWidth: 1,
    borderColor: '#FF9800',
  },
  exitPlaybackText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#E65100',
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
  performanceBanner: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#FFF7E6',
    borderRadius: 12,
    marginBottom: 8,
  },
  performanceBannerText: {
    fontSize: 12,
    color: '#9B6B1B',
  },
  textEditorBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  textEditorContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  textEditorCard: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  textEditorTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#17171F',
    marginBottom: 16,
  },
  textEditorInput: {
    minHeight: 120,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E2EB',
    padding: 12,
    fontSize: 15,
    textAlignVertical: 'top',
    color: '#202029',
  },
  textEditorActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 16,
    gap: 12,
  },
  textEditorSecondary: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#F3F3F8',
  },
  textEditorSecondaryText: {
    color: '#4B4B57',
    fontSize: 14,
  },
  textEditorPrimary: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#5746D6',
  },
  textEditorPrimaryText: {
    color: '#FFFFFF',
    fontSize: 14,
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
  },
  tabletRegenerateButton: {
    backgroundColor: '#7667FA',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 32,
    alignItems: 'center',
    shadowColor: '#7667FA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  tabletRegenerateButtonWarning: {
    backgroundColor: '#F37335',
    shadowColor: '#F37335',
  },
  tabletRegenerateButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default PreviewScreen;
