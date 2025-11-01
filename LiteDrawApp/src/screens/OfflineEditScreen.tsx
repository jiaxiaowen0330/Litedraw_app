/**
 * 离线编辑页面
 * 专门用于离线模式下展示预设案例的编辑界面
 * 样式与 EditScreen 完全一致，但功能只读
 */

import React, { useMemo, useState, useEffect, useCallback } from 'react';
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
import GradientBackground from '../components/GradientBackground';
import GradientButton from '../components/GradientButton';
import DynamicRenderer from '../components/dynamic/DynamicRenderer';
import { images } from '../assets/images';
import { DynamicLayoutConfig, MediaUploaderSlotState } from '../types/editLayout';
import PlaybackService from '../services/PlaybackService';
import { resolvePresetUri } from '../utils/presetUriResolver';

interface OfflineEditScreenRouteParams {
  layoutConfig?: DynamicLayoutConfig;
  generatedPrompt?: string;
  chatHistory?: string;
  selectedOptions?: Record<string, string[]>;
}

const OfflineEditScreen = ({ navigation, route }: any) => {
  const params: OfflineEditScreenRouteParams = route?.params ?? {};
  
  const layoutConfigParam = params.layoutConfig;
  
  const layoutConfig = useMemo<DynamicLayoutConfig>(() => {
    if (!layoutConfigParam) {
      throw new Error('Missing layoutConfig parameter');
    }
    return layoutConfigParam;
  }, [layoutConfigParam]);

  const generatedPrompt =
    params.generatedPrompt ??
    layoutConfig.meta?.sourcePrompt ??
    '';

  const chatHistory = params.chatHistory;
  const selectedOptionsFromChat = useMemo(
    () => params.selectedOptions ?? {},
    [params.selectedOptions],
  );

  const [showPrompt, setShowPrompt] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [componentState, setComponentState] = useState<Record<string, any>>(
    () => initializeState(layoutConfig),
  );

  useEffect(() => {
    setComponentState(initializeState(layoutConfig));
  }, [layoutConfig]);

  // 离线模式下的组件变更（只更新状态，不影响后续流程）
  const handleComponentChange = useCallback((componentId: string, value: any) => {
    setComponentState(prev => ({
      ...prev,
      [componentId]: value,
    }));
  }, []);

  // 空函数 - 离线模式下禁用上传和生成功能
  const handleSlotClick = useCallback(() => {
    // 不执行任何操作
  }, []);

  const handleGenerateAll = useCallback(() => {
    // 不执行任何操作
  }, []);

  // 导航到 OfflineLoadingScreen
  const handleGeneratePreview = useCallback(() => {
    console.log('🎬 [OFFLINE] Navigating to OfflineLoadingScreen');
    navigation.navigate('OfflineLoadingScreen', {
      layoutConfig,
      generatedPrompt,
      chatHistory,
      selectedOptions: selectedOptionsFromChat,
    });
  }, [navigation, layoutConfig, generatedPrompt, chatHistory, selectedOptionsFromChat]);

  const handleGoBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate('ChatScreen');
    }
  };

  return (
    <GradientBackground>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" />

        {/* 导航栏 */}
        <View style={styles.navigationBar}>
          <TouchableOpacity onPress={handleGoBack}>
            <Image source={images.icons.back} style={styles.backIcon} />
          </TouchableOpacity>
          <Text style={styles.navTitle}>编辑页面</Text>
          <View style={styles.offlineBadge}>
            <Text style={styles.offlineBadgeText}>离线</Text>
          </View>
        </View>

        {/* 主内容区 */}
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* 生成提示词摘要卡片 */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <Text style={styles.summaryTitle}>生成设置</Text>
              <TouchableOpacity
                onPress={() => setShowPrompt(!showPrompt)}
                style={styles.summaryAction}
              >
                <Text style={styles.summaryActionText}>
                  {showPrompt ? '收起' : '查看对话记录'}
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.summaryDescription}>
              根据对话生成的编辑参数（离线预设）
            </Text>

            {selectedOptionsFromChat && Object.keys(selectedOptionsFromChat).length > 0 && (
              <View style={styles.selectedOptionsSection}>
                {Object.entries(selectedOptionsFromChat).map(([category, options]) => (
                  <View key={category} style={styles.selectedOptionBlock}>
                    <Text style={styles.selectedOptionTitle}>{category}</Text>
                    <View style={styles.selectedOptionTags}>
                      {options.map((option, index) => (
                        <View key={`${category}-${index}`} style={styles.selectedOptionTag}>
                          <Text style={styles.selectedOptionTagText}>{option}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                ))}
              </View>
            )}

            {showPrompt && generatedPrompt && (
              <View style={styles.promptContainer}>
                <Text style={styles.promptLabel}>生成的完整提示词：</Text>
                <Text style={styles.promptContent}>{generatedPrompt}</Text>
              </View>
            )}

            {showPrompt && chatHistory && (
              <View style={styles.chatHistoryContainer}>
                <TouchableOpacity
                  onPress={() => setShowHistory(!showHistory)}
                  style={styles.summaryAction}
                >
                  <Text style={styles.summaryActionText}>
                    {showHistory ? '隐藏对话' : '显示完整对话'}
                  </Text>
                </TouchableOpacity>
                {showHistory && (
                  <View style={styles.chatHistoryBox}>
                    <Text style={styles.chatHistoryText}>{chatHistory}</Text>
                  </View>
                )}
              </View>
            )}
          </View>

          {/* 动态渲染表单组件 */}
          <DynamicRenderer
            config={layoutConfig}
            state={componentState}
            onStateChange={handleComponentChange}
            onSlotClick={handleSlotClick}
            onGenerateAll={handleGenerateAll}
            generatingMaterialIds={new Set()} // 离线模式下没有生成中的素材
          />
        </ScrollView>

        {/* 底部生成按钮 */}
        <View style={styles.bottomBar}>
          <GradientButton
            onPress={handleGeneratePreview}
            style={styles.generateButton}
            disabled={false}
          >
            <Text style={styles.generateButtonText}>生成预览</Text>
          </GradientButton>
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
};

// 初始化组件状态（与 EditScreen 相同的逻辑）
const initializeState = (config: DynamicLayoutConfig): Record<string, any> => {
  const initialState: Record<string, any> = {};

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
          initialState[component.id] = component.defaultValue ?? '';
          break;
        }
        case 'media-uploader': {
          // 🔥 关键：解析预设 URI
          const slots =
            component.slots?.map(slot => {
              const uri = slot.defaultUri;
              // 解析 URI（处理 require 的资源或短标识符）
              const resolvedUri = typeof uri === 'number' 
                ? resolvePresetUri(uri) 
                : (typeof uri === 'string' ? resolvePresetUri(uri) : null);
              
              return {
                id: slot.id,
                label: slot.label,
                enabled: slot.defaultEnabled ?? true,
                uri: resolvedUri,
                custom: false,
                metadata: slot.metadata ?? {},
              };
            }) ?? [];
          initialState[component.id] = slots;
          break;
        }
        default:
          break;
      }
    });
  });

  return initialState;
};

// 样式（完全复制自 EditScreen）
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
  navTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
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
});

export default OfflineEditScreen;

