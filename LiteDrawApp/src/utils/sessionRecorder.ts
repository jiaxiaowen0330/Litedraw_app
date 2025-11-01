/**
 * SessionRecorder
 * 
 * 用于在线模式下记录用户的完整生成流程
 * 每个API调用和用户交互都会被记录，用于后续的离线回放
 */

import {
  SessionRecord,
  SessionStep,
  FormGenerationStep,
  EditGenerationStep,
  MaterialGenerationStep,
  PreviewStep,
} from '../types/session';
import { useSessionStore } from '../store/useSessionStore';
import { DynamicLayoutConfig } from '../types/editLayout';
import { LayerGenerationPlan } from './layerGeneration';

/**
 * 当前正在记录的会话
 */
let currentSession: SessionRecord | null = null;

/**
 * SessionRecorder 工具类
 */
export class SessionRecorder {
  /**
   * 开始新的会话记录
   */
  static startSession(initialPrompt: string): string {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    currentSession = {
      sessionId,
      timestamp: Date.now(),
      title: initialPrompt.substring(0, 20) + (initialPrompt.length > 20 ? '...' : ''),
      isFavorite: false,
      initialPrompt,
      chatHistory: '',
      steps: [],
    };

    console.log(`📝 Started recording session: ${sessionId}`);
    return sessionId;
  }

  /**
   * 记录表单生成步骤
   */
  static recordFormGeneration(
    request: { prompt: string },
    response: {
      text_response: string;
      form?: Array<{ title: string; options: string[] }>;
      json_object?: any;
    },
    userSelections: Record<string, string[]> = {}
  ) {
    if (!currentSession) {
      console.warn('⚠️ No active session to record form generation');
      return;
    }

    const step: FormGenerationStep = {
      stepType: 'form',
      timestamp: Date.now(),
      request,
      response,
      userSelections,
    };

    currentSession.steps.push(step);
    console.log(`📝 Recorded form generation step`);
  }

  /**
   * 更新表单步骤中的用户选择
   */
  static updateFormSelections(userSelections: Record<string, string[]>) {
    if (!currentSession) {
      console.warn('⚠️ No active session to update form selections');
      return;
    }

    // 查找最后一个表单步骤
    const lastFormStep = [...currentSession.steps]
      .reverse()
      .find(step => step.stepType === 'form') as FormGenerationStep | undefined;

    if (lastFormStep) {
      lastFormStep.userSelections = userSelections;
      console.log(`📝 Updated form selections`);
    }
  }

  /**
   * 记录编辑界面生成步骤
   */
  static recordEditGeneration(
    layoutRequest: {
      prompt: string;
      chat_history: string;
      selected_options: Record<string, string[]>;
    },
    layoutResponse: {
      text_response?: string;
      layout_config?: DynamicLayoutConfig;
      layoutConfig?: DynamicLayoutConfig;
    },
    layerPlanRequest: {
      chat_history: string;
      selected_options: Record<string, string[]>;
      ui_state: Record<string, any>;
    },
    layerPlanResponse: LayerGenerationPlan,
    userUiState?: Record<string, any>
  ) {
    if (!currentSession) {
      console.warn('⚠️ No active session to record edit generation');
      return;
    }

    const step: EditGenerationStep = {
      stepType: 'edit',
      timestamp: Date.now(),
      layoutRequest,
      layoutResponse,
      layerPlanRequest,
      layerPlanResponse,
      userUiState,
    };

    currentSession.steps.push(step);
    console.log(`📝 Recorded edit generation step`);
  }

  /**
   * 更新编辑步骤中的用户UI状态
   */
  static updateEditUiState(userUiState: Record<string, any>) {
    if (!currentSession) {
      console.warn('⚠️ No active session to update edit UI state');
      return;
    }

    // 查找最后一个编辑步骤
    const lastEditStep = [...currentSession.steps]
      .reverse()
      .find(step => step.stepType === 'edit') as EditGenerationStep | undefined;

    if (lastEditStep) {
      lastEditStep.userUiState = userUiState;
      console.log(`📝 Updated edit UI state`);
    }
  }

  /**
   * 记录素材生成/加载步骤
   */
  static recordMaterialGeneration(
    compositionMode: boolean,
    layerPlan: LayerGenerationPlan,
    materialsData: Array<{
      layerId: string;
      layerName: string;
      layerType: string;
      enabled: boolean;
      uri: string | null;
      source: string;
      hasTransparentBg: boolean;
    }>,
    originalPayload: any
  ) {
    if (!currentSession) {
      console.warn('⚠️ No active session to record material generation');
      return;
    }

    const step: MaterialGenerationStep = {
      stepType: 'loading',
      timestamp: Date.now(),
      compositionMode,
      layerPlan,
      materialsData,
      originalPayload,
    };

    currentSession.steps.push(step);
    console.log(`📝 Recorded material generation step`);
  }

  /**
   * 记录预览结果
   */
  static recordPreview(
    layers: any[],
    background: any,
    generationContext: any,
    previewImageUri?: string
  ) {
    if (!currentSession) {
      console.warn('⚠️ No active session to record preview');
      return;
    }

    const step: PreviewStep = {
      stepType: 'preview',
      timestamp: Date.now(),
      layers,
      background,
      generationContext,
      previewImageUri,
    };

    currentSession.steps.push(step);
    
    // 将预览图设置为缩略图
    if (previewImageUri && !currentSession.thumbnailUri) {
      currentSession.thumbnailUri = previewImageUri;
    }
    
    console.log(`📝 Recorded preview step`);
  }

  /**
   * 更新聊天历史
   */
  static updateChatHistory(chatHistory: string) {
    if (!currentSession) {
      return;
    }
    currentSession.chatHistory = chatHistory;
  }

  /**
   * 完成会话记录并保存
   */
  static async finalizeSession(): Promise<void> {
    if (!currentSession) {
      console.warn('⚠️ No active session to finalize');
      return;
    }

    // 计算总耗时
    if (currentSession.steps.length > 0) {
      const firstStep = currentSession.steps[0];
      const lastStep = currentSession.steps[currentSession.steps.length - 1];
      currentSession.totalDuration = lastStep.timestamp - firstStep.timestamp;
    }

    // 保存到存储
    try {
      await useSessionStore.getState().saveSession(currentSession);
      console.log(`✅ Finalized and saved session: ${currentSession.sessionId}`);
      
      // 清空当前会话
      currentSession = null;
    } catch (error) {
      console.error('❌ Failed to finalize session:', error);
    }
  }

  /**
   * 取消当前会话记录
   */
  static cancelSession() {
    if (currentSession) {
      console.log(`❌ Cancelled session: ${currentSession.sessionId}`);
      currentSession = null;
    }
  }

  /**
   * 获取当前会话
   */
  static getCurrentSession(): SessionRecord | null {
    return currentSession;
  }

  /**
   * 检查是否正在记录
   */
  static isRecording(): boolean {
    return currentSession !== null;
  }
}

// 导出默认实例
export default SessionRecorder;

