import React, { useCallback, useEffect, useRef, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  StatusBar,
  Animated,
  Alert,
} from 'react-native';
import axios from 'axios';
import GradientBackground from '../components/GradientBackground';
import { usePreviewStore } from '../store/usePreviewStore';

const LIVE_SERVER_BASE_URL = 'http://10.162.249.143:5001';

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

  const [statusText, setStatusText] = useState<string>(
    params.statusText ?? '正在生成您的创意内容',
  );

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
        const textResponse = await axios.post(`${LIVE_SERVER_BASE_URL}/generate-text`, {
          prompt: pipeline.promptForLLM,
        });

        const stablePrompt: string | undefined = textResponse.data?.text_response;
        if (!stablePrompt) {
          throw new Error('模型未返回有效的提示词。');
        }

        const prompts = parseStableDiffusionPrompts(stablePrompt);
        if (!prompts.positive) {
          throw new Error('无法从模型输出中识别正向提示词。');
        }

        setStatusText('正在调用文生图接口，生成预览图像…');
        const imageResponse = await axios.post(`${LIVE_SERVER_BASE_URL}/generate-image`, {
          prompt: prompts.positive,
        });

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
          <Text style={styles.loadingTitle}>LiteDraw AI</Text>
          <Text style={styles.loadingSubtitle}>{statusText}</Text>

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
          <View style={styles.progressContainer}>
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
});

export default LoadingScreen;
