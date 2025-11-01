import React, { useCallback, useEffect, useRef, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  StatusBar,
  Animated,
  Alert,
  Dimensions,
} from 'react-native';
import axios from 'axios';
import GradientBackground from '../components/GradientBackground';
import { usePreviewStore } from '../store/usePreviewStore';
import { 
  LayerGenerationPlan, 
  LayerGenerationTask,
  createLayerFromPlan,
  parseAspectRatio,
  sortLayersByOrder,
} from '../utils/layerGeneration';
import { PreviewImageLayer } from '../types/preview';
import { LIVE_SERVER_BASE_URL } from '../config/api';
import { images } from '../assets/images';
import { logApiRequest, logApiResponse, logApiError } from '../utils/apiLogger';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import PlaybackService from '../services/PlaybackService';
import SessionRecorder from '../utils/sessionRecorder';

interface GenerationPipelineParams {
  promptForLLM: string;
  payload: {
    mode: string;
    generatedPrompt?: string;
    uiState: Record<string, any>;
    layoutMeta?: Record<string, any>;
    selectedOptionsFromChat?: Record<string, string[]>;
    chatHistory?: string;
  };
}

interface StableDiffusionPrompts {
  positive: string;
  negative: string;
  raw: string;
}

const parseStableDiffusionPrompts = (text: string): StableDiffusionPrompts => {
  if (!text || typeof text !== 'string') {
    return { positive: '', negative: '', raw: '' };
  }

  const positiveMatch = text.match(/Positive Prompt:\s*([\s\S]*?)(?:Negative Prompt:|$)/i);
  const negativeMatch = text.match(/Negative Prompt:\s*([\s\S]*)/i);

  const positive = (positiveMatch?.[1] ?? text).trim();
  const negative = (negativeMatch?.[1] ?? '').trim();

  return {
    positive,
    negative,
    raw: text.trim(),
  };
};

