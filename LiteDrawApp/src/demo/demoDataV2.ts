/**
 * Demo 数据 V2
 * 
 * 基于新的分层素材管理系统
 * 主题：清新护肤品海报
 */

import { DynamicLayoutConfig } from '../types/editLayout';
import { LayerGenerationPlan } from '../utils/layerGeneration';
import { images } from '../assets/images';

// ============================================================================
// ChatScreen Demo 数据
// ============================================================================

/**
 * 用户初始输入
 */
export const DEMO_V2_INITIAL_USER_PROMPT = '我想设计一张清新自然的护肤品海报';

/**
 * AI生成的表单
 */
export const DEMO_V2_FORM_PAYLOAD = {
  text_response: '太好了！让我帮你完善这个护肤品海报的设计细节，请回答几个问题～',
  form: [
    {
      title: '产品定位',
      options: ['天然有机', '科技护肤', '轻奢高端', '年轻活力'],
    },
    {
      title: '主打卖点',
      options: ['补水保湿', '美白亮肤', '抗衰修护', '舒缓敏感'],
    },
    {
      title: '视觉风格',
      options: ['清新自然', '简约现代', '奢华优雅', '活力时尚'],
    },
    {
      title: '色调偏好',
      options: ['薄荷绿', '珍珠白', '玫瑰金', '天空蓝'],
    },
  ],
};

/**
 * 用户选择的选项（示例）
 */
export const DEMO_V2_SELECTED_OPTIONS = {
  '产品定位': ['天然有机'],
  '主打卖点': ['补水保湿'],
  '视觉风格': ['清新自然'],
  '色调偏好': ['薄荷绿'],
};

/**
 * 后续对话
 */
export const DEMO_V2_FOLLOWUP_RESPONSE = {
  text_response: '明白了！我会为你生成一个清新自然的编辑界面，你可以进一步调整参数和素材～',
};

// ============================================================================
// 图层计划 Demo 数据
// ============================================================================

/**
 * AI生成的图层计划
 */
export const DEMO_V2_LAYER_PLAN: LayerGenerationPlan = {
  layer_plan: [
    {
      layer_id: 'background-gradient',
      layer_type: 'background',
      layer_name: '清新背景',
      prompt: 'Fresh mint green gradient background, soft and clean, natural light, studio photography, high quality, minimal and elegant',
      order: 0,
      enabled: true,
      placement: {
        x: 0.5,
        y: 0.5,
        scale: 1.0,
        opacity: 1.0,
      },
      generation_params: {
        needs_transparent_bg: false,
        aspect_ratio: '3:4',
      },
      composition_note: '柔和的薄荷绿渐变，营造清新自然的氛围',
    },
    {
      layer_id: 'skincare-bottle',
      layer_type: 'subject',
      layer_name: '护肤品瓶',
      prompt: 'Luxury skincare serum bottle, elegant frosted glass, minimalist design, white and gold accents, product photography, transparent background, centered composition, soft lighting',
      order: 1,
      enabled: true,
      placement: {
        x: 0.5,
        y: 0.45,
        scale: 1.2,
        opacity: 1.0,
      },
      generation_params: {
        needs_transparent_bg: true,
        aspect_ratio: '1:1',
      },
      composition_note: '精致的护肤品瓶子，居中偏下放置，作为视觉焦点',
    },
    {
      layer_id: 'green-leaves',
      layer_type: 'decoration',
      layer_name: '绿叶装饰',
      prompt: 'Fresh green monstera leaves, tropical plant, natural and vibrant, transparent background, studio photography, high detail',
      order: 2,
      enabled: true,
      placement: {
        x: 0.2,
        y: 0.3,
        scale: 0.8,
        opacity: 1.0,
      },
      generation_params: {
        needs_transparent_bg: true,
        aspect_ratio: '1:1',
      },
      composition_note: '天然植物元素，左上角装饰，呼应有机主题',
    },
    {
      layer_id: 'water-droplets',
      layer_type: 'decoration',
      layer_name: '水滴元素',
      prompt: 'Crystal clear water droplets, fresh and pure, transparent background, macro photography, high detail, sparkling',
      order: 3,
      enabled: true,
      placement: {
        x: 0.7,
        y: 0.6,
        scale: 0.6,
        opacity: 0.9,
      },
      generation_params: {
        needs_transparent_bg: true,
        aspect_ratio: '1:1',
      },
      composition_note: '晶莹的水滴，右下角点缀，强调保湿功效',
    },
  ],
  estimated_layers: 4,
  estimated_time_seconds: 48,
  suggestions: {
    color_harmony: '以薄荷绿为主调，配合白色和淡金色，营造清新高级感',
    composition: '中心构图突出产品，周围装饰元素呼应天然有机主题',
  },
};

