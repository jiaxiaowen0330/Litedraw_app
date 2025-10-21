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

const COMPONENT_LIBRARY_PROMPT = `
可用的组件类型（type 字段）及字段要求如下：
- info: 需要提供 id, type="info", title（可选）, body（主要内容）, icon（可选）。
- chip-group: 需要 id, title, options（数组，包含 id 和 label，可选 description）, multiple（布尔值，可选，默认 false）, defaultValue（可选数组，仅使用 options 中的 id）。
- color-palette: 需要 id, title, options（数组，包含 id, label, colors[hex], 可选 description）, defaultOptionId（可选，取 options 中的 id）。
- slider-group: 需要 id, title, sliders（数组，包含 id, label, min, max, 可选 step 与 defaultValue）。
- ratio-selector: 需要 id, title, options（数组，包含 id, label, width, height）, defaultOptionId（可选）。
- toggle-list: 需要 id, title, options（数组，包含 id, label, 可选 description 与 defaultActive 布尔值）。
- text-area: 需要 id, title, 可选 placeholder、defaultValue、maxLength、autoGrow。
- media-uploader: 需要 id, title, description（可选）, allowMultiple（可选布尔值）, slots（数组，包含 id, label, 可选 description、defaultEnabled、defaultUri、removable）, 可选 uploadToggleLabel / placeholderLabel / addButtonLabel。

所有 id 请使用 kebab-case，仅包含小写字母、数字和连字符。
标题及描述可以根据上下文使用中文，选项 label 同样建议使用中文。
`.trim();

const LAYOUT_INSTRUCTION_PROMPT = `
你是 LiteDraw 应用的界面策略助手，需要根据对话上下文设计一个用于二次编辑的动态界面。

上下文信息：
---
对话记录：
{chat_history}
---
已收集的表单选项（JSON）：
{selected_options}
---

任务：
1. 先总结用户想要生成的图像内容，并写出一段英文的最终提示词（用于 text-to-image 模型）。这段提示词需要自然、连贯，涵盖主题、风格、氛围、光线、构图等关键信息。
2. 基于该提示词，设计一个动态编辑界面的配置（DynamicLayoutConfig），帮助用户在下一步细化或调整参数。请合理组织 3-5 个 section，每个 section 至少包含 1 个组件，优先选择与本次生成需求最相关的组件。

输出要求：
- 返回一个 JSON 对象，键为 text_response 和 layout_config。
- text_response: 你的英文提示词。
- layout_config: 按照 DynamicLayoutConfig 结构组织。meta 字段必须包含 summary（中文摘要）、sourcePrompt（等于 text_response）、可选 promptSeed（简短英文标签）。
- sections 数组中每个对象需要包含 id、title、可选 description、components。
- components 内只能使用上文列表中的组件类型，并确保字段齐全、默认值合理。

{component_library}

示例结构（仅供参考，请结合当前需求自定义内容）：
{example_layout}

请严格遵守 JSON 输出格式，不要添加额外说明。
`.trim();

const stringifyOptions = (options: Record<string, string[]>) =>
  options && Object.keys(options).length > 0
    ? JSON.stringify(options, null, 2)
    : '{}';

const cloneFallbackLayout = (): DynamicLayoutConfig =>
  JSON.parse(JSON.stringify(FALLBACK_LAYOUT_CONFIG));

export const extendPromptWithLayoutInstructions = (
  basePrompt: string,
  selectedOptions: Record<string, string[]>,
): string => {
  const trimmedPrompt = typeof basePrompt === 'string' ? basePrompt.trim() : '';
  const optionsJson = stringifyOptions(selectedOptions);
  const extraInstructions = `
额外输出要求：
1. 以 JSON 对象形式回复，键为 "text_response" 和 "layout_config"。
   - "text_response": 你原本会输出的英文提示词，保持自然连贯且覆盖关键信息。
   - "layout_config": 依据 DynamicLayoutConfig 结构生成的配置，需包含 meta 与 sections。
2. meta 中需要包含 summary（中文）、sourcePrompt（等于 text_response）、可选 promptSeed（英文短语）。
3. sections 中只允许使用以下组件类型，并满足字段要求：
${COMPONENT_LIBRARY_PROMPT}
4. 根据当前需求自定义 3-5 个 section，合理设置默认值，保证 options 的 id 与 defaultValue 一致。
5. 仅输出 JSON，不要添加额外说明或 Markdown。

供参考的表单选择项（JSON）：${optionsJson}

示例 layout_config 结构（请结合实际需求重新生成内容）：
${JSON.stringify(FALLBACK_LAYOUT_CONFIG, null, 2)}
`.trim();

  return trimmedPrompt ? `${trimmedPrompt}\n\n${extraInstructions}` : extraInstructions;
};

export const buildLayoutPrompt = (
  chatHistory: string,
  selectedOptions: Record<string, string[]>,
  finalPromptHint = '',
): string => {
  const historyText = chatHistory && chatHistory.trim() ? chatHistory.trim() : '无';
  const optionsJson = selectedOptions && Object.keys(selectedOptions).length > 0
    ? JSON.stringify(selectedOptions, null, 2)
    : '无';
  const prompt = LAYOUT_INSTRUCTION_PROMPT
    .replace('{chat_history}', historyText)
    .replace('{selected_options}', optionsJson)
    .replace('{component_library}', COMPONENT_LIBRARY_PROMPT)
    .replace('{example_layout}', JSON.stringify(FALLBACK_LAYOUT_CONFIG, null, 2));

  if (finalPromptHint && finalPromptHint.trim().length > 0) {
    return `${prompt}\n\n额外提示：\n- 如果已经生成了初步英文提示词，可参考：${finalPromptHint.trim()}\n请基于该提示词优化最终输出。`;
  }
  return prompt;
};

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
