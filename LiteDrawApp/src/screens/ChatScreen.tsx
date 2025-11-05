import axios from 'axios';
import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StatusBar, 
  StyleSheet, 
  SafeAreaView, 
  Image, 
  ScrollView,
  Switch
} from 'react-native';
import GradientBackground from '../components/GradientBackground';
import GradientButton from '../components/GradientButton';
import { images } from '../assets/images';
import { DynamicLayoutConfig } from '../types/editLayout';
import {
  normalizeLayoutResponse,
  createFallbackLayoutResult,
} from '../utils/layoutGeneration';
import { LIVE_SERVER_BASE_URL } from '../config/api';
import { logApiRequest, logApiResponse, logApiError } from '../utils/apiLogger';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';
import TabletSplitView from '../components/tablet/TabletSplitView';
import { useAppConfig } from '../context/AppConfigContext';
import { useSessionStore } from '../store/useSessionStore';
import PlaybackService from '../services/PlaybackService';
import SessionRecorder from '../utils/sessionRecorder';
import OfflineModeToggle from '../components/OfflineModeToggle';
import SessionSuggestions from '../components/SessionSuggestions';
import SessionDrawer from '../components/SessionDrawer';

interface LayoutGenerationResult {
  textResponse: string;
  layoutConfig: DynamicLayoutConfig;
  usedFallback: boolean;
  infoMessage?: string;
}

const requestLayoutFromPrimaryEndpoint = async (
  promptTemplate: string,
  chatHistory: string,
  selectedOptions: Record<string, string[]>,
): Promise<LayoutGenerationResult | null> => {
  const generateLayoutUrl = `${LIVE_SERVER_BASE_URL}/generate-layout`;
  const generateLayoutParams = {
    prompt: promptTemplate,
    chat_history: chatHistory,
    selected_options: selectedOptions,
  };
  logApiRequest('generate-layout', generateLayoutUrl, generateLayoutParams);
  
  const response = await axios.post(generateLayoutUrl, generateLayoutParams);
  
  logApiResponse('generate-layout', response.status, response.data);
  const normalized = normalizeLayoutResponse(response.data);
  if (!normalized) {
    return null;
  }

  const usedFallback = Boolean(response.data?.error);

  return {
    textResponse: normalized.textResponse,
    layoutConfig: normalized.layoutConfig,
    usedFallback,
    infoMessage: usedFallback
      ? '后端返回兜底布局，请检查 /generate-layout 的实现。'
      : undefined,
  };
};

const fetchLayoutConfiguration = async (
  promptTemplate: string,
  chatHistory: string,
  selectedOptions: Record<string, string[]>,
): Promise<LayoutGenerationResult> => {
  try {
    const primaryResult = await requestLayoutFromPrimaryEndpoint(
      promptTemplate,
      chatHistory,
      selectedOptions,
    );

    if (primaryResult) {
      return primaryResult;
    }

    // 后端返回数据不完整，使用本地兜底
    console.warn('后端返回数据不完整，使用本地兜底配置');
    return buildLocalFallbackResult('后端返回数据不完整，已使用本地兜底配置。');
  } catch (error: any) {
    // 调用失败，使用本地兜底
    if (axios.isAxiosError(error)) {
      logApiError('generate-layout', error);
      const fallbackMessage = `调用 /generate-layout 失败${
        error.response?.status ? `（HTTP ${error.response.status}）` : ''
      }，已使用本地兜底配置。`;
      console.warn(fallbackMessage, error);
      return buildLocalFallbackResult(fallbackMessage);
    }
    throw error;
  }
};

const buildLocalFallbackResult = (infoMessage?: string): LayoutGenerationResult => {
  const fallback = createFallbackLayoutResult();
  return {
    textResponse: fallback.textResponse,
    layoutConfig: fallback.layoutConfig,
    usedFallback: true,
    infoMessage,
  };
};

