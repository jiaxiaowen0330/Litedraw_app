import { DynamicLayoutConfig } from '../types/editLayout';

export interface NormalizedLayoutResult {
  textResponse: string;
  layoutConfig: DynamicLayoutConfig;
}

export const FALLBACK_PROMPT_MESSAGE = 'Prompt generation failed. Please retry.';

export const FALLBACK_LAYOUT_CONFIG: DynamicLayoutConfig = {
  meta: {
    summary: '默认动态界面，用于在模型返回异常时兜底。',
    promptSeed: 'fallback-default-layout',
    sourcePrompt: '',
  },
  sections: [
    {
      id: 'reference-assets',
      title: '参考素材',
      description: '上传或启用与本次创作相关的素材，帮助模型理解风格与主体。',
      components: [
        {
          type: 'media-uploader',
          id: 'asset-library',
          title: '素材库',
          description: '管理品牌素材、风格灵感或场景参考图。',
          allowMultiple: true,
          uploadToggleLabel: '启用素材上传',
          placeholderLabel: '点击或拖拽上传图片',
          addButtonLabel: '添加更多素材',
          slots: [
            {
              id: 'primary-reference',
              label: '核心参考',
              description: '用于锁定主体造型或关键元素。',
              defaultEnabled: true,
            },
            {
              id: 'style-inspiration',
              label: '风格灵感',
              description: '可选，用于补充质感、配色或氛围。',
              defaultEnabled: false,
            },
          ],
        },
      ],
    },
    {
      id: 'creative-direction',
      title: '创意方向',
      description: '选择画面整体的风格基调与氛围。',
      components: [
        {
          type: 'chip-group',
          id: 'visual-style',
          title: '视觉风格',
          multiple: true,
          options: [
            { id: 'realistic', label: '写实风' },
            { id: 'stylized', label: '风格化' },
            { id: 'minimal', label: '极简风' },
            { id: 'vintage', label: '复古风' },
          ],
          defaultValue: ['stylized'],
        },
        {
          type: 'color-palette',
          id: 'color-scheme',
          title: '色彩方案',
          options: [
            {
              id: 'fresh-natural',
              label: '清新自然',
              colors: ['#059669', '#10B981', '#34D399'],
              description: '清新绿意，自然舒适'
            },
            {
              id: 'tech-blue',
              label: '科技蓝调',
              colors: ['#1E40AF', '#3B82F6', '#60A5FA'],
              description: '现代科技感，专业稳重'
            },
            {
              id: 'warm-orange',
              label: '温暖橙黄',
              colors: ['#DC2626', '#F59E0B', '#FBBF24'],
              description: '活力温暖，积极向上'
            },
            {
              id: 'elegant-gray',
              label: '高级灰调',
              colors: ['#374151', '#6B7280', '#9CA3AF'],
              description: '简约高级，现代时尚'
            },
          ],
          defaultOptionId: 'tech-blue',
        },
        {
          type: 'chip-group',
          id: 'mood',
          title: '画面情绪',
          multiple: true,
          options: [
            { id: 'calm', label: '宁静' },
            { id: 'energetic', label: '活力' },
            { id: 'mysterious', label: '神秘' },
            { id: 'romantic', label: '浪漫' },
          ],
          defaultValue: ['energetic'],
        },
      ],
    },
    {
      id: 'composition',
      title: '构图参数',
      components: [
        {
          type: 'ratio-selector',
          id: 'aspect-ratio',
          title: '画幅比例',
          options: [
            { id: '1:1', label: '1:1', width: 40, height: 40 },
            { id: '3:4', label: '3:4', width: 32, height: 42 },
            { id: '16:9', label: '16:9', width: 48, height: 28 },
            { id: '9:16', label: '9:16', width: 28, height: 48 },
          ],
          defaultOptionId: '3:4',
        },
        {
          type: 'slider-group',
          id: 'style-balance',
          title: '风格权重',
          sliders: [
            {
              id: 'detail-vs-minimal',
              label: '写实 vs. 极简',
              min: 0,
              max: 10,
              defaultValue: 5,
            },
            {
              id: 'soft-vs-bold',
              label: '柔和 vs. 强烈',
              min: 0,
              max: 10,
              defaultValue: 5,
            },
          ],
        },
      ],
    },
    {
      id: 'copywriting',
      title: '文案要点',
      components: [
        {
          type: 'text-area',
          id: 'headline-ideas',
          title: '标题文案',
          placeholder: '填写最能突出主题的标题或口号。',
          autoGrow: true,
        },
        {
          type: 'toggle-list',
          id: 'callouts',
          title: '强化元素',
          options: [
            { id: 'logo', label: '品牌 Logo', defaultActive: true },
            { id: 'slogan', label: '标语' },
            { id: 'product', label: '主打产品' },
            { id: 'offer', label: '优惠信息' },
          ],
        },
      ],
    },
  ],
};

// ============================================
// 提示词工程已移至后端 (aigc_server/prompt_templates.py)
// 前端只保留必要的工具函数
// ============================================

const cloneFallbackLayout = (): DynamicLayoutConfig =>
  JSON.parse(JSON.stringify(FALLBACK_LAYOUT_CONFIG));

export const normalizeLayoutResponse = (payload: any): NormalizedLayoutResult | null => {
  if (!payload || typeof payload !== 'object') {
    return null;
  }

  const layoutConfigRaw = typeof payload.layout_config === 'object' && payload.layout_config
    ? payload.layout_config
    : {};
  const layoutConfig: DynamicLayoutConfig = {
    ...layoutConfigRaw,
    sections: Array.isArray(layoutConfigRaw.sections) ? layoutConfigRaw.sections : [],
    meta: typeof layoutConfigRaw.meta === 'object' && layoutConfigRaw.meta !== null
      ? { ...layoutConfigRaw.meta }
      : {},
  };

  const meta = layoutConfig.meta ?? {};
  const textResponseCandidate =
    typeof payload.text_response === 'string' && payload.text_response.trim().length > 0
      ? payload.text_response.trim()
      : typeof meta.sourcePrompt === 'string'
        ? meta.sourcePrompt
        : '';

  if (!textResponseCandidate) {
    return null;
  }

  layoutConfig.meta = {
    ...meta,
    sourcePrompt: textResponseCandidate,
    summary:
      typeof meta.summary === 'string' && meta.summary.trim().length > 0
        ? meta.summary
        : '根据对话生成的动态编辑界面。',
  };

  return {
    textResponse: textResponseCandidate,
    layoutConfig,
  };
};

export const createFallbackLayoutResult = (
  prompt: string = FALLBACK_PROMPT_MESSAGE,
): NormalizedLayoutResult => {
  const textResponse = prompt && prompt.trim().length > 0 ? prompt.trim() : FALLBACK_PROMPT_MESSAGE;
  const layoutConfig = cloneFallbackLayout();
  layoutConfig.meta = {
    ...layoutConfig.meta,
    sourcePrompt: textResponse,
  };
  return {
    textResponse,
    layoutConfig,
  };
};
