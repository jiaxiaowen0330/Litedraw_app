/**
 * PlaybackService
 * 
 * 在离线模式（回放模式）下拦截API调用，返回预存的响应数据
 * 提供与在线模式相同的用户体验，但数据来自本地存储
 */

import {
  SessionRecord,
  SessionStep,
  FormGenerationStep,
  EditGenerationStep,
  MaterialGenerationStep,
  PreviewStep,
} from '../types/session';

/**
 * PlaybackService 类
 */
export class PlaybackService {
  private session: SessionRecord | null = null;
  private currentStepIndex: number = 0;

  /**
   * 加载会话数据
   */
  loadSession(session: SessionRecord) {
    this.session = session;
    this.currentStepIndex = 0;
    console.log(`🎬 Loaded session for playback: ${session.sessionId}`);
    console.log(`   Steps: ${session.steps.length}`);
  }

  /**
   * 清空会话
   */
  clearSession() {
    this.session = null;
    this.currentStepIndex = 0;
    console.log(`🎬 Cleared playback session`);
  }

  /**
   * 检查是否有活动的回放会话
   */
  hasActiveSession(): boolean {
    return this.session !== null;
  }

  /**
   * 获取当前会话
   */
  getCurrentSession(): SessionRecord | null {
    return this.session;
  }

  /**
   * 获取初始提示词（用于填充输入框）
   */
  getInitialPrompt(): string | null {
    return this.session?.initialPrompt || null;
  }

  /**
   * 获取表单生成响应
   * 用于 /generate-json 接口的回放
   */
  getFormGenerationResponse(): FormGenerationStep['response'] | null {
    if (!this.session) {
      return null;
    }

    const formStep = this.session.steps.find(
      step => step.stepType === 'form'
    ) as FormGenerationStep | undefined;

    if (formStep) {
      console.log(`🎬 Returning form generation response from playback`);
      return formStep.response;
    }

    console.warn('⚠️ No form generation step found in session');
    return null;
  }

  /**
   * 获取表单中的用户选择（用于预填充）
   */
  getFormUserSelections(): Record<string, string[]> | null {
    if (!this.session) {
      return null;
    }

    const formStep = this.session.steps.find(
      step => step.stepType === 'form'
    ) as FormGenerationStep | undefined;

    if (formStep) {
      console.log(`🎬 Returning form user selections from playback`);
      return formStep.userSelections;
    }

    return null;
  }

  /**
   * 获取编辑界面生成响应
   * 用于 /generate-layout 和 /analyze-layer-plan 接口的回放
   */
  getEditGenerationResponse(): {
    layoutResponse: EditGenerationStep['layoutResponse'];
    layerPlanResponse: EditGenerationStep['layerPlanResponse'];
  } | null {
    if (!this.session) {
      return null;
    }

    const editStep = this.session.steps.find(
      step => step.stepType === 'edit'
    ) as EditGenerationStep | undefined;

    if (editStep) {
      console.log(`🎬 Returning edit generation response from playback`);
      return {
        layoutResponse: editStep.layoutResponse,
        layerPlanResponse: editStep.layerPlanResponse,
      };
    }

    console.warn('⚠️ No edit generation step found in session');
    return null;
  }

  /**
   * 获取编辑界面的用户UI状态（用于预填充）
   */
  getEditUserUiState(): Record<string, any> | null {
    if (!this.session) {
      return null;
    }

    const editStep = this.session.steps.find(
      step => step.stepType === 'edit'
    ) as EditGenerationStep | undefined;

    if (editStep && editStep.userUiState) {
      console.log(`🎬 Returning edit UI state from playback`);
      return editStep.userUiState;
    }

    return null;
  }

  /**
   * 获取素材生成数据
   * 用于 LoadingScreen 的回放
   */
  getMaterialGenerationData(): {
    compositionMode: boolean;
    layerPlan: MaterialGenerationStep['layerPlan'];
    materialsData: MaterialGenerationStep['materialsData'];
    originalPayload: any;
  } | null {
    if (!this.session) {
      return null;
    }

    const materialStep = this.session.steps.find(
      step => step.stepType === 'loading'
    ) as MaterialGenerationStep | undefined;

    if (materialStep) {
      console.log(`🎬 Returning material generation data from playback`);
      return {
        compositionMode: materialStep.compositionMode,
        layerPlan: materialStep.layerPlan,
        materialsData: materialStep.materialsData,
        originalPayload: materialStep.originalPayload,
      };
    }

    console.warn('⚠️ No material generation step found in session');
    return null;
  }

  /**
   * 获取预览数据
   * 用于 PreviewScreen 的回放
   */
  getPreviewData(): {
    layers: any[];
    background: any;
    generationContext: any;
  } | null {
    if (!this.session) {
      return null;
    }

    const previewStep = this.session.steps.find(
      step => step.stepType === 'preview'
    ) as PreviewStep | undefined;

    if (previewStep) {
      console.log(`🎬 Returning preview data from playback`);
      return {
        layers: previewStep.layers,
        background: previewStep.background,
        generationContext: previewStep.generationContext,
      };
    }

    console.warn('⚠️ No preview step found in session');
    return null;
  }

  /**
   * 获取所有步骤（用于调试）
   */
  getAllSteps(): SessionStep[] {
    return this.session?.steps || [];
  }

  /**
   * 模拟加载延迟（使体验更自然）
   */
  async simulateLoading(minDelay: number = 500, maxDelay: number = 1000): Promise<void> {
    const delay = Math.random() * (maxDelay - minDelay) + minDelay;
    await new Promise(resolve => setTimeout(resolve, delay));
  }
}

// 创建单例实例
const playbackServiceInstance = new PlaybackService();

export default playbackServiceInstance;

