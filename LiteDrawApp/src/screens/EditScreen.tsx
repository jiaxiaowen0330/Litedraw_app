import React, { useMemo, useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Image,
  Alert,
  Modal,
} from 'react-native';
import axios from 'axios';
import GradientBackground from '../components/GradientBackground';
import GradientButton from '../components/GradientButton';
import DynamicRenderer from '../components/dynamic/DynamicRenderer';
import { images } from '../assets/images';
import { useAppConfig } from '../context/AppConfigContext';
import { DEMO_LAYOUT_CONFIG, DEMO_FINAL_PROMPT } from '../demo/demoData';
import { 
  DEMO_V2_LAYOUT_CONFIG, 
  DEMO_V2_GENERATED_PROMPT,
  DEMO_V2_GENERATION_CONTEXT,
} from '../demo/demoDataV2';
import { DynamicLayoutConfig, MediaUploaderSlotState } from '../types/editLayout';
import { usePreviewStore } from '../store/usePreviewStore';
import { LayerGenerationPlan } from '../utils/layerGeneration';
import { LIVE_SERVER_BASE_URL } from '../config/api';
import { MaterialData } from '../types/material';
import MaterialCard from '../components/material/MaterialCard';
import { 
  injectLayerPlanToLayout, 
  createMaterialFromSlot 
} from '../utils/materialIntegration';
import { logApiRequest, logApiResponse, logApiError } from '../utils/apiLogger';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import TabletSplitView from '../components/tablet/TabletSplitView';
import EditPreviewPanel from '../components/tablet/EditPreviewPanel';
import { getResponsiveSpacing, getResponsiveFontSize } from '../utils/layoutHelpers';

interface EditScreenRouteParams {
  layoutConfig?: DynamicLayoutConfig;
  generatedPrompt?: string;
  chatHistory?: string;
  selectedOptions?: Record<string, string[]>;
  layerPlan?: LayerGenerationPlan;  // 🔥 新增：图层计划
  mode?: 'demo' | 'live';
}