// ============================================================================
// EditScreen Demo 数据
// ============================================================================

/**
 * 生成的提示词
 */
export const DEMO_V2_GENERATED_PROMPT = 
  'Fresh and natural skincare product poster, organic beauty theme, mint green color palette, luxury serum bottle as focal point, tropical green leaves decoration, crystal water droplets, clean minimal composition, soft natural lighting, high-end product photography style';

/**
 * 动态布局配置
 */
export const DEMO_V2_LAYOUT_CONFIG: DynamicLayoutConfig = {
  meta: {
    summary: '清新自然的护肤品海报，强调天然有机与补水保湿功效',
    sourcePrompt: DEMO_V2_GENERATED_PROMPT,
    promptSeed: 'fresh-organic-skincare-poster',
  },
  sections: [
    {
      id: 'materials-section',
      title: '素材管理',
      description: '管理海报中的所有视觉元素',
      components: [
        {
          type: 'media-uploader',
          id: 'layer-materials',
          title: '图层素材',
          description: '管理 4 个图层素材（上传或AI生成）',
          allowMultiple: true,
          uploadToggleLabel: '用户上传',
          placeholderLabel: '待上传',
          addButtonLabel: '新增素材',
          slots: [
            {
              id: 'background-gradient',
              label: '清新背景',
              description: '背景层 - 清新背景',
              defaultEnabled: true,
              defaultUri: null,
              metadata: {
                layerType: 'background',
                prompt: 'Fresh mint green gradient background, soft and clean, natural light, studio photography, high quality, minimal and elegant',
                order: 0,
                placement: { x: 0.5, y: 0.5, scale: 1.0, opacity: 1.0 },
                generationParams: { needs_transparent_bg: false, aspect_ratio: '3:4' },
              },
            },
            {
              id: 'skincare-bottle',
              label: '护肤品瓶',
              description: '主体层 - 护肤品瓶',
              defaultEnabled: true,
              defaultUri: null,
              metadata: {
                layerType: 'subject',
                prompt: 'Luxury skincare serum bottle, elegant frosted glass, minimalist design, white and gold accents, product photography, transparent background, centered composition, soft lighting',
                order: 1,
                placement: { x: 0.5, y: 0.45, scale: 1.2, opacity: 1.0 },
                generationParams: { needs_transparent_bg: true, aspect_ratio: '1:1' },
              },
            },
            {
              id: 'green-leaves',
              label: '绿叶装饰',
              description: '装饰层 - 绿叶装饰',
              defaultEnabled: true,
              defaultUri: null,
              metadata: {
                layerType: 'decoration',
                prompt: 'Fresh green monstera leaves, tropical plant, natural and vibrant, transparent background, studio photography, high detail',
                order: 2,
                placement: { x: 0.2, y: 0.3, scale: 0.8, opacity: 1.0 },
                generationParams: { needs_transparent_bg: true, aspect_ratio: '1:1' },
              },
            },
            {
              id: 'water-droplets',
              label: '水滴元素',
              description: '装饰层 - 水滴元素',
              defaultEnabled: true,
              defaultUri: null,
              metadata: {
                layerType: 'decoration',
                prompt: 'Crystal clear water droplets, fresh and pure, transparent background, macro photography, high detail, sparkling',
                order: 3,
                placement: { x: 0.7, y: 0.6, scale: 0.6, opacity: 0.9 },
                generationParams: { needs_transparent_bg: true, aspect_ratio: '1:1' },
              },
            },
          ],
        },
      ],
    },
    {
      id: 'text-content',
      title: '文案内容',
      description: '海报上的文字信息',
      components: [
        {
          type: 'text-area',
          id: 'headline-text',
          title: '主标题',
          placeholder: '例如：天然之美，由内而外',
          defaultValue: '天然之美\n由内而外',
          autoGrow: true,
        },
        {
          type: 'text-area',
          id: 'tagline-text',
          title: '副标题',
          placeholder: '例如：有机植萃 · 深度补水',
          defaultValue: '有机植萃 · 深度补水',
          maxLength: 50,
        },
      ],
    },
    {
      id: 'visual-settings',
      title: '视觉设置',
      components: [
        {
          type: 'color-palette',
          id: 'color-scheme',
          title: '配色方案',
          defaultOptionId: 'fresh-green',
          options: [
            {
              id: 'fresh-green',
              label: '清新绿调',
              description: '薄荷绿主调，清新自然',
              colors: ['#A8E6CF', '#56C596', '#2F7F7B', '#FFFFFF'],
            },
            {
              id: 'elegant-white',
              label: '优雅白调',
              description: '珍珠白为主，高级优雅',
              colors: ['#FFFFFF', '#F5F5F5', '#C4B5A0', '#8B7355'],
            },
            {
              id: 'soft-pink',
              label: '柔和粉调',
              description: '玫瑰粉调，温柔细腻',
              colors: ['#FFE5EC', '#FFC2D4', '#D4A5A5', '#9B8B8B'],
            },
          ],
        },
        {
          type: 'ratio-selector',
          id: 'aspect-ratio',
          title: '画幅比例',
          defaultOptionId: '3:4',
          options: [
            { id: '1:1', label: '1:1', width: 40, height: 40 },
            { id: '3:4', label: '3:4', width: 32, height: 42 },
            { id: '16:9', label: '16:9', width: 48, height: 28 },
            { id: '9:16', label: '9:16', width: 28, height: 48 },
          ],
        },
        {
          type: 'chip-group',
          id: 'mood-tags',
          title: '氛围标签',
          multiple: true,
          defaultValue: ['fresh', 'natural'],
          options: [
            { id: 'fresh', label: '清新' },
            { id: 'natural', label: '自然' },
            { id: 'elegant', label: '优雅' },
            { id: 'luxury', label: '高级' },
          ],
        },
      ],
    },
  ],
};

