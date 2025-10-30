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
} from 'react-native';
import axios from 'axios';
import GradientBackground from '../components/GradientBackground';
import GradientButton from '../components/GradientButton';
import DynamicRenderer from '../components/dynamic/DynamicRenderer';
import { images } from '../assets/images';
import { useAppConfig } from '../context/AppConfigContext';
import { DEMO_LAYOUT_CONFIG, DEMO_FINAL_PROMPT } from '../demo/demoData';
import { DynamicLayoutConfig, MediaUploaderSlotState } from '../types/editLayout';
import { usePreviewStore } from '../store/usePreviewStore';
import { LayerGenerationPlan } from '../utils/layerGeneration';

// 服务器配置
// const LIVE_SERVER_BASE_URL = 'http://10.162.249.143:5001';  // 本地服务器
const LIVE_SERVER_BASE_URL = 'http://60.205.2.116:5001';  // 线上服务器

interface EditScreenRouteParams {
  layoutConfig?: DynamicLayoutConfig;
  generatedPrompt?: string;
  chatHistory?: string;
  selectedOptions?: Record<string, string[]>;
  mode?: 'demo' | 'live';
}

const EditScreen = ({ navigation, route }: any) => {
  const { demoMode } = useAppConfig();
  const params: EditScreenRouteParams = route?.params ?? {};

  const layoutConfigParam = params.layoutConfig;
  const layoutConfig = useMemo<DynamicLayoutConfig>(
    () => layoutConfigParam ?? DEMO_LAYOUT_CONFIG,
    [layoutConfigParam],
  );

  const generatedPrompt =
    params.generatedPrompt ??
    layoutConfig.meta?.sourcePrompt ??
    (demoMode ? DEMO_FINAL_PROMPT : '');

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
      console.log('Demo submission payload', payload);
      Alert.alert('Demo 模式', '已根据当前配置生成示例提交数据，具体内容可在控制台查看。');
      navigation.navigate('LoadingScreen', {
        destination: 'PreviewScreen',
        duration: 1800,
        destinationParams: {
          stableDiffusionPrompt: {
            positive: DEMO_FINAL_PROMPT,
            negative: '',
            raw: DEMO_FINAL_PROMPT,
          },
          generationContext: payload,
          isDemo: true,
        },
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // 准备分层分析请求数据
      const analysisPayload = {
        chat_history: chatHistory || '',
        selected_options: selectedOptionsFromChat,
        ui_state: payload.uiState || {},
      };

      console.log('📊 正在请求图层分析...');
      console.log('分析参数:', analysisPayload);

      // 调用分层分析接口
      const response = await axios.post<LayerGenerationPlan>(
        `${LIVE_SERVER_BASE_URL}/analyze-layer-plan`,
        analysisPayload,
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 60000, // 60 秒超时
        }
      );

      const layerPlan = response.data;

      console.log('✅ 图层分析完成');
      console.log(`预计生成 ${layerPlan.estimated_layers} 个图层`);
      console.log(`预计耗时 ${layerPlan.estimated_time_seconds} 秒`);

      // 导航到 LoadingScreen，传递图层计划
      navigation.navigate('LoadingScreen', {
        autoNavigate: false,
        statusText: '正在分析图层计划...',
        layerPlan: layerPlan,
        originalPayload: payload,
      });

    } catch (error: any) {
      console.error('图层分析失败:', error);
      
      let errorMessage = '无法分析图层计划，请稍后重试。';
      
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
      }
      
      Alert.alert('生成失败', errorMessage);
      
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <GradientBackground style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#F1F0FF" />

        <View style={styles.navigationBar}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Image source={images.icons.back} style={styles.backIcon} />
          </TouchableOpacity>
          <View style={styles.navTitleWrapper}>
            <Text style={styles.navTitle}>编辑页面</Text>
            <View style={[styles.modeBadge, mode === 'demo' ? styles.modeBadgeDemo : styles.modeBadgeLive]}>
              <Text style={styles.modeBadgeText}>{mode === 'demo' ? 'Demo' : 'Live'}</Text>
            </View>
          </View>
          <TouchableOpacity>
            <Image source={images.icons.profile} style={styles.profileIcon} />
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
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
          />
        </ScrollView>

        <View style={styles.bottomBar}>
          <GradientButton
            onPress={handleGenerate}
            style={styles.generateButton}
            disabled={isSubmitting}
          >
            <Text
              style={[
                styles.generateButtonText,
                isSubmitting && styles.generateButtonTextDisabled,
              ]}
            >
              {isSubmitting ? '正在生成...' : '生成预览'}
            </Text>
          </GradientButton>
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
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
});

export default EditScreen;