const ChatScreen = ({ navigation }: any) => {
  // 检测平板横屏模式
  const { useTabletLayout, isTablet } = useResponsiveLayout();
  
  // 离线模式和回放
  const { offlineMode, setOfflineMode } = useAppConfig();
  const { initialize: initializeSessionStore } = useSessionStore();
  
  // 侧边栏状态
  const [drawerVisible, setDrawerVisible] = useState(false);

  const createWelcomeMessage = useCallback(() => ({
    _id: `bot-welcome-${Date.now()}`,
    text: '你好！有什么创作想法，随时可以告诉我。我可以帮你把模糊的想法变成具体的图片。👋',
    createdAt: new Date(),
    user: { _id: 2, name: 'Bot' },
  }), []);

  const [inputText, setInputText] = useState('');
  
  // 初始化 SessionStore
  useEffect(() => {
    initializeSessionStore();
  }, []);
  
  // Prompts for the LLM
  const FORM_GENERATION_PROMPT = `You are an AI assistant for a text-to-image application. Your task is to understand a user's initial, often vague, request and help them clarify it by generating a multiple-choice form.

Analyze the user's request: {USER_PROMPT}

Based on the request, generate a JSON object containing a text response and a form. The text response should be a friendly confirmation and a prompt to fill out the form. The form should consist of 2-4 questions that explore the most important aspects of the image (e.g., subject focus, desired mood, general style direction, storytelling intent). Each question should have a title and 2-4 options that remain high-level categories or exploratory directions—avoid overly specific presets, advanced configuration settings, or numeric values. Keep the form focused on discovery so the follow-up editing interface can handle detailed fine-tuning.

Your entire output must be a single JSON object. Do not include any text outside of this JSON object.

Example user request: "A knight fighting a dragon"
Example JSON output:
{
  "text_response": "Sounds exciting! To help me create the perfect image of a knight fighting a dragon, please provide a few more details using the form below.",
  "form": [
    {
      "title": "Style Direction",
      "options": ["Epic fantasy painting", "Painterly illustration", "Graphic poster", "Comic-style action"]
    },
    {
      "title": "Duel Focus",
      "options": ["Knight-led hero shot", "Dragon as dominant figure", "Balanced duel composition", "Wide scene showcasing environment"]
    },
    {
      "title": "Mood",
      "options": ["Triumphant and bold", "Tense and dramatic", "Dark and ominous", "Hopeful dawn atmosphere"]
    }
  ]
}
`;

  const PROMPT_SUMMARIZATION_PROMPT = `You are an expert text-to-image prompt writer. Your task is to synthesize a conversation history and a set of selected options into a single, detailed, and coherent prompt for an AI image generator like Midjourney or Stable Diffusion.

The final prompt must be in English.

Combine the user's initial ideas from the chat with their specific choices from the form. Create a rich, descriptive paragraph. Include details about the subject, the environment, the style, the mood, lighting, and composition.

Here is the context:
---
Chat History:
{CHAT_HISTORY}
---
Selected Options:
{SELECTED_OPTIONS}
---

Based on all this information, generate the final, detailed text-to-image prompt.`;

  // State Management
  interface IMessage {
    _id: number | string;
    text: string;
    createdAt: Date;
    user: { _id: number | string; name?: string };
    form?: Array<{ title: string; options: string[] }>;
    isTyping?: boolean;
  }

  const [messages, setMessages] = useState<IMessage[]>([createWelcomeMessage()]);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string[]>>({});
  const [isGeneratingEdit, setIsGeneratingEdit] = useState(false);


  const scrollViewRef = useRef<ScrollView>(null);

  const latestFormSections = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      const message = messages[i];
      if (message.user._id === 2 && Array.isArray(message.form) && message.form.length > 0) {
        return message.form;
      }
    }
    return null;
  }, [messages]);

  const isFormComplete = useMemo(() => {
    if (!latestFormSections || latestFormSections.length === 0) {
      return true;
    }
    return latestFormSections.every(section => {
      const selections = selectedOptions[section.title] ?? [];
      return selections.length > 0;
    });
  }, [latestFormSections, selectedOptions]);

  const isGenerateButtonDisabled =
    isGeneratingEdit || (latestFormSections ? !isFormComplete : false);

  useEffect(() => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: true });
    }
  }, [messages]);

  const toggleOption = (category: string, option: string) => {
    setSelectedOptions(prev => {
      const currentSelections = prev[category] || [];
      const newSelections = currentSelections.includes(option)
        ? currentSelections.filter(item => item !== option)
        : [...currentSelections, option];
      const updated = {
        ...prev,
        [category]: newSelections
      };
      
      // 在线模式下记录用户选择
      if (!offlineMode && SessionRecorder.isRecording()) {
        SessionRecorder.updateFormSelections(updated);
      }
      
      return updated;
    });
  };

  const handleSend = async () => {
    if (inputText.trim().length === 0) {
      return;
    }

    const newUserMessage: IMessage = {
      _id: Math.random(),
      text: inputText.trim(),
      createdAt: new Date(),
      user: { _id: 1 }, // User
    };

    const updatedMessages = [...messages, newUserMessage];
    setMessages(updatedMessages);
    const userPrompt = inputText.trim();
    setInputText('');

    const isFirstUserMessage = updatedMessages.filter(m => m.user._id === 1).length === 1;
    
    const typingMessageId = `typing-${Date.now()}`;
    const typingMessage: IMessage = {
      _id: typingMessageId,
      text: 'Agent 输入中...',
      createdAt: new Date(),
      user: { _id: 2, name: 'Bot' },
      isTyping: true,
    };
    setMessages(prev => [...prev, typingMessage]);

    try {
      let responseData;
      
      // 离线模式：从 PlaybackService 获取数据
      if (offlineMode && PlaybackService.hasActiveSession()) {
        console.log('🎬 [OFFLINE] Using playback data for form generation');
        await PlaybackService.simulateLoading(800, 1200);
        
        const formResponse = PlaybackService.getFormGenerationResponse();
        if (formResponse) {
          responseData = formResponse;
        } else {
          throw new Error('No form data available in playback session');
        }
      } 
      // 在线模式：调用API
      else {
        const serverUrl = `${LIVE_SERVER_BASE_URL}/generate-json`;
        const prompt = isFirstUserMessage 
          ? FORM_GENERATION_PROMPT.replace('{USER_PROMPT}', userPrompt)
          : userPrompt;
        
        logApiRequest('generate-json', serverUrl, { prompt });
        const response = await axios.post(serverUrl, { prompt });
        logApiResponse('generate-json', response.status, response.data);
        
        responseData = response.data;
        
        // 开始记录会话（首次用户消息时）
        if (isFirstUserMessage) {
          SessionRecorder.startSession(userPrompt);
          SessionRecorder.recordFormGeneration(
            { prompt: userPrompt },
            responseData,
            {}
          );
        }
      }

      if (responseData) {
        let botResponseText = 'Sorry, I had trouble understanding that.';
        let form;

        // If we expect a form, try to parse it
        if (isFirstUserMessage) {
          try {
            const parsedData = responseData.json_object
              ? responseData.json_object
              : typeof responseData.text_response === 'string'
              ? JSON.parse(responseData.text_response)
              : responseData;
            botResponseText = parsedData.text_response;
            form = parsedData.form;
            
            // 在离线模式下，预填充用户选择
            if (offlineMode && PlaybackService.hasActiveSession()) {
              const savedSelections = PlaybackService.getFormUserSelections();
              if (savedSelections) {
                setSelectedOptions(savedSelections);
              } else {
                setSelectedOptions({});
              }
            } else {
              setSelectedOptions({});
            }
          } catch (e) {
            console.error("Failed to parse form JSON:", e);
            botResponseText = "抱歉，我生成表单时遇到了问题。我们可以先聊聊您想画什么。";
          }
        } else {
          botResponseText = responseData.text_response;
        }

        const newBotMessage: IMessage = {
          _id: Math.random(),
          text: botResponseText,
          createdAt: new Date(),
          user: { _id: 2, name: 'Bot' },
          form: form,
        };
        setMessages(prevMessages => {
          const filteredMessages =
            typingMessageId !== null
              ? prevMessages.filter(message => message._id !== typingMessageId)
              : prevMessages;
          return [...filteredMessages, newBotMessage];
        });
      } else if (typingMessageId !== null) {
        setMessages(prevMessages =>
          prevMessages.filter(message => message._id !== typingMessageId),
        );
      }
    } catch (error) {
      console.error("Error fetching from server:", error);
      
      if (axios.isAxiosError(error)) {
        logApiError('generate-json', error);
      }
      
      const errorBotMessage: IMessage = {
        _id: Math.random(),
        text: '抱歉，连接服务器失败，请检查后台服务和网络连接。',
        createdAt: new Date(),
        user: { _id: 2, name: 'Bot' },
      };
      setMessages(prevMessages => {
        const filteredMessages =
          typingMessageId !== null
            ? prevMessages.filter(message => message._id !== typingMessageId)
            : prevMessages;
        return [...filteredMessages, errorBotMessage];
      });
    }
  };

  const handleGenerateEdit = async () => {
    if (isGeneratingEdit || !isFormComplete) {
      return;
    }

    const chatHistory = messages
      .map(m => `${m.user._id === 1 ? 'User' : 'Bot'}: ${m.text}`)
      .join('\n');
    const selectedOptionsString = JSON.stringify(selectedOptions, null, 2);

    // 🔥 离线模式：直接导航到 OfflineEditScreen
    if (offlineMode && PlaybackService.hasActiveSession()) {
      console.log('🎬 [OFFLINE] Navigating to OfflineEditScreen');
      
      try {
        const editResponse = PlaybackService.getEditGenerationResponse();
        if (!editResponse) {
          Alert.alert('错误', '无法加载离线数据，请重新选择会话');
          setIsGeneratingEdit(false);
          return;
        }
        
        // 直接导航到离线编辑页面
        navigation.navigate('OfflineEditScreen', {
          layoutConfig: editResponse.layoutResponse.layoutConfig || 
                        editResponse.layoutResponse.layout_config,
          generatedPrompt: messages.find(m => m.user._id === 1)?.text || '',
          chatHistory,
          selectedOptions,
        });
        
      } catch (error) {
        console.error('❌ Failed to navigate to OfflineEditScreen:', error);
        Alert.alert('错误', '离线模式加载失败');
      }
      
      setIsGeneratingEdit(false);
      return;
    }

    // 在线模式：现有流程
    const prompt = PROMPT_SUMMARIZATION_PROMPT
      .replace('{CHAT_HISTORY}', chatHistory)
      .replace('{SELECTED_OPTIONS}', selectedOptionsString);

    setIsGeneratingEdit(true);
    navigation.navigate('LoadingScreen', { autoNavigate: false });

    try {
      let layoutResult;
      let layerPlanResult: any;
      
      // 在线模式：调用API
      {
        console.log('🚀 并行请求：生成编辑界面 + 分析图层计划');
        
        const [layoutRes, layerPlanRes] = await Promise.all([
          fetchLayoutConfiguration(prompt, chatHistory, selectedOptions),
          
          (async () => {
            const analyzeLayerUrl = `${LIVE_SERVER_BASE_URL}/analyze-layer-plan`;
            const analyzeLayerParams = {
              chat_history: chatHistory,
              selected_options: selectedOptions,
              ui_state: {},
            };
            logApiRequest('analyze-layer-plan', analyzeLayerUrl, analyzeLayerParams);
            
            try {
              const response = await axios.post(analyzeLayerUrl, analyzeLayerParams);
              logApiResponse('analyze-layer-plan', response.status, response.data);
              return response;
            } catch (error: any) {
              logApiError('analyze-layer-plan', error);
              console.warn('⚠️ 图层分析失败，将使用空计划:', error.message);
              return { data: null };
            }
          })()
        ]);
        
        layoutResult = layoutRes;
        layerPlanResult = layerPlanRes;
        
        // 记录编辑生成步骤
        if (SessionRecorder.isRecording()) {
          SessionRecorder.recordEditGeneration(
            { prompt, chat_history: chatHistory, selected_options: selectedOptions },
            {
              text_response: layoutResult.textResponse,
              layout_config: layoutResult.layoutConfig,
            },
            {
              chat_history: chatHistory,
              selected_options: selectedOptions,
              ui_state: {},
            },
            layerPlanResult.data,
            {}
          );
          SessionRecorder.updateChatHistory(chatHistory);
        }
      }

      console.log('✅ 并行请求完成');
      console.log(`  - 布局配置: ${layoutResult.layoutConfig ? '成功' : '失败'}`);
      console.log(`  - 图层计划: ${layerPlanResult.data ? `${layerPlanResult.data.estimated_layers}个图层` : '未获取'}`);

      navigation.replace('EditScreen', {
        layoutConfig: layoutResult.layoutConfig,
        generatedPrompt: layoutResult.textResponse,
        chatHistory,
        selectedOptions,
        layerPlan: layerPlanResult.data,
        playbackMode: offlineMode && PlaybackService.hasActiveSession(),
      });
    } catch (error) {
      console.error('Error generating:', error);

      const fallbackResult = buildLocalFallbackResult('生成界面失败，已使用默认布局。');

      navigation.replace('EditScreen', {
        layoutConfig: fallbackResult.layoutConfig,
        generatedPrompt: fallbackResult.textResponse,
        chatHistory,
        selectedOptions,
        layerPlan: undefined,
        playbackMode: false,
      });
    } finally {
      setIsGeneratingEdit(false);
    }
  };

  // 处理选择历史记录
  const handleSelectSession = async (sessionId: string) => {
    const { loadSession } = useSessionStore.getState();
    const session = await loadSession(sessionId);
    
    if (!session) {
      console.error('Failed to load session:', sessionId);
      return;
    }
    
    // 加载会话到 PlaybackService
    PlaybackService.loadSession(session);
    
    // 启用离线模式
    setOfflineMode(true);
    
    // 填充输入框
    setInputText(session.initialPrompt);
    
    // 重置消息
    setMessages([createWelcomeMessage()]);
    setSelectedOptions({});
    
    console.log(`🎬 Loaded session for playback: ${session.title}`);
  };

  // 处理点击建议泡泡
  const handleSelectSuggestion = async (prompt: string, sessionId: string) => {
    await handleSelectSession(sessionId);
  };

  // 渲染聊天历史（左侧/上方）
  const renderChatHistory = () => (
    <View style={styles.chatPanel}>
      <ScrollView 
        ref={scrollViewRef}
        style={styles.chatContainer} 
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
      >
        {messages.map((message: IMessage) => {
            const isBot = message.user._id === 2;

            if (isBot) {
              return (
                <View key={message._id} style={styles.messageContainer}>
                  <View style={styles.botMessageContainer}>
                    <View style={styles.botAvatarContainer}>
                      <Image source={images.icons.chatlogo} style={styles.botAvatar} />
                    </View>
                    <View style={styles.botMessageContent}>
                      <Text
                        style={[
                          styles.botMessageText,
                          message.isTyping && styles.botTypingText,
                        ]}
                      >
                        {message.text}
                      </Text>
                      
                      {/* 在非平板布局时，在对话中显示表单 */}
                      {!useTabletLayout && message.form && (
                        <>
                          {message.form.map((formSection, index) => (
                            <View key={index} style={styles.optionsContainer}>
                              <Text style={[
                                styles.optionsTitle,
                                isTablet && styles.optionsTitleTablet,
                              ]}>{formSection.title}</Text>
                              {formSection.options.map((option, optionIndex) => (
                                <TouchableOpacity 
                                  key={optionIndex}
                                  style={[
                                    styles.optionButton,
                                    isTablet && styles.optionButtonTablet,
                                    (selectedOptions[formSection.title] || []).includes(option) && styles.optionSelected
                                  ]}
                                  onPress={() => toggleOption(formSection.title, option)}
                                >
                                  <View style={(selectedOptions[formSection.title] || []).includes(option) ? styles.optionIconSelected : styles.optionIconEmpty} />
                                  <Text style={[
                                    styles.optionText,
                                    isTablet && styles.optionTextTablet,
                                  ]}>{option}</Text>
                                </TouchableOpacity>
                              ))}
                            </View>
                          ))}
                        </>
                      )}
                    </View>
                  </View>
                </View>
              );
            } else {
              // User message
              return (
                <View key={message._id} style={styles.messageContainer}>
                  <View style={styles.userMessage}>
                    <Text style={styles.userMessageText}>{message.text}</Text>
                  </View>
                </View>
              );
            }
          })}
      </ScrollView>

      {/* 建议泡泡 */}
      <SessionSuggestions
        visible={offlineMode && messages.length === 1}
        onSelectSuggestion={handleSelectSuggestion}
      />

      <View style={styles.bottomInputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.textInput}
              placeholder="请输入你想生成的内容"
              value={inputText}
              onChangeText={setInputText}
              multiline={true}
              onSubmitEditing={handleSend}
            />
            <TouchableOpacity style={styles.addButton} onPress={handleSend}>
              <Image source={images.icons.send} style={styles.addButtonIcon} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.voiceButton}>
              <Image source={images.icons.voice} style={styles.voiceIcon} />
            </TouchableOpacity>
          </View>
        </View>
    </View>
  );

  // 渲染表单区域（右侧）
  const renderFormPanel = () => {
    // 找到最新的表单
    const latestFormMessage = messages
      .slice()
      .reverse()
      .find(m => m.user._id === 2 && Array.isArray(m.form) && m.form.length > 0);

    if (!latestFormMessage || !latestFormMessage.form) {
      return (
        <View style={styles.formPanel}>
          <View style={styles.formPanelEmpty}>
            <Text style={styles.formPanelEmptyText}>等待表单生成...</Text>
            <Text style={styles.formPanelEmptyHint}>在左侧输入您的创意想法</Text>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.formPanel}>
        <Text style={styles.formPanelTitle}>填写详细信息</Text>
        <ScrollView 
          style={styles.formScrollView}
          contentContainerStyle={styles.formScrollContent}
          showsVerticalScrollIndicator={false}
        >
          {latestFormMessage.form.map((formSection, index) => (
            <View key={index} style={styles.optionsContainer}>
              <Text style={[
                styles.optionsTitle,
                styles.optionsTitleTablet,
              ]}>{formSection.title}</Text>
              <View style={styles.optionsGrid}>
                {formSection.options.map((option, optionIndex) => (
                  <TouchableOpacity 
                    key={optionIndex}
                    style={[
                      styles.optionButton,
                      styles.optionButtonTablet,
                      (selectedOptions[formSection.title] || []).includes(option) && styles.optionSelected
                    ]}
                    onPress={() => toggleOption(formSection.title, option)}
                  >
                    <View style={(selectedOptions[formSection.title] || []).includes(option) ? styles.optionIconSelected : styles.optionIconEmpty} />
                    <Text style={[
                      styles.optionText,
                      styles.optionTextTablet,
                    ]}>{option}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
    );
  };

  return (
    <GradientBackground style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#F1F0FF" />
        
        <View style={[
          styles.navigationBar,
          useTabletLayout && styles.navigationBarTablet,
        ]}>
          <TouchableOpacity onPress={() => setDrawerVisible(true)}>
            <Image source={images.icons.menu} style={[
              styles.menuIcon,
              isTablet && styles.iconTablet,
            ]} />
          </TouchableOpacity>
          <Text style={[
            styles.navTitle,
            isTablet && styles.navTitleTablet,
          ]}>新对话</Text>
          <OfflineModeToggle />
        </View>

        {/* 平板横屏：左右分栏布局 */}
        {useTabletLayout ? (
          <TabletSplitView
            leftPanel={renderChatHistory()}
            rightPanel={renderFormPanel()}
            leftWidth={0.4}
            gap={16}
            style={{ flex: 1 }}
          />
        ) : (
          renderChatHistory()
        )}
        
        <GradientButton 
          onPress={handleGenerateEdit}
          style={[
            styles.generateButton,
            useTabletLayout && styles.generateButtonTablet,
          ]}
          disabled={isGenerateButtonDisabled}
        >
          <Text
            style={[
              styles.generateButtonText,
              isGenerateButtonDisabled && styles.generateButtonTextDisabled,
              isTablet && styles.generateButtonTextTablet,
            ]}
          >
            生成编辑界面
          </Text>
        </GradientButton>

        {/* 历史记录侧边栏 */}
        <SessionDrawer
          visible={drawerVisible}
          onClose={() => setDrawerVisible(false)}
          onSelectSession={handleSelectSession}
        />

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
  navigationBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 20,
  },
  menuIcon: {
    width: 24,
    height: 24,
    tintColor: '#000',
  },
  navTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
  },
  placeholderIcon: {
    width: 24,
    height: 24,
  },
  chatContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  messageContainer: {
    marginVertical: 8,
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 18,
    maxWidth: '80%',
  },
  userMessageText: {
    color: '#fff',
    fontSize: 14,
    lineHeight: 20,
  },
  botMessageContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 16,
  },
  botAvatarContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  botAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  botMessageContent: {
    flex: 1,
  },
  botMessageText: {
    color: '#000',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  botTypingText: {
    color: '#6F6F6F',
    fontStyle: 'italic',
  },
  optionsContainer: {
    marginBottom: 10,
  },
  optionsTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000',
    marginBottom: 12,
  },
  optionRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    height: 36,
  },
  optionSelected: {
    backgroundColor: '#F0ECFF',
    borderColor: '#7667FA',
  },
  fullWidth: {
    flex: 1,
    marginRight: 0,
  },
  optionIcon: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#7667FA',
    marginRight: 8,
  },
  optionIconSelected: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'transparent',
    borderWidth: 4,
    borderColor: '#7667FA',
    marginRight: 8,
  },
  optionIconEmpty: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 8,
  },
  optionText: {
    fontSize: 14,
    color: '#000',
  },
  regenerateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  regenerateIcon: {
    width: 25,
    height: 25,
    marginRight: 4,
  },
  regenerateText: {
    fontSize: 14,
    color: '#666',
  },
  colorSection: {
    marginBottom: 10,
  },
  colorTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000',
    marginBottom: 12,
  },
  colorOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    height: 36,
  },
  colorSelected: {
    backgroundColor: '#F0ECFF',
    borderColor: '#7667FA',
  },
  colorIcon: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#7667FA',
    marginRight: 12,
  },
  colorIconSelected: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'transparent',
    borderWidth: 4,
    borderColor: '#7667FA',
    marginRight: 12,
  },
  colorIconEmpty: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 12,
  },
  colorText: {
    fontSize: 14,
    color: '#000',
  },
  styleSection: {
    marginBottom: 10,
  },
  styleTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000',
    marginBottom: 12,
  },
  styleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    height: 36,
  },
  styleSelected: {
    backgroundColor: '#F0ECFF',
    borderColor: '#7667FA',
  },
  styleIcon: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#7667FA',
    marginRight: 12,
  },
  styleIconSelected: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'transparent',
    borderWidth: 4,
    borderColor: '#7667FA',
    marginRight: 12,
  },
  styleIconEmpty: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 12,
  },
  styleText: {
    fontSize: 14,
    color: '#000',
  },
  generateButton: {
    marginHorizontal: 16,
    marginBottom: 8,
  },
  generateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  generateButtonTextDisabled: {
    color: '#F0F0F0',
  },
  bottomInputContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    color: '#848484',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: '#848484',
    minHeight: 20,
    maxHeight: 100,
    marginRight: 8,
  },
  addButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  addButtonText: {
    fontSize: 20,
    color: '#666',
  },
  addButtonIcon: {
    width: 25,
    height: 25,
  },
  voiceButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  voiceIcon: {
    width: 25,
    height: 25,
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
  chatPanel: {
    flex: 1,
  },
  formPanel: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    borderRadius: 16,
    overflow: 'hidden',
  },
  formPanelTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1F',
    padding: 20,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EFEFEF',
  },
  formPanelEmpty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  formPanelEmptyText: {
    fontSize: 16,
    color: '#B0B0B0',
    marginBottom: 8,
  },
  formPanelEmptyHint: {
    fontSize: 13,
    color: '#D0D0D0',
  },
  formScrollView: {
    flex: 1,
  },
  formScrollContent: {
    padding: 20,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  optionsTitleTablet: {
    fontSize: 16,
  },
  optionButtonTablet: {
    height: 44,
    paddingHorizontal: 18,
    marginHorizontal: 6,
    marginBottom: 12,
    flex: 0,
    minWidth: '45%',
  },
  optionTextTablet: {
    fontSize: 15,
  },
  generateButtonTablet: {
    marginHorizontal: 24,
    marginBottom: 12,
  },
  generateButtonTextTablet: {
    fontSize: 18,
  },
});

export default ChatScreen;