const EditScreen = ({ navigation, route }: any) => {
  const { demoMode } = useAppConfig();
  const params: EditScreenRouteParams = route?.params ?? {};
  
  // 检测平板横屏模式
  const { useTabletLayout, isTablet } = useResponsiveLayout();

  const layoutConfigParam = params.layoutConfig;
  
  // 🔥 注入图层计划到 layoutConfig
  const layoutConfig = useMemo<DynamicLayoutConfig>(() => {
    const baseConfig = layoutConfigParam ?? (demoMode ? DEMO_V2_LAYOUT_CONFIG : DEMO_LAYOUT_CONFIG);
    
    // 如果有图层计划，注入到 media-uploader 组件中
    if (params.layerPlan) {
      return injectLayerPlanToLayout(baseConfig, params.layerPlan);
    }
    
    return baseConfig;
  }, [layoutConfigParam, params.layerPlan, demoMode]);

  const generatedPrompt =
    params.generatedPrompt ??
    layoutConfig.meta?.sourcePrompt ??
    (demoMode ? DEMO_V2_GENERATED_PROMPT : '');

  const chatHistory = params.chatHistory;
  const selectedOptionsFromChat = useMemo(
    () => params.selectedOptions ?? {},
    [params.selectedOptions],
  );
  const mode = params.mode ?? (demoMode ? 'demo' : 'live');

  const setLayoutConfigInStore = usePreviewStore(state => state.setLayoutConfig);
  const syncUiStateWithStore = usePreviewStore(state => state.syncUiState);
  const setGenerationContextInStore = usePreviewStore(state => state.setGenerationContext);

  const [showPrompt, setShowPrompt] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [componentState, setComponentState] = useState<Record<string, any>>(
    () => initializeState(layoutConfig),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const hasSyncedUiToStoreRef = useRef(false);
  
  // 🔥 素材详情弹窗状态
  const [materialDetailVisible, setMaterialDetailVisible] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialData | null>(null);
  const [generatingMaterialIds, setGeneratingMaterialIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setComponentState(initializeState(layoutConfig));
  }, [layoutConfig]);

  useEffect(() => {
    setLayoutConfigInStore(layoutConfig);
  }, [layoutConfig, setLayoutConfigInStore]);

  useEffect(() => {
    if (!layoutConfig) {
      return;
    }
    const source = hasSyncedUiToStoreRef.current ? 'form' : 'initial';
    syncUiStateWithStore(componentState, { source });
    if (!hasSyncedUiToStoreRef.current) {
      hasSyncedUiToStoreRef.current = true;
    }
  }, [componentState, layoutConfig, syncUiStateWithStore]);

  const handleComponentChange = useCallback((componentId: string, value: any) => {
    setComponentState(prev => ({
      ...prev,
      [componentId]: value,
    }));
  }, []);
  
  // ============================================================================
  // 🔥 素材详情弹窗功能
  // ============================================================================
  
  /**
   * 打开素材详情弹窗
   */
  const handleOpenMaterialDetail = useCallback((slotId: string, componentId: string) => {
    console.log(`🔍 打开素材详情: ${slotId}`);
    
    // 从 componentState 中获取该 media-uploader 的状态
    const uploaderState = componentState[componentId];
    if (!Array.isArray(uploaderState)) {
      console.warn('⚠️ 无法获取素材状态');
      return;
    }
    
    // 查找对应的 slot
    const slotState = uploaderState.find(s => s.id === slotId);
    
    // 查找 slot 的元数据（从 layoutConfig）
    let slotMetadata: any = null;
    for (const section of layoutConfig.sections) {
      for (const component of section.components) {
        if (component.id === componentId && component.type === 'media-uploader') {
          const mediaUploader = component as any;
          const slot = mediaUploader.slots?.find((s: any) => s.id === slotId);
          if (slot) {
            slotMetadata = slot.metadata || {};
            break;
          }
        }
      }
    }
    
    // 创建 MaterialData
    const material = createMaterialFromSlot(slotId, slotState, slotMetadata);
    
    setSelectedMaterial(material);
    setMaterialDetailVisible(true);
  }, [componentState, layoutConfig]);
  
  /**
   * 关闭素材详情弹窗
   */
  const handleCloseMaterialDetail = useCallback(() => {
    setMaterialDetailVisible(false);
    setSelectedMaterial(null);
  }, []);
  
  /**
   * 更新 media-uploader 中的 slot
   */
  const updateSlotInUploader = useCallback((
    componentId: string, 
    slotId: string, 
    updater: (slot: any) => any
  ) => {
    setComponentState(prev => {
      const uploaderState = prev[componentId];
      if (!Array.isArray(uploaderState)) {
        return prev;
      }
      
      const newUploaderState = uploaderState.map(slot =>
        slot.id === slotId ? updater(slot) : slot
      );
      
      return {
        ...prev,
        [componentId]: newUploaderState
      };
    });
  }, []);
  
  /**
   * AI生成单个素材（从弹窗中调用）
   */
  const handleGenerateSingleMaterial = useCallback(async (material: MaterialData, componentId: string) => {
    if (!material || !material.prompt) {
      Alert.alert('无法生成', '缺少提示词信息');
      return;
    }
    
    console.log(`\n✨ 开始生成素材: ${material.layerName}`);
    console.log(`   提示词: ${material.prompt.substring(0, 80)}...`);
    console.log(`   模式: ${mode}`);
    
    setGeneratingMaterialIds(prev => new Set(prev).add(material.id));
    
    try {
      let imageUri: string;
      
      // 🔥 Demo 模式：使用本地图片
      if (mode === 'demo') {
        console.log('🎭 Demo 模式：使用本地图片');
        
        // 模拟生成延迟
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // 根据图层ID使用对应的本地图片
        const demoImageMap: Record<string, any> = {
          'background-gradient': images.examples.layerBackground,
          'skincare-bottle': images.examples.layerBottle,
          'green-leaves': images.examples.layerLeaves,
          'water-droplets': images.examples.layerDroplets,
        };
        
        const demoImage = demoImageMap[material.id] || images.examples.generatedImage;
        imageUri = Image.resolveAssetSource(demoImage).uri;
        
        console.log(`✅ 使用本地图片: ${material.layerName}`);
      } 
      // ⚡ Live 模式：调用真实 API
      else {
        // 根据图层类型确定生成尺寸
        const imageSize = material.layerType === 'background' 
          ? '768x1024'  // 背景层全尺寸
          : '512x512';   // 主体层小尺寸
        
        console.log(`   生成尺寸: ${imageSize}`);
        
        const generateImageUrl = `${LIVE_SERVER_BASE_URL}/generate-image`;
        const generateImageParams = {
          prompt: material.prompt,
          image_size: imageSize,
        };
        logApiRequest('generate-image (material)', generateImageUrl, generateImageParams);
        
        const response = await axios.post(generateImageUrl, generateImageParams, {
          timeout: 120000,  // 120秒超时
        });
        
        logApiResponse('generate-image (material)', response.status, response.data);
        let imageBase64 = response.data.image_base64;
        imageUri = imageBase64.startsWith('data:')
          ? imageBase64
          : `data:image/png;base64,${imageBase64}`;
        
        console.log(`✅ 素材生成成功: ${material.layerName}`);
      }
      
      // 更新 media-uploader 的 slot
      updateSlotInUploader(componentId, material.id, (slot: any) => ({
        ...slot,
        uri: imageUri,
        custom: false,
        metadata: {
          ...slot.metadata,
          generatedAt: Date.now(),
          originalUri: imageUri,
        }
      }));
      
      // 更新弹窗中的素材数据
      if (selectedMaterial?.id === material.id) {
        setSelectedMaterial(prev => prev ? {
          ...prev,
          source: 'generated',
          uri: imageUri,
          generationStatus: 'completed',
        } : null);
      }
      
      Alert.alert('生成成功', `${material.layerName} 已生成`);
      
    } catch (error: any) {
      console.error(`❌ 素材生成失败: ${material.layerName}`, error);
      
      // 记录API错误
      if (axios.isAxiosError(error)) {
        logApiError('generate-image (material)', error);
      }
      
      const errorMessage = axios.isAxiosError(error)
        ? error.response?.data?.error || error.message
        : '生成失败';
      
      Alert.alert('生成失败', errorMessage);
      
    } finally {
      setGeneratingMaterialIds(prev => {
        const next = new Set(prev);
        next.delete(material.id);
        return next;
      });
    }
  }, [updateSlotInUploader, selectedMaterial]);
  
  /**
   * 上传素材（从弹窗中调用）
   */
  const handleUploadMaterial = useCallback(async (material: MaterialData, componentId: string) => {
    console.log(`📤 上传素材: ${material.id}`);
    
    try {
      const { pickImageFromLibrary } = await import('../utils/imagePicker');
      
      const image = await pickImageFromLibrary({
        mediaType: 'photo',
        includeBase64: false,
        quality: 0.9,
        maxWidth: 2048,
        maxHeight: 2048,
      });
      
      if (!image?.uri) {
        console.log('用户取消了图片选择');
        return;
      }
      
      console.log(`✅ 图片已选择: ${image.fileName}, ${image.width}x${image.height}`);
      
      // 更新 media-uploader 的 slot
      updateSlotInUploader(componentId, material.id, (slot: any) => ({
        ...slot,
        uri: image.uri,
        custom: true,  // 标记为用户上传
        metadata: {
          ...slot.metadata,
          width: image.width,
          height: image.height,
          fileSize: image.fileSize,
          fileName: image.fileName,
          uploadedAt: Date.now(),
        }
      }));
      
      // 更新弹窗中的素材数据
      if (selectedMaterial?.id === material.id) {
        setSelectedMaterial(prev => prev ? {
          ...prev,
          source: 'uploaded',
          uri: image.uri,
          generationStatus: 'completed',
        } : null);
      }
      
      Alert.alert('上传成功', `素材已更新`);
      
    } catch (error) {
      console.error('上传素材失败:', error);
      Alert.alert('上传失败', '请重试');
    }
  }, [updateSlotInUploader, selectedMaterial]);
  
  /**
   * 移除背景（抠图）
   */
  const handleRemoveBackground = useCallback(async (material: MaterialData, componentId: string) => {
    if (!material || !material.uri) {
      Alert.alert('无法抠图', '该素材尚未生成');
      return;
    }
    
    if (material.hasTransparentBg) {
      Alert.alert('提示', '该素材已经抠图过了');
      return;
    }
    
    console.log(`\n🎨 开始抠图: ${material.layerName}`);
    console.log(`   模式: ${mode}`);
    
    setGeneratingMaterialIds(prev => new Set(prev).add(material.id));
    
    try {
      let transparentUri: string;
      
      // 🔥 Demo 模式：跳过抠图，直接标记为已完成
      if (mode === 'demo') {
        console.log('🎭 Demo 模式：跳过抠图操作');
        
        // 模拟处理延迟
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Demo 模式下的图层素材已经是透明背景了，直接使用原图
        transparentUri = material.uri;
        
        console.log(`✅ Demo 模式：已标记为透明背景`);
      }
      // ⚡ Live 模式：调用真实 API
      else {
        // 提取 base64 数据
        const base64Data = material.uri.includes(',')
          ? material.uri.split(',')[1]
          : material.uri;
        
        console.log(`   调用抠图接口...`);
        
        const removeBgUrl = `${LIVE_SERVER_BASE_URL}/remove-background`;
        const removeBgParams = { image_base64: base64Data };
        logApiRequest('remove-background (material)', removeBgUrl, removeBgParams);
        
        const response = await axios.post(removeBgUrl, removeBgParams, {
          timeout: 60000,  // 60秒超时
        });
        
        logApiResponse('remove-background (material)', response.status, response.data);
        const transparentBase64 = response.data.image_base64;
        transparentUri = transparentBase64.startsWith('data:')
          ? transparentBase64
          : `data:image/png;base64,${transparentBase64}`;
        
        console.log(`✅ 抠图完成: ${material.layerName}`);
      }
      
      // 更新 media-uploader 的 slot
      updateSlotInUploader(componentId, material.id, (slot: any) => ({
        ...slot,
        uri: transparentUri,
        metadata: {
          ...slot.metadata,
          hasTransparentBg: true,
          originalUri: slot.metadata?.originalUri || material.uri,
        }
      }));
      
      // 更新弹窗中的素材数据
      if (selectedMaterial?.id === material.id) {
        setSelectedMaterial(prev => prev ? {
          ...prev,
          uri: transparentUri,
          hasTransparentBg: true,
        } : null);
      }
      
      Alert.alert('成功', '背景已移除');
      
    } catch (error: any) {
      console.error(`❌ 抠图失败: ${material.layerName}`, error);
      
      // 记录API错误
      if (axios.isAxiosError(error)) {
        logApiError('remove-background (material)', error);
      }
      
      const errorMessage = axios.isAxiosError(error)
        ? error.response?.data?.error || error.message
        : '抠图失败';
      
      Alert.alert('抠图失败', errorMessage);
      
    } finally {
      setGeneratingMaterialIds(prev => {
        const next = new Set(prev);
        next.delete(material.id);
        return next;
      });
    }
  }, [updateSlotInUploader, selectedMaterial]);
  
  /**
   * 切换素材启用状态
   */
  const handleToggleMaterialEnabled = useCallback((material: MaterialData, componentId: string) => {
    updateSlotInUploader(componentId, material.id, (slot: any) => ({
      ...slot,
      enabled: !slot.enabled
    }));
    
    // 更新弹窗中的素材数据
    if (selectedMaterial?.id === material.id) {
      setSelectedMaterial(prev => prev ? {
        ...prev,
        enabled: !prev.enabled
      } : null);
    }
  }, [updateSlotInUploader, selectedMaterial]);
  
  /**
   * 一键生成所有素材
   */
  const handleGenerateAllMaterials = useCallback(async (componentId: string) => {
    console.log(`\n🚀 一键生成所有素材: ${componentId}`);
    console.log(`   模式: ${mode}`);
    
    // 从 componentState 获取素材列表
    const uploaderState = componentState[componentId];
    if (!Array.isArray(uploaderState)) {
      Alert.alert('错误', '无法获取素材列表');
      return;
    }
    
    // 查找所有待生成的素材
    const pendingSlots = uploaderState.filter(slot => !slot.uri && slot.metadata?.prompt);
    
    if (pendingSlots.length === 0) {
      Alert.alert('提示', '所有素材已生成完成');
      return;
    }
    
    console.log(`   待生成素材: ${pendingSlots.length} 个`);
    pendingSlots.forEach((slot, i) => {
      console.log(`   - [${i + 1}] ${slot.label}`);
    });
    
    // 🔥 Demo 模式：直接使用本地图片，无需确认
    if (mode === 'demo') {
      console.log('🎭 Demo 模式：使用本地图片批量生成');
      
      try {
        // 本地图片映射
        const demoImageMap: Record<string, any> = {
          'background-gradient': images.examples.layerBackground,
          'skincare-bottle': images.examples.layerBottle,
          'green-leaves': images.examples.layerLeaves,
          'water-droplets': images.examples.layerDroplets,
        };
        
        // 模拟批量生成过程
        for (const slot of pendingSlots) {
          const slotId = slot.id;
          
          setGeneratingMaterialIds(prev => new Set(prev).add(slotId));
          
          // 模拟生成延迟
          await new Promise(resolve => setTimeout(resolve, 600));
          
          const demoImage = demoImageMap[slotId] || images.examples.generatedImage;
          const imageUri = Image.resolveAssetSource(demoImage).uri;
          
          // 更新 slot
          updateSlotInUploader(componentId, slotId, (s: any) => ({
            ...s,
            uri: imageUri,
            custom: false,
            metadata: {
              ...s.metadata,
              generatedAt: Date.now(),
              originalUri: imageUri,
            }
          }));
          
          setGeneratingMaterialIds(prev => {
            const next = new Set(prev);
            next.delete(slotId);
            return next;
          });
          
          console.log(`   ✅ ${slot.label} 加载完成`);
        }
        
        console.log('✅ Demo 批量生成完成');
        Alert.alert('完成', '所有素材已加载');
        
      } catch (error) {
        console.error('Demo 批量生成失败:', error);
      }
      
      return;
    }
    
    // ⚡ Live 模式：显示确认对话框
    Alert.alert(
      '批量生成',
      `将并行生成 ${pendingSlots.length} 个素材，预计耗时 ${pendingSlots.length * 12} 秒`,
      [
        { text: '取消', style: 'cancel' },
        {
          text: '开始生成',
          onPress: async () => {
            try {
              // 并行生成所有素材
              const generatePromises = pendingSlots.map(async (slot) => {
                const slotId = slot.id;
                const prompt = slot.metadata?.prompt;
                const layerType = slot.metadata?.layerType || 'subject';
                
                if (!prompt) return;
                
                setGeneratingMaterialIds(prev => new Set(prev).add(slotId));
                
                try {
                  const imageSize = layerType === 'background' ? '768x1024' : '512x512';
                  
                  console.log(`   ✨ 生成 ${slot.label}...`);
                  
                  const batchGenerateUrl = `${LIVE_SERVER_BASE_URL}/generate-image`;
                  const batchGenerateParams = {
                    prompt: prompt,
                    image_size: imageSize,
                  };
                  logApiRequest('generate-image (batch)', batchGenerateUrl, batchGenerateParams);
                  
                  const response = await axios.post(batchGenerateUrl, batchGenerateParams, {
                    timeout: 120000,
                  });
                  
                  logApiResponse('generate-image (batch)', response.status, response.data);
                  let imageBase64 = response.data.image_base64;
                  const imageUri = imageBase64.startsWith('data:')
                    ? imageBase64
                    : `data:image/png;base64,${imageBase64}`;
                  
                  // 更新 slot
                  updateSlotInUploader(componentId, slotId, (s: any) => ({
                    ...s,
                    uri: imageUri,
                    custom: false,
                    metadata: {
                      ...s.metadata,
                      generatedAt: Date.now(),
                      originalUri: imageUri,
                    }
                  }));
                  
                  console.log(`   ✅ ${slot.label} 生成完成`);
                  
                } catch (error: any) {
                  console.error(`   ❌ ${slot.label} 生成失败:`, error);
                  
                  // 记录API错误
                  if (axios.isAxiosError(error)) {
                    logApiError('generate-image (batch)', error);
                  }
                } finally {
                  setGeneratingMaterialIds(prev => {
                    const next = new Set(prev);
                    next.delete(slotId);
                    return next;
                  });
                }
              });
              
              await Promise.all(generatePromises);
              
              console.log('✅ 批量生成完成');
              Alert.alert('完成', '所有素材已生成');
              
            } catch (error) {
              console.error('批量生成失败:', error);
            }
          }
        }
      ]
    );
  }, [mode, componentState, updateSlotInUploader]);

  const compilePayload = useCallback(
    () => ({
      mode,
      generatedPrompt,
      uiState: componentState,
      layoutMeta: layoutConfig.meta,
      selectedOptionsFromChat,
      chatHistory,
    }),
    [mode, generatedPrompt, componentState, layoutConfig, selectedOptionsFromChat, chatHistory],
  );

  const buildStableDiffusionPrompt = useCallback(() => {
    const payload = compilePayload();
    const sectionsSummary = layoutConfig.sections
      .map(section => {
        const title = section.title || section.id;
        const components = section.components
          .map(component => {
            const label = component.title || component.id;
            return `${label} [${component.type}]`;
          })
          .join('; ');
        return `- ${title}: ${components || 'No components defined'}`;
      })
      .join('\n');

    const metaSummary = layoutConfig.meta?.summary ?? 'N/A';
    const promptSeed = layoutConfig.meta?.promptSeed ?? 'N/A';

    const lines = [
      'You are an expert prompt engineer for Stable Diffusion (SDXL). Create a polished prompt ready for SDXL inference.',
      'Deliver both a positive prompt and a negative prompt.',
      'Incorporate every relevant detail from the context below. Keep the tone production-ready and avoid redundant phrasing.',
      '',
      `Base prompt from conversation: ${payload.generatedPrompt || 'N/A'}`,
      `Layout summary: ${metaSummary}`,
      `Prompt seed hint: ${promptSeed}`,
      '',
      'Chat form selections (JSON):',
      JSON.stringify(payload.selectedOptionsFromChat ?? {}, null, 2),
      '',
      'Current editing state (JSON):',
      JSON.stringify(payload.uiState ?? {}, null, 2),
      '',
      'Editing layout sections and their components:',
      sectionsSummary,
    ];

    if (payload.chatHistory) {
      lines.push('', 'Conversation reference:', payload.chatHistory);
    }

    lines.push(
      '',
      'Output strictly in the following format:',
      'Positive Prompt: <your SDXL positive prompt here>',
      'Negative Prompt: <your SDXL negative prompt here>',
      '',
      'Ensure the prompts are in English and highlight the most important creative requirements. Avoid placeholders or meta commentary.'
    );

    return lines.join('\n');
  }, [compilePayload, layoutConfig]);

  const handleGenerate = async () => {
    const payload = compilePayload();
    setGenerationContextInStore(payload);

    if (mode === 'demo') {
      console.log('\n🎭 Demo 模式：生成预览');
      console.log('Payload:', payload);
      
      // 🔥 Demo模式使用组装流程
      const componentId = findMediaUploaderComponentId();
      if (componentId && params.layerPlan) {
        console.log('   使用素材组装模式');
        
        const uploaderState = componentState[componentId];
        if (Array.isArray(uploaderState)) {
          const { materialToCollectionData } = await import('../types/material');
          const { extractMaterialsFromUploader } = await import('../utils/materialIntegration');
          
          // 🔥 预加载素材：为所有没有图像的素材分配本地图片
          const demoImageMap: Record<string, any> = {
            'background-gradient': images.examples.layerBackground,
            'skincare-bottle': images.examples.layerBottle,
            'green-leaves': images.examples.layerLeaves,
            'water-droplets': images.examples.layerDroplets,
          };
          
          const updatedUploaderState = uploaderState.map(slot => {
            if (!slot.uri && slot.enabled !== false) {
              const demoImage = demoImageMap[slot.id] || images.examples.generatedImage;
              const imageUri = Image.resolveAssetSource(demoImage).uri;
              console.log(`   📦 预加载素材: ${slot.label} -> 本地图片`);
              return {
                ...slot,
                uri: imageUri,
              };
            }
            return slot;
          });
          
          // 更新state以反映预加载的素材
          setComponentState(prev => ({
            ...prev,
            [componentId]: updatedUploaderState,
          }));
          
          const materials = extractMaterialsFromUploader(updatedUploaderState);
          const materialsCollectionData = materials.map(m => materialToCollectionData(m));
          
          console.log(`   ✅ 素材预加载完成: ${materialsCollectionData.length} 个`);
          
          navigation.navigate('LoadingScreen', {
            autoNavigate: false,
            statusText: '正在组装演示画布...',
            compositionMode: true,
            layerPlan: params.layerPlan,
            materialsData: materialsCollectionData,
            originalPayload: payload,
            isDemo: true,  // 🔥 标记为demo
          });
          return;
        }
      }
      
      // 降级：使用旧的demo流程
      console.log('   使用旧demo流程');
      navigation.navigate('LoadingScreen', {
        destination: 'PreviewScreen',
        duration: 1800,
        destinationParams: {
          stableDiffusionPrompt: {
            positive: DEMO_V2_GENERATED_PROMPT,
            negative: '',
            raw: DEMO_V2_GENERATED_PROMPT,
          },
          generationContext: payload,
          isDemo: true,
        },
      });
      return;
    }

    setIsSubmitting(true);

    try {
      console.log('\n📦 开始生成预览');
      
      // 🔥 新流程：收集素材数据
      if (params.layerPlan) {
        console.log('🎨 使用新的素材组装流程');
        
        // 从 componentState 中提取素材数据
        const componentId = findMediaUploaderComponentId();
        if (!componentId) {
          throw new Error('未找到素材库组件');
        }
        
        const uploaderState = componentState[componentId];
        if (!Array.isArray(uploaderState)) {
          throw new Error('无法获取素材数据');
        }
        
        console.log(`   素材数量: ${uploaderState.length}`);
        uploaderState.forEach((slot, i) => {
          console.log(`   - [${i + 1}] ${slot.label}: ${slot.uri ? '已准备' : '待处理'}`);
        });
        
        // 提取素材收集数据
        const { materialToCollectionData } = await import('../types/material');
        const { extractMaterialsFromUploader } = await import('../utils/materialIntegration');
        
        const materials = extractMaterialsFromUploader(uploaderState);
        const materialsCollectionData = materials.map(m => materialToCollectionData(m));
        
        console.log(`✅ 素材数据收集完成，共 ${materialsCollectionData.length} 个`);
        
        // 导航到 LoadingScreen，传递素材数据
        navigation.navigate('LoadingScreen', {
          autoNavigate: false,
          statusText: '正在生成背景图...',
          compositionMode: true,  // 🔥 标记为组装模式
          layerPlan: params.layerPlan,
          materialsData: materialsCollectionData,
          originalPayload: payload,
        });
        
      } else {
        // 🔴 旧流程：重新分析图层（兼容没有图层计划的情况）
        console.log('⚠️ 没有图层计划，使用旧流程');
        
        const analysisPayload = {
          chat_history: chatHistory || '',
          selected_options: selectedOptionsFromChat,
          ui_state: payload.uiState || {},
        };

        console.log('📊 正在请求图层分析...');

        const analyzeLayerUrl = `${LIVE_SERVER_BASE_URL}/analyze-layer-plan`;
        logApiRequest('analyze-layer-plan', analyzeLayerUrl, analysisPayload);
        
        const response = await axios.post<LayerGenerationPlan>(
          analyzeLayerUrl,
          analysisPayload,
          {
            headers: { 'Content-Type': 'application/json' },
            timeout: 60000,
          }
        );
        
        logApiResponse('analyze-layer-plan', response.status, response.data);
        const layerPlan = response.data;

        console.log('✅ 图层分析完成');
        console.log(`预计生成 ${layerPlan.estimated_layers} 个图层`);

        navigation.navigate('LoadingScreen', {
          autoNavigate: false,
          statusText: '正在分析图层计划...',
          layerPlan: layerPlan,
          originalPayload: payload,
        });
      }

    } catch (error: any) {
      console.error('❌ 生成失败:', error);
      
      // 记录API错误
      if (axios.isAxiosError(error)) {
        logApiError('analyze-layer-plan/generate', error);
      }
      
      let errorMessage = '生成失败，请稍后重试。';
      
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNABORTED') {
          errorMessage = '请求超时，请检查网络连接后重试。';
        } else if (error.response) {
          errorMessage = `服务器错误 (${error.response.status}): ${
            error.response.data?.error || error.response.statusText
          }`;
        } else if (error.request) {
          errorMessage = '无法连接到服务器，请检查网络或服务器状态。';
        }
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      Alert.alert('生成失败', errorMessage);
      
    } finally {
      setIsSubmitting(false);
    }
  };

  // 渲染编辑区域内容（左侧/上方）
  const renderEditContent = () => (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={[
        styles.scrollContent,
        useTabletLayout && styles.scrollContentTablet,
      ]}
      showsVerticalScrollIndicator={false}
    >
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Text style={styles.summaryTitle}>生成目标概要</Text>
              <TouchableOpacity
                onPress={() => setShowPrompt(prev => !prev)}
                style={styles.summaryAction}
              >
                <Text style={styles.summaryActionText}>
                  {showPrompt ? '收起提示词' : '查看提示词'}
                </Text>
              </TouchableOpacity>
            </View>
            {layoutConfig.meta?.summary ? (
              <Text style={styles.summaryDescription}>{layoutConfig.meta.summary}</Text>
            ) : null}

            {Object.keys(selectedOptionsFromChat).length > 0 ? (
              <View style={styles.selectedOptionsSection}>
                {Object.entries(selectedOptionsFromChat).map(([category, values]) => (
                  <View key={category} style={styles.selectedOptionBlock}>
                    <Text style={styles.selectedOptionTitle}>{category}</Text>
                    <View style={styles.selectedOptionTags}>
                      {values.map(value => (
                        <View key={value} style={styles.selectedOptionTag}>
                          <Text style={styles.selectedOptionTagText}>{value}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            ) : null}

            {showPrompt && (
              <View style={styles.promptContainer}>
                <Text style={styles.promptLabel}>当前提示词</Text>
                <Text style={styles.promptContent}>
                  {generatedPrompt || '尚未生成提示词，等待上一步流程完成。'}
                </Text>
              </View>
            )}

            {chatHistory ? (
              <View style={styles.chatHistoryContainer}>
                <TouchableOpacity
                  onPress={() => setShowHistory(prev => !prev)}
                  style={styles.summaryAction}
                >
                  <Text style={styles.summaryActionText}>
                    {showHistory ? '收起对话记录' : '查看对话记录'}
                  </Text>
                </TouchableOpacity>
                {showHistory ? (
                  <View style={styles.chatHistoryBox}>
                    <Text style={styles.chatHistoryText}>{chatHistory}</Text>
                  </View>
                ) : null}
              </View>
            ) : null}
          </View>

          <DynamicRenderer
            config={layoutConfig}
            state={componentState}
            onStateChange={handleComponentChange}
            onSlotClick={params.layerPlan ? handleOpenMaterialDetail : undefined}
            onGenerateAll={params.layerPlan ? handleGenerateAllMaterials : undefined}
            generatingMaterialIds={generatingMaterialIds}  // 🔥 传递生成状态
          />
        </ScrollView>
  );

  // 渲染预览区域内容（右侧）
  const renderPreviewPanel = () => (
    <EditPreviewPanel
      currentState={componentState}
      onReset={() => setComponentState(initializeState(layoutConfig))}
    />
  );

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
          <View style={styles.navTitleWrapper}>
            <Text style={[
              styles.navTitle,
              isTablet && styles.navTitleTablet,
            ]}>编辑页面</Text>
            <View style={[styles.modeBadge, mode === 'demo' ? styles.modeBadgeDemo : styles.modeBadgeLive]}>
              <Text style={styles.modeBadgeText}>{mode === 'demo' ? 'Demo' : 'Live'}</Text>
            </View>
          </View>
          <TouchableOpacity>
            <Image source={images.icons.profile} style={[
              styles.profileIcon,
              isTablet && styles.iconTablet,
            ]} />
          </TouchableOpacity>
        </View>

        {/* 平板横屏：左右分栏布局 */}
        {useTabletLayout ? (
          <TabletSplitView
            leftPanel={renderEditContent()}
            rightPanel={renderPreviewPanel()}
            leftWidth={0.55}
            gap={16}
            style={{ flex: 1 }}
          />
        ) : (
          renderEditContent()
        )}

        <View style={[
          styles.bottomBar,
          useTabletLayout && styles.bottomBarTablet,
        ]}>
          <GradientButton
            onPress={handleGenerate}
            style={[
              styles.generateButton,
              useTabletLayout && styles.generateButtonTablet,
            ]}
            disabled={isSubmitting}
          >
            <Text
              style={[
                styles.generateButtonText,
                isSubmitting && styles.generateButtonTextDisabled,
                isTablet && styles.generateButtonTextTablet,
              ]}
            >
              {isSubmitting ? '正在生成...' : '生成预览'}
            </Text>
          </GradientButton>
        </View>
      </SafeAreaView>
      
      {/* 🔥 素材详情弹窗 */}
      <Modal
        visible={materialDetailVisible}
        transparent
        animationType="slide"
        onRequestClose={handleCloseMaterialDetail}
      >
        <TouchableOpacity 
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={handleCloseMaterialDetail}
        >
          <View style={styles.modalContainer} onStartShouldSetResponder={() => true}>
            <View style={styles.modalContent}>
              {/* 弹窗标题栏 */}
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>素材详情</Text>
                <TouchableOpacity onPress={handleCloseMaterialDetail}>
                  <Text style={styles.modalCloseButton}>✕</Text>
                </TouchableOpacity>
              </View>
              
              {/* MaterialCard 内容 */}
              {selectedMaterial && (
                <ScrollView showsVerticalScrollIndicator={false}>
                  <MaterialCard
                    material={selectedMaterial}
                    onUpload={() => {
                      // 查找 componentId（假设第一个 media-uploader）
                      const componentId = findMediaUploaderComponentId();
                      if (componentId) {
                        handleUploadMaterial(selectedMaterial, componentId);
                      }
                    }}
                    onGenerate={() => {
                      const componentId = findMediaUploaderComponentId();
                      if (componentId) {
                        handleGenerateSingleMaterial(selectedMaterial, componentId);
                      }
                    }}
                    onRemoveBackground={() => {
                      const componentId = findMediaUploaderComponentId();
                      if (componentId) {
                        handleRemoveBackground(selectedMaterial, componentId);
                      }
                    }}
                    onToggleEnabled={() => {
                      const componentId = findMediaUploaderComponentId();
                      if (componentId) {
                        handleToggleMaterialEnabled(selectedMaterial, componentId);
                      }
                    }}
                    isGenerating={generatingMaterialIds.has(selectedMaterial.id)}
                  />
                </ScrollView>
              )}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>
    </GradientBackground>
  );
  
  // ============================================================================
  // 辅助函数：查找 media-uploader 组件ID
  // ============================================================================
  function findMediaUploaderComponentId(): string | null {
    for (const section of layoutConfig.sections) {
      for (const component of section.components) {
        if (component.type === 'media-uploader') {
          return component.id;
        }
      }
    }
    return null;
  }
};

const initializeState = (config: DynamicLayoutConfig): Record<string, any> => {
  const initialState: Record<string, any> = {};
  const { bindings } = usePreviewStore.getState();

  config.sections.forEach(section => {
    section.components.forEach(component => {
      switch (component.type) {
        case 'chip-group': {
          const defaults = component.defaultValue ? [...component.defaultValue] : [];
          initialState[component.id] = component.multiple ? defaults : defaults.slice(0, 1);
          break;
        }
        case 'color-palette': {
          initialState[component.id] =
            component.defaultOptionId ?? component.options?.[0]?.id ?? null;
          break;
        }
        case 'slider-group': {
          const sliderDefaults = component.sliders.reduce<Record<string, number>>((acc, slider) => {
            acc[slider.id] = slider.defaultValue ?? slider.min;
            return acc;
          }, {});
          initialState[component.id] = sliderDefaults;
          break;
        }
        case 'ratio-selector': {
          initialState[component.id] =
            component.defaultOptionId ?? component.options?.[0]?.id ?? null;
          break;
        }
        case 'toggle-list': {
          const toggles = component.options
            .filter(option => option.defaultActive)
            .map(option => option.id);
          initialState[component.id] = toggles;
          break;
        }
        case 'text-area': {
          const bindingKey = component.id;
          const binding = bindings[bindingKey];
          if (binding) {
            const override = binding.canvasValue ?? binding.lastSyncedValue;
            if (typeof override === 'string') {
              initialState[component.id] = override;
              break;
            }
          }
          initialState[component.id] = component.defaultValue ?? '';
          break;
        }
        case 'media-uploader': {
          const slotBindings = Object.values(bindings).filter(
            binding => binding.componentId === component.id,
          );

          if (slotBindings.length > 0) {
            const slotMap = new Map<string, MediaUploaderSlotState>();
            slotBindings.forEach(binding => {
              if (!binding.slotId) {
                return;
              }
              const override = (binding.canvasValue ??
                binding.lastSyncedValue) as MediaUploaderSlotState | undefined;
              if (override) {
                slotMap.set(binding.slotId, {
                  ...override,
                  id: override.id ?? binding.slotId,
                  label: override.label ?? binding.label ?? binding.slotId,
                });
              }
            });

            const orderedSlots: MediaUploaderSlotState[] = [];
            component.slots?.forEach(slot => {
              const override = slotMap.get(slot.id);
              if (override) {
                orderedSlots.push(override);
              } else {
                orderedSlots.push({
                  id: slot.id,
                  label: slot.label,
                  enabled: slot.defaultEnabled ?? true,
                  uri: slot.defaultUri ?? null,
                  custom: false,
                  metadata: slot.metadata ?? {},  // 🔥 保留 metadata
                });
              }
              slotMap.delete(slot.id);
            });

            if (slotMap.size > 0) {
              slotMap.forEach(remaining => {
                orderedSlots.push({
                  id: remaining.id,
                  label: remaining.label,
                  enabled: remaining.enabled ?? true,
                  uri: remaining.uri ?? null,
                  custom: remaining.custom ?? true,
                });
              });
            }

            initialState[component.id] = orderedSlots;
          } else {
            const slots =
              component.slots?.map(slot => ({
                id: slot.id,
                label: slot.label,
                enabled: slot.defaultEnabled ?? true,
                uri: slot.defaultUri ?? null,
                custom: false,
                metadata: slot.metadata ?? {},  // 🔥 保留 metadata（包含 prompt 等信息）
              })) ?? [];
            initialState[component.id] = slots;
          }
          break;
        }
        default:
          break;
      }
    });
  });

  return initialState;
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
    paddingVertical: 12,
    marginTop: 20,
  },
  backIcon: {
    width: 24,
    height: 24,
    tintColor: '#000',
  },
  navTitleWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  navTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
  },
  modeBadge: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 8,
  },
  modeBadgeDemo: {
    backgroundColor: '#EFE8FF',
  },
  modeBadgeLive: {
    backgroundColor: '#E2F6F0',
  },
  modeBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#4A4A4A',
  },
  profileIcon: {
    width: 24,
    height: 24,
    tintColor: '#000',
    opacity: 0.6,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F1F1F',
  },
  summaryAction: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  summaryActionText: {
    fontSize: 12,
    color: '#5A4DD8',
    fontWeight: '500',
  },
  summaryDescription: {
    fontSize: 13,
    color: '#5B5B5B',
    lineHeight: 20,
    marginBottom: 12,
  },
  selectedOptionsSection: {
    marginBottom: 12,
  },
  selectedOptionBlock: {
    marginBottom: 12,
  },
  selectedOptionTitle: {
    fontSize: 13,
    color: '#3F3F3F',
    marginBottom: 6,
    fontWeight: '500',
  },
  selectedOptionTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  selectedOptionTag: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: '#F1EEFF',
    marginHorizontal: 4,
    marginBottom: 8,
  },
  selectedOptionTagText: {
    fontSize: 12,
    color: '#5746D6',
    fontWeight: '500',
  },
  promptContainer: {
    marginTop: 12,
    backgroundColor: '#F7F5FF',
    borderRadius: 12,
    padding: 12,
  },
  promptLabel: {
    fontSize: 12,
    color: '#5A4DD8',
    marginBottom: 6,
    fontWeight: '500',
  },
  promptContent: {
    fontSize: 13,
    color: '#3A3A3A',
    lineHeight: 20,
  },
  chatHistoryContainer: {
    marginTop: 12,
  },
  chatHistoryBox: {
    marginTop: 8,
    backgroundColor: '#F8F8FA',
    borderRadius: 12,
    padding: 12,
  },
  chatHistoryText: {
    fontSize: 12,
    color: '#4C4C4C',
    lineHeight: 18,
  },
  bottomBar: {
    paddingHorizontal: 16,
    paddingBottom: 28,
    paddingTop: 12,
  },
  generateButton: {},
  generateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  generateButtonTextDisabled: {
    color: '#E0E0E0',
  },
  // 🔥 素材详情弹窗样式
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: 'transparent',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
    paddingBottom: 32,
    paddingHorizontal: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  modalCloseButton: {
    fontSize: 28,
    color: '#9CA3AF',
    fontWeight: '300',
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
  scrollContentTablet: {
    paddingHorizontal: 20,
  },
  bottomBarTablet: {
    paddingHorizontal: 24,
  },
  generateButtonTablet: {
    paddingVertical: 16,
  },
  generateButtonTextTablet: {
    fontSize: 18,
  },
});

export default EditScreen;