// ============================================================================
// LoadingScreen Demo 数据
// ============================================================================

/**
 * 稳定扩散提示词
 */
export const DEMO_V2_STABLE_DIFFUSION_PROMPT = {
  positive: DEMO_V2_GENERATED_PROMPT,
  negative: 'low quality, blurry, distorted, ugly, watermark, text, signature',
  raw: DEMO_V2_GENERATED_PROMPT,
};

// ============================================================================
// PreviewScreen Demo 数据
// ============================================================================

/**
 * Demo 素材 base64（使用占位符，实际使用时可以生成）
 */
export const DEMO_V2_MATERIALS = {
  // 使用已有的示例图片作为占位
  background: null,  // 将在运行时生成或使用默认
  product: null,
  leaves: null,
  droplets: null,
};

/**
 * 聊天历史（用于context）
 */
export const DEMO_V2_CHAT_HISTORY = `User: ${DEMO_V2_INITIAL_USER_PROMPT}
Bot: ${DEMO_V2_FORM_PAYLOAD.text_response}
User: [选择了产品定位、卖点等选项]
Bot: ${DEMO_V2_FOLLOWUP_RESPONSE.text_response}`;

/**
 * 完整的generation context
 */
export const DEMO_V2_GENERATION_CONTEXT = {
  mode: 'demo',
  generatedPrompt: DEMO_V2_GENERATED_PROMPT,
  uiState: {
    'layer-materials': [],  // 将在 EditScreen 初始化
    'headline-text': '天然之美\n由内而外',
    'tagline-text': '有机植萃 · 深度补水',
    'color-scheme': 'fresh-green',
    'aspect-ratio': '3:4',
    'mood-tags': ['fresh', 'natural'],
  },
  layoutMeta: DEMO_V2_LAYOUT_CONFIG.meta,
  selectedOptionsFromChat: DEMO_V2_SELECTED_OPTIONS,
  chatHistory: DEMO_V2_CHAT_HISTORY,
};