const LoadingScreen = ({ navigation, route }: any) => {
  const params = route?.params ?? {};
  const destination = params.destination || 'ChatScreen';
  const duration = typeof params.duration === 'number' ? params.duration : 5000;
  const destinationParams = params.destinationParams;
  const autoNavigate = params.autoNavigate ?? true;
  const pipeline: GenerationPipelineParams | undefined = params.pipeline;
  const layerPlan: LayerGenerationPlan | undefined = params.layerPlan;
  const originalPayload = params.originalPayload;
  const compositionMode = params.compositionMode || false;
  const materialsData = params.materialsData || [];
  const playbackMode = params.playbackMode || false;

  const [statusText, setStatusText] = useState<string>(
    params.statusText ?? '正在为您的创意生成专属界面',
  );
  const [progress, setProgress] = useState<number>(0);
  
  const { isTablet, isLandscape } = useResponsiveLayout();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const dotAnim1 = useRef(new Animated.Value(0)).current;
  const dotAnim2 = useRef(new Animated.Value(0)).current;
  const dotAnim3 = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const hasTriggeredPipeline = useRef(false);

  const startAnimations = useCallback(
    (totalDuration: number) => {
      const safeTotalDuration = Math.max(totalDuration, 2500);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]).start();

      const dotAnimation = () => {
        Animated.sequence([
          Animated.timing(dotAnim1, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(dotAnim2, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(dotAnim3, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.parallel([
            Animated.timing(dotAnim1, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.timing(dotAnim2, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }),
            Animated.timing(dotAnim3, {
              toValue: 0,
              duration: 300,
              useNativeDriver: true,
            }),
          ]),
        ]).start(() => dotAnimation());
      };

      setTimeout(dotAnimation, 1000);

      const animationDelay = 1500;
      const progressDuration = Math.max(safeTotalDuration - animationDelay, 1000);

      setTimeout(() => {
        Animated.timing(progressAnim, {
          toValue: 1,
          duration: progressDuration,
          useNativeDriver: false,
        }).start();
      }, 1500);
    },
    [dotAnim1, dotAnim2, dotAnim3, fadeAnim, progressAnim, scaleAnim],
  );

  useEffect(() => {
    // 启动动画序列
    const animationDuration = autoNavigate ? duration : 6000;
    startAnimations(animationDuration);

    if (!autoNavigate) {
      return;
    }

    const timer = setTimeout(() => {
      navigation.replace(destination, destinationParams);
    }, duration);

    return () => clearTimeout(timer);
  }, [autoNavigate, destination, destinationParams, duration, navigation, startAnimations]);

  useEffect(() => {
    if (!pipeline || hasTriggeredPipeline.current) {
      return;
    }
    hasTriggeredPipeline.current = true;

    const runPipeline = async () => {
      try {
        setStatusText('正在整合创意意图，生成专业提示词…');
        
        const generateTextUrl = `${LIVE_SERVER_BASE_URL}/generate-text`;
        const generateTextParams = { prompt: pipeline.promptForLLM };
        logApiRequest('generate-text', generateTextUrl, generateTextParams);
        
        const textResponse = await axios.post(generateTextUrl, generateTextParams);
        
        logApiResponse('generate-text', textResponse.status, textResponse.data);
        const stablePrompt: string | undefined = textResponse.data?.text_response;
        if (!stablePrompt) {
          throw new Error('模型未返回有效的提示词。');
        }

        const prompts = parseStableDiffusionPrompts(stablePrompt);
        if (!prompts.positive) {
          throw new Error('无法从模型输出中识别正向提示词。');
        }

        setStatusText('正在调用文生图接口，生成预览图像…');
        
        const generateImageUrl = `${LIVE_SERVER_BASE_URL}/generate-image`;
        const generateImageParams = { prompt: prompts.positive };
        logApiRequest('generate-image', generateImageUrl, generateImageParams);
        
        const imageResponse = await axios.post(generateImageUrl, generateImageParams);
        
        logApiResponse('generate-image', imageResponse.status, imageResponse.data);
        const imageBase64: string | undefined = imageResponse.data?.image_base64;
        if (!imageBase64) {
          const apiError: string | undefined = imageResponse.data?.error;
          throw new Error(apiError || '文生图接口未返回图像数据。');
        }

        const previewStore = usePreviewStore.getState();
        previewStore.setPrompts(prompts);
        if (pipeline?.payload?.uiState) {
          previewStore.syncUiState(pipeline.payload.uiState, { source: 'generation' });
        }
        previewStore.setGenerationContext(pipeline?.payload);
        previewStore.setBaseImage(imageBase64);
        previewStore.markBindingsSynced(undefined, { timestamp: Date.now() });

        setStatusText('生成完成，正在打开预览…');
        navigation.replace('PreviewScreen', {
          stableDiffusionPrompt: prompts,
          imageBase64,
          generationContext: pipeline.payload,
        });
      } catch (error: unknown) {
        console.error('Generation pipeline failed:', error);
        
        // 记录API错误
        if (axios.isAxiosError(error)) {
          logApiError('generate-text/generate-image', error);
        }
        
        let message = '生成过程中出现未知错误，请稍后重试。';
        if (axios.isAxiosError(error)) {
          message =
            (error.response?.data?.error as string | undefined) ??
            error.message ??
            message;
        } else if (error instanceof Error && error.message) {
          message = error.message;
        }

        setStatusText('生成失败，请返回编辑页重试。');
        Alert.alert('生成失败', message, [
          {
            text: '返回编辑页',
            onPress: () => navigation.goBack(),
          },
        ]);
      }
    };

    runPipeline();
  }, [navigation, pipeline]);

  // 新增：处理分层生成流程
  useEffect(() => {
    if (!layerPlan || hasTriggeredPipeline.current) {
      return;
    }
    hasTriggeredPipeline.current = true;

    const runLayeredGeneration = async () => {
      try {
        console.log('\n🎨 开始分层生成流程');
        console.log(`预计生成 ${layerPlan.estimated_layers} 个图层`);
        console.log('原始 payload:', JSON.stringify(originalPayload, null, 2));

        // 获取画布尺寸
        const screenWidth = Dimensions.get('window').width;
        
        // 安全获取画幅比例
        let aspectRatio = '3:4'; // 默认值
        if (originalPayload && originalPayload.uiState && originalPayload.uiState.aspect_ratio) {
          aspectRatio = originalPayload.uiState.aspect_ratio;
        }
        
        const aspectRatioValue = parseAspectRatio(aspectRatio);
        const canvasWidth = screenWidth;
        const canvasHeight = canvasWidth * aspectRatioValue;

        console.log(`画布尺寸: ${canvasWidth}x${canvasHeight} (${aspectRatio})`);

        // 按顺序排序图层任务
        const sortedTasks = sortLayersByOrder(layerPlan.layer_plan.filter(task => task.enabled));
        const totalLayers = sortedTasks.length;

        const generatedLayers: PreviewImageLayer[] = [];
        let backgroundImageUri: string | null = null;

        // 逐个生成图层
        for (let i = 0; i < totalLayers; i++) {
          const task = sortedTasks[i];
          const progressPercent = Math.round(((i + 1) / totalLayers) * 100);

          setStatusText(`正在生成 ${task.layer_name}... (${i + 1}/${totalLayers})`);
          setProgress((i + 1) / totalLayers);

          console.log(`\n[${i + 1}/${totalLayers}] 生成图层: ${task.layer_name}`);
          console.log(`  类型: ${task.layer_type}`);
          console.log(`  位置: (${task.placement.x}, ${task.placement.y})`);
          console.log(`  提示词: ${task.prompt.substring(0, 80)}...`);

          // 更新进度动画
          Animated.timing(progressAnim, {
            toValue: (i + 1) / totalLayers,
            duration: 300,
            useNativeDriver: false,
          }).start();

          try {
            // 根据图层类型设置不同的生成尺寸
            let imageSize = '512x512'; // 默认：小尺寸（主体、装饰层）
            
            if (task.layer_type === 'background') {
              // 背景层：使用画幅比例对应的尺寸
              if (aspectRatio === '3:4') {
                imageSize = '768x1024';
              } else if (aspectRatio === '16:9') {
                imageSize = '1024x576';
              } else if (aspectRatio === '1:1') {
                imageSize = '1024x1024';
              } else {
                imageSize = '768x1024'; // 默认竖版
              }
            } else {
              // 主体层和装饰层：统一使用 512x512 小尺寸
              imageSize = '512x512';
            }
            
            console.log(`  图层尺寸: ${imageSize}`);
            
            // 调用基础生图接口
            const layerGenerateUrl = `${LIVE_SERVER_BASE_URL}/generate-image`;
            const layerGenerateParams = {
              prompt: task.prompt,
              image_size: imageSize,  // 使用计算出的尺寸
            };
            logApiRequest('generate-image (layer)', layerGenerateUrl, layerGenerateParams);
            
            const imageResponse = await axios.post(
              layerGenerateUrl,
              layerGenerateParams,
              {
                timeout: 90000, // 90 秒超时
              }
            );
            
            logApiResponse('generate-image (layer)', imageResponse.status, imageResponse.data);
            let imageBase64: string | undefined = imageResponse.data?.image_base64;
            if (!imageBase64) {
              throw new Error(`图层 ${task.layer_name} 生成失败：未返回图像数据`);
            }

            console.log(`  ✅ 生成成功，base64 长度: ${imageBase64.length}`);

            // 🎨 关键步骤：对非背景图层进行背景移除
            if (task.layer_type !== 'background' && task.generation_params?.needs_transparent_bg) {
              console.log(`  🔄 开始移除背景（${task.layer_name}）...`);
              setStatusText(`正在处理 ${task.layer_name} 的透明背景... (${i + 1}/${totalLayers})`);
              
              try {
                const removeBgUrl = `${LIVE_SERVER_BASE_URL}/remove-background`;
                const removeBgParams = { image_base64: imageBase64 };
                logApiRequest('remove-background (layer)', removeBgUrl, removeBgParams);
                
                const removeBgResponse = await axios.post(
                  removeBgUrl,
                  removeBgParams,
                  {
                    timeout: 60000, // 60 秒超时（抠图可能需要时间）
                  }
                );
                
                logApiResponse('remove-background (layer)', removeBgResponse.status, removeBgResponse.data);
                const transparentImageBase64 = removeBgResponse.data?.image_base64;
                if (transparentImageBase64) {
                  imageBase64 = transparentImageBase64;
                  console.log(`  ✅ 背景移除完成，新 base64 长度: ${transparentImageBase64.length}`);
                  
                  // 检查是否有警告（例如 rembg 未安装）
                  if (removeBgResponse.data?.warning) {
                    console.warn(`  ⚠️ 抠图警告: ${removeBgResponse.data.warning}`);
                  }
                } else {
                  console.warn(`  ⚠️ 背景移除失败，使用原图`);
                }
              } catch (removeBgError: any) {
                console.error(`  ❌ 背景移除失败:`, removeBgError.message);
                console.warn(`  ⚠️ 继续使用原图（带背景）`);
                // 不抛出错误，继续使用原图
              }
            }

            // 转换为完整的 data URI 格式
            if (!imageBase64) {
              throw new Error(`图层 ${task.layer_name} 生成失败：未返回图像数据`);
            }
            
            const imageDataUri = imageBase64.startsWith('data:')
              ? imageBase64
              : `data:image/png;base64,${imageBase64}`;

            console.log(`  📸 Data URI 前缀: ${imageDataUri.substring(0, 50)}...`);

            // 创建图层对象
            const layer = createLayerFromPlan(
              task,
              imageDataUri,  // 使用完整的 data URI
              canvasWidth,
              canvasHeight
            );

            generatedLayers.push(layer);

            // 如果是背景层，保存用于设置背景
            if (task.layer_type === 'background') {
              backgroundImageUri = imageDataUri;  // 使用完整的 data URI
            }

          } catch (error: any) {
            console.error(`  ❌ 图层 ${task.layer_name} 生成失败:`, error.message);
            console.error('  错误详情:', error);
            
            // 注意：不弹出 Alert，避免阻塞流程
            console.warn(`跳过图层 ${task.layer_name}，继续生成下一个图层`);
          }
        }

        if (generatedLayers.length === 0) {
          throw new Error('所有图层生成失败，请重试。');
        }

        console.log(`\n✅ 分层生成完成，共生成 ${generatedLayers.length} 个图层`);
        
        // 打印每个图层的详细信息
        generatedLayers.forEach((layer, index) => {
          console.log(`\n图层 ${index + 1}:`);
          console.log(`  ID: ${layer.id}`);
          console.log(`  名称: ${layer.name}`);
          console.log(`  类型: ${layer.metadata?.layerType}`);
          console.log(`  URI 长度: ${layer.uri?.length || 0} 字符`);
          console.log(`  位置: (${layer.transform.x}, ${layer.transform.y})`);
          console.log(`  缩放: ${layer.transform.scale}`);
          console.log(`  zIndex: ${layer.zIndex}`);
        });

        // 更新 PreviewStore
        const previewStore = usePreviewStore.getState();

        // 设置背景
        if (backgroundImageUri) {
          console.log(`\n📸 设置背景图片，URI 长度: ${backgroundImageUri.length} 字符`);
          console.log(`   URI 前缀: ${backgroundImageUri.substring(0, 50)}...`);
          
          previewStore.setBackground({
            mode: 'image',
            imageUri: backgroundImageUri,
            color: '#FFFFFF',
            fitMode: 'cover',
            opacity: 1.0,
            blurRadius: 0,
            metadata: {
              source: 'generated',
              timestamp: Date.now(),
            },
          });
          console.log('✅ 背景层已设置');
        } else {
          console.warn('⚠️ 没有背景图片 URI！');
        }

        // 设置其他图层（非背景层）
        const nonBackgroundLayers = generatedLayers.filter(
          layer => layer.metadata?.layerType !== 'background'
        );
        
        console.log(`\n🎨 准备添加 ${nonBackgroundLayers.length} 个非背景图层`);
        
        if (nonBackgroundLayers.length > 0) {
          nonBackgroundLayers.forEach((layer, index) => {
            console.log(`  图层 ${index + 1}: ${layer.name} (${layer.metadata?.layerType})`);
          });
          
          // 直接更新 Zustand store 的 layers 数组
          usePreviewStore.setState({ layers: nonBackgroundLayers });
          console.log(`✅ 已添加 ${nonBackgroundLayers.length} 个图层到 Store`);
          
          // 验证是否保存成功
          const currentLayers = usePreviewStore.getState().layers;
          console.log(`\n🔍 验证 Store 中的图层数量: ${currentLayers.length}`);
        } else {
          console.warn('⚠️ 没有非背景图层！');
        }

        // 保存生成上下文
        if (originalPayload) {
          previewStore.setGenerationContext(originalPayload);
        }

        // 设置提示词（使用第一个主体层的提示词）
        const mainSubject = sortedTasks.find(t => t.layer_type === 'subject');
        if (mainSubject) {
          previewStore.setPrompts({
            positive: mainSubject.prompt,
            negative: '',
            raw: mainSubject.prompt,
          });
        }

        setStatusText('生成完成，正在打开预览...');

        // 导航到 PreviewScreen
        console.log('\n🚀 准备导航到 PreviewScreen...');
        console.log(`   传递参数: layerCount=${generatedLayers.length}, generationMethod=layered`);
        
        setTimeout(() => {
          console.log('📍 执行导航到 PreviewScreen');
          navigation.replace('PreviewScreen', {
            layerCount: generatedLayers.length,
            generationMethod: 'layered',
            generationContext: originalPayload,
            skipSnapshot: true,  // ← 关键：告诉 PreviewScreen 不要加载快照
          });
        }, 500);

      } catch (error: any) {
        console.error('分层生成流程失败:', error);
        
        // 记录API错误
        if (axios.isAxiosError(error)) {
          logApiError('layered-generation', error);
        }

        let message = '分层生成过程中出现错误，请稍后重试。';
        if (axios.isAxiosError(error)) {
          message = error.response?.data?.error || error.message || message;
        } else if (error instanceof Error && error.message) {
          message = error.message;
        }

        setStatusText('生成失败，请返回编辑页重试。');
        Alert.alert('分层生成失败', message, [
          {
            text: '返回编辑页',
            onPress: () => navigation.goBack(),
          },
        ]);
      }
    };

    runLayeredGeneration();
  }, [navigation, layerPlan, originalPayload, progressAnim]);

  // 🔥 新增：组装模式 - 只生成背景 + 组装素材
  useEffect(() => {
    if (!compositionMode || hasTriggeredPipeline.current) {
      return;
    }
    hasTriggeredPipeline.current = true;

    const runCompositionGeneration = async () => {
      try {
        // 回放模式：使用 PlaybackService 的数据
        if (playbackMode && PlaybackService.hasActiveSession()) {
          console.log('\n🎬 [OFFLINE] Using playback data for material generation');
          await PlaybackService.simulateLoading(1500, 2000);
          
          const materialData = PlaybackService.getMaterialGenerationData();
          const previewData = PlaybackService.getPreviewData();
          
          if (!materialData || !previewData) {
            throw new Error('No material/preview data available in playback session');
          }
          
          setStatusText('正在加载预览...');
          setProgress(1.0);
          
          // 导航到 PreviewScreen
          navigation.replace('PreviewScreen', {
            layers: previewData.layers,
            background: previewData.background,
            generationContext: previewData.generationContext,
            playbackMode: true,
          });
          
          return;
        }
        
        // 在线模式：正常流程
        console.log('\n🎨 开始组装模式生成');
        console.log(`素材数量: ${materialsData.length}`);
        
        // 计算画布尺寸
        const screenWidth = Dimensions.get('window').width;
        const aspectRatio = originalPayload?.uiState?.['aspect-ratio'] || '3:4';
        const aspectRatioValue = parseAspectRatio(aspectRatio);
        const canvasWidth = screenWidth;
        const canvasHeight = canvasWidth * aspectRatioValue;
        
        console.log(`画布尺寸: ${canvasWidth}x${canvasHeight} (${aspectRatio})`);
        
        // ====================================
        // Step 1: 生成背景图（如果背景层未准备好）
        // ====================================
        setStatusText('正在检查背景素材...');
        setProgress(0.2);
        
        const backgroundTask = layerPlan?.layer_plan.find(
          t => t.layer_type === 'background'
        );
        const backgroundMaterial = materialsData.find(
          (m: any) => m.layerType === 'background'
        );
        
        let backgroundImageUri: string | null = backgroundMaterial?.uri || null;
        
        // 如果背景素材没有准备好，生成一个
        if (!backgroundImageUri && backgroundTask) {
          console.log('🖼️ 背景层未准备，开始生成...');
          setStatusText('正在生成背景图...');
          
          const imageSize = '768x1024';
          const bgGenerateUrl = `${LIVE_SERVER_BASE_URL}/generate-image`;
          const bgGenerateParams = {
            prompt: backgroundTask.prompt,
            image_size: imageSize,
          };
          logApiRequest('generate-image (background)', bgGenerateUrl, bgGenerateParams);
          
          const response = await axios.post(bgGenerateUrl, bgGenerateParams, {
            timeout: 120000,
          });
          
          logApiResponse('generate-image (background)', response.status, response.data);
          const imageBase64 = response.data.image_base64;
          backgroundImageUri = imageBase64.startsWith('data:')
            ? imageBase64
            : `data:image/png;base64,${imageBase64}`;
          
          console.log('✅ 背景层生成完成');
        } else if (backgroundImageUri) {
          console.log('✅ 背景层已准备好');
          setStatusText('背景素材已准备，跳过生成');
        }
        
        setProgress(0.5);
        
        // ====================================
        // Step 2: 收集所有启用的素材
        // ====================================
        setStatusText('正在收集已准备的素材...');
        
        const enabledMaterials = materialsData.filter(
          (m: any) => m.enabled && (m.imageSource || m.uri) && m.layerType !== 'background'
        );
        
        console.log(`\n📦 收集启用的素材: ${enabledMaterials.length} 个`);
        enabledMaterials.forEach((m: any, i: number) => {
          const sourceText = m.source === 'uploaded' ? '用户上传' : 'AI生成';
          const bgText = m.hasTransparentBg ? '已抠图' : '带背景';
          console.log(`   - [${i + 1}] ${m.layerName} (${sourceText}, ${bgText})`);
        });
        
        setProgress(0.7);
        
        // ====================================
        // Step 2.5: 可选 - 对未抠图的素材进行抠图
        // ====================================
        const needsRemoveBg = enabledMaterials.filter(
          (m: any) => !m.hasTransparentBg && m.layerType !== 'background'
        );
        
        if (needsRemoveBg.length > 0) {
          console.log(`\n✂️ 检测到 ${needsRemoveBg.length} 个素材需要抠图`);
          
          // 可配置：是否自动抠图
          const autoRemoveBackground = false;  // 设为 true 则自动抠图
          
          if (autoRemoveBackground) {
            for (let i = 0; i < needsRemoveBg.length; i++) {
              const material = needsRemoveBg[i];
              setStatusText(`正在处理 ${material.layerName} 的透明背景...`);
              setProgress(0.7 + (i / needsRemoveBg.length) * 0.15);
              
              try {
                console.log(`   ✂️ 抠图: ${material.layerName}`);
                
                const base64Data = material.uri.includes(',')
                  ? material.uri.split(',')[1]
                  : material.uri;
                
                const removeBgUrl = `${LIVE_SERVER_BASE_URL}/remove-background`;
                const removeBgParams = { image_base64: base64Data };
                logApiRequest('remove-background (composition)', removeBgUrl, removeBgParams);
                
                const response = await axios.post(removeBgUrl, removeBgParams, {
                  timeout: 60000,
                });
                
                logApiResponse('remove-background (composition)', response.status, response.data);
                const transparentBase64 = response.data?.image_base64;
                if (transparentBase64) {
                  material.uri = transparentBase64.startsWith('data:')
                    ? transparentBase64
                    : `data:image/png;base64,${transparentBase64}`;
                  material.hasTransparentBg = true;
                  
                  console.log(`   ✅ ${material.layerName} 抠图完成`);
                } else {
                  console.warn(`   ⚠️ ${material.layerName} 抠图失败，使用原图`);
                }
              } catch (error: any) {
                console.error(`   ❌ ${material.layerName} 抠图失败:`, error.message);
                // 继续使用原图
              }
            }
          } else {
            console.log('⏭️  跳过自动抠图（autoRemoveBackground = false）');
          }
        }
        
        setProgress(0.85);
        
        // ====================================
        // Step 3: 使用默认布局创建图层 ⭐
        // ====================================
        setStatusText('正在组装画布...');
        
        const { autoLayoutLayers } = await import('../utils/autoLayout');
        
        // 📍 使用默认布局（左上角）
        const layoutResults = autoLayoutLayers(
          enabledMaterials,
          layerPlan?.layer_plan || [],
          {
            canvasWidth,
            canvasHeight,
            aspectRatio,
          },
          'default'  // 📍 使用默认布局策略
        );
        
        console.log('\n📐 布局计算完成');
        
        // 创建图层对象
        const allLayers: PreviewImageLayer[] = [];
        
        for (let i = 0; i < enabledMaterials.length; i++) {
          const material = enabledMaterials[i];
          const layout = layoutResults[i];
          const task = layerPlan?.layer_plan.find(t => t.layer_id === material.layerId);
          
          if (!task) {
            console.warn(`⚠️ 未找到图层任务: ${material.layerId}`);
            continue;
          }
          
          // 创建图层对象
          const layer: PreviewImageLayer = {
            id: material.layerId,
            type: 'image',
            name: material.layerName,
            uri: material.uri,
            sourceType: material.source === 'uploaded' ? 'uploaded' : 'generated',
            locked: false,
            hidden: false,
            opacity: 1.0,
            zIndex: layout.zIndex,
            
            // 🔥 应用布局结果
            transform: {
              x: layout.position.x,
              y: layout.position.y,
              scale: layout.scale,
              rotation: 0,
            },
            
            createdAt: Date.now(),
            updatedAt: Date.now(),
            
            metadata: {
              layerType: task.layer_type,
              materialSource: material.source,
              hasTransparentBg: material.hasTransparentBg,
              originalPrompt: task.prompt,
              layoutStrategy: 'default',
              
              // 保存相对坐标
              relativePosition: {
                x: layout.position.x / canvasWidth,
                y: layout.position.y / canvasHeight,
              },
              
              // 保存AI建议的位置（供未来参考）
              aiSuggestedPosition: task.placement,
            },
          };
          
          allLayers.push(layer);
          
          console.log(`   ✅ 图层 ${i + 1}: ${material.layerName}`);
        }
        
        console.log(`\n✅ 组装完成，共 ${allLayers.length} 个图层`);
        
        setProgress(0.95);
        
        // ====================================
        // Step 4: 更新 PreviewStore
        // ====================================
        setStatusText('正在准备预览...');
        
        const previewStore = usePreviewStore.getState();
        
        // 设置背景
        if (backgroundImageUri) {
          console.log('🖼️ 设置背景图');
          previewStore.setBackground({
            mode: 'image',
            imageUri: backgroundImageUri,
            fitMode: 'cover',
            opacity: 1.0,
            metadata: {
              source: backgroundMaterial?.source === 'uploaded' ? 'device' : 'generated',
              timestamp: Date.now(),
            },
          });
        }
        
        // 设置图层
        usePreviewStore.setState({ layers: allLayers });
        
        // 保存生成上下文
        if (originalPayload) {
          previewStore.setGenerationContext(originalPayload);
        }
        
        setProgress(1.0);
        setStatusText('完成！');
        
        console.log('✅ PreviewStore 更新完成');
        console.log(`   背景: ${backgroundImageUri ? '已设置' : '无'}`);
        console.log(`   图层: ${allLayers.length} 个`);
        
        // 记录素材生成步骤（在线模式）
        if (!playbackMode && SessionRecorder.isRecording()) {
          const fallbackPlan: LayerGenerationPlan = {
            estimated_layers: 0,
            estimated_time_seconds: 0,
            layer_plan: [],
          };
          SessionRecorder.recordMaterialGeneration(
            true,
            layerPlan || fallbackPlan,
            materialsData,
            originalPayload
          );
        }
        
        // ====================================
        // Step 5: 导航到 PreviewScreen
        // ====================================
        setTimeout(() => {
          console.log('🚀 导航到 PreviewScreen');
          navigation.replace('PreviewScreen', {
            layerCount: allLayers.length,
            generationMethod: 'composed',
            layoutStrategy: 'default',
            skipSnapshot: true,
            playbackMode: false,
          });
        }, 500);
        
      } catch (error: any) {
        console.error('❌ 组装失败:', error);
        
        // 记录API错误
        if (axios.isAxiosError(error)) {
          logApiError('composition-mode', error);
        }
        
        let message = '组装画布时出错，请返回重试。';
        if (axios.isAxiosError(error)) {
          message = error.response?.data?.error || error.message || message;
        } else if (error instanceof Error) {
          message = error.message;
        }
        
        setStatusText('组装失败');
        Alert.alert('组装失败', message, [
          {
            text: '返回编辑页',
            onPress: () => navigation.goBack(),
          },
        ]);
      }
    };

    runCompositionGeneration();
  }, [compositionMode, materialsData, layerPlan, originalPayload, navigation, progressAnim]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <GradientBackground style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#F1F0FF" />
        
        <Animated.View 
          style={[
            styles.loadingContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }]
            }
          ]}
        >

          {/* 加载文字 */}
          <Text style={[
            styles.loadingTitle,
            isTablet && styles.loadingTitleTablet,
          ]}>LiteDraw AI</Text>
          <Text style={[
            styles.loadingSubtitle,
            isTablet && styles.loadingSubtitleTablet,
          ]}>{statusText}</Text>

          {/* 动态点点 */}
          <View style={styles.dotsContainer}>
            <Animated.View 
              style={[
                styles.dot,
                {
                  opacity: dotAnim1,
                  transform: [{ scale: dotAnim1 }]
                }
              ]} 
            />
            <Animated.View 
              style={[
                styles.dot,
                {
                  opacity: dotAnim2,
                  transform: [{ scale: dotAnim2 }]
                }
              ]} 
            />
            <Animated.View 
              style={[
                styles.dot,
                {
                  opacity: dotAnim3,
                  transform: [{ scale: dotAnim3 }]
                }
              ]} 
            />
          </View>

          {/* 进度条 */}
          <View style={[
            styles.progressContainer,
            isLandscape && isTablet && styles.progressContainerTablet,
          ]}>
            <View style={styles.progressBar}>
              <Animated.View 
                style={[
                  styles.progressFill,
                  {
                    width: progressWidth
                  }
                ]}
              />
            </View>
            <Text style={styles.progressText}>{statusText}</Text>
          </View>

          {/* 底部装饰 */}
          <View style={styles.decorativeContainer}>
            <View style={styles.decorativeCircle1} />
            <View style={styles.decorativeCircle2} />
            <View style={styles.decorativeCircle3} />
          </View>
        </Animated.View>
      </SafeAreaView>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  loadingTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  loadingSubtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 40,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    gap: 12,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#7667FA',
  },
  progressContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 60,
  },
  progressBar: {
    width: '80%',
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#7667FA',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  decorativeContainer: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  decorativeCircle1: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F0ECFF',
    left: '20%',
    top: 20,
    opacity: 0.6,
  },
  decorativeCircle2: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#E0D4FF',
    right: '25%',
    top: 10,
    opacity: 0.4,
  },
  decorativeCircle3: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8F6FF',
    right: '15%',
    bottom: 20,
    opacity: 0.3,
  },
  // 🔥 平板专用样式
  loadingTitleTablet: {
    fontSize: 36,
  },
  loadingSubtitleTablet: {
    fontSize: 18,
  },
  progressContainerTablet: {
    width: '60%',
  },
});

export default LoadingScreen;
