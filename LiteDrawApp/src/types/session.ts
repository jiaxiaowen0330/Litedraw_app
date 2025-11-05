/**
 * 会话回放（Session Playback）类型定义
 * 
 * 用于保存完整的生成流程，支持离线模式下的完整回放
 */

import { DynamicLayoutConfig } from './editLayout';
import { LayerGenerationPlan } from '../utils/layerGeneration';

/**
 * 会话步骤类型
 */
export type SessionStepType = 'form' | 'edit' | 'loading' | 'preview';

/**
 * 基础步骤接口
 */
interface BaseSessionStep {
  stepType: SessionStepType;
  timestamp: number;
  duration?: number; // 该步骤持续时间（毫秒）
}

/**
 * 表单生成步骤
 * 记录 /generate-json 的请求和响应
 */
export interface FormGenerationStep extends BaseSessionStep {
  stepType: 'form';
  request: {
    prompt: string;
  };
  response: {
    text_response: string;
    form?: Array<{
      title: string;
      options: string[];
    }>;
    json_object?: any;
  };
  userSelections: Record<string, string[]>; // 用户在表单中的选择
}

/**
 * 编辑界面生成步骤
 * 记录 /generate-layout 和 /analyze-layer-plan 的请求和响应
 */
export interface EditGenerationStep extends BaseSessionStep {
  stepType: 'edit';
  layoutRequest: {
    prompt: string;
    chat_history: string;
    selected_options: Record<string, string[]>;
  };
  layoutResponse: {
    text_response?: string;
    layout_config?: DynamicLayoutConfig;
    layoutConfig?: DynamicLayoutConfig;
  };
  layerPlanRequest: {
    chat_history: string;
    selected_options: Record<string, string[]>;
    ui_state: Record<string, any>;
  };
  layerPlanResponse: LayerGenerationPlan;
  userUiState?: Record<string, any>; // 用户在编辑界面的状态
}

/**
 * 素材生成/加载步骤
 * 记录组装模式下的素材数据
 */
export interface MaterialGenerationStep extends BaseSessionStep {
  stepType: 'loading';
  compositionMode: boolean;
  layerPlan: LayerGenerationPlan;
  materialsData: Array<{
    layerId: string;
    layerName: string;
    layerType: string;
    enabled: boolean;
    uri: string | null;
    source: string;
    hasTransparentBg: boolean;
  }>;
  originalPayload: any;
}

/**
 * 预览结果步骤
 */
export interface PreviewStep extends BaseSessionStep {
  stepType: 'preview';
  layers: any[]; // PreviewImageLayer[]
  background: any; // PreviewBackgroundSettings
  generationContext: any;
  previewImageUri?: string; // 预览截图（可选）
}

/**
 * 会话步骤联合类型
 */
export type SessionStep = 
  | FormGenerationStep 
  | EditGenerationStep 
  | MaterialGenerationStep 
  | PreviewStep;

/**
 * 完整会话记录
 */
export interface SessionRecord {
  sessionId: string;
  timestamp: number;
  title: string; // 会话标题（默认使用 initialPrompt 前20字符）
  isFavorite: boolean;
  
  // 会话数据
  initialPrompt: string; // 初始用户输入
  chatHistory: string; // 完整对话历史
  steps: SessionStep[]; // 所有步骤的记录
  
  // 元数据
  totalDuration?: number; // 总耗时（毫秒）
  thumbnailUri?: string; // 缩略图（用于列表显示）
}

/**
 * 会话列表项（用于显示）
 */
export interface SessionListItem {
  sessionId: string;
  title: string;
  timestamp: number;
  isFavorite: boolean;
  thumbnailUri?: string;
  stepCount: number;
}

/**
 * 回放状态
 */
export interface PlaybackState {
  isPlayback: boolean; // 是否处于回放模式
  sessionId: string | null; // 当前回放的会话ID
  currentStepIndex: number; // 当前步骤索引
  session: SessionRecord | null; // 当前会话数据
}

/**
 * 存储配置
 */
export interface SessionStorageConfig {
  maxSessions: number; // 最大会话数量
  maxStorageSize: number; // 最大存储大小（字节）
  thumbnailWidth: number; // 缩略图宽度
  thumbnailHeight: number; // 缩略图高度
}

/**
 * 默认存储配置
 */
export const DEFAULT_STORAGE_CONFIG: SessionStorageConfig = {
  maxSessions: 50,
  maxStorageSize: 100 * 1024 * 1024, // 100 MB
  thumbnailWidth: 300,
  thumbnailHeight: 400,
};

