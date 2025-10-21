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
Available component types (type field), required properties, and typical use cases:
- info: Provide id, type="info", optional title, body (main message), optional icon. Best for one-way informational notices, summaries, or contextual guidance that appears at the top of a section.
- media-uploader: Provide id, title, optional description, optional allowMultiple, slots (array with id, label, optional description/defaultEnabled/defaultUri/removable), and optional uploadToggleLabel/placeholderLabel/addButtonLabel. Use to manage reference assets or placeholder media with clearly labeled slots and default states.
- chip-group: Provide id, title, options (array with id, label, optional description), optional multiple (default false), optional defaultValue (use option ids). Ideal for discrete single/multi-select tags such as audience segments, goals, or stylistic categories.
- color-palette: Provide id, title, options (id, label, colors[hex], optional description), optional defaultOptionId. Use when presenting curated color schemes so users can quickly choose a palette.
- slider-group: Provide id, title, sliders (each with id, label, min, max, optional step/defaultValue). Suited for continuous numeric controls like style balance, intensity, or weighting between two concepts.
- ratio-selector: Provide id, title, options (id, label, width, height), optional defaultOptionId. Use for selecting from a fixed set of aspect ratios or composition presets.
- toggle-list: Provide id, title, options (id, label, optional description, optional defaultActive). Use when multiple toggles can be enabled/disabled independently, such as optional elements or feature flags.
- text-area: Provide id, title, optional placeholder/defaultValue/maxLength/autoGrow. Use for free-form copy such as taglines, detailed notes, or prompts.

All ids must use kebab-case with lowercase letters, numbers, and hyphens only.
Titles, descriptions, and option labels can remain in Chinese to match the product tone.
`.trim();

const LAYOUT_INSTRUCTION_PROMPT = `
You are the interface strategy planner for the LiteDraw app. Design a dynamic editing surface based on the conversation.

Context:
---
Chat transcript:
{chat_history}
---
Collected form selections (JSON):
{selected_options}
---

Tasks:
1. Summarize the user’s creative goal and produce a fluent English final prompt for a text-to-image model. Cover subject, style, mood, lighting, composition, and other critical cues.
2. Build a DynamicLayoutConfig that helps the user refine or adjust their idea. Organize 3–5 sections, each containing at least one component that best serves the current scenario.

Output requirements:
- Return a JSON object with keys text_response and layout_config.
- text_response: the English image-generation prompt you produce.
- layout_config: follow the DynamicLayoutConfig schema. meta must include summary (write in Chinese), sourcePrompt (equal to text_response), and optional promptSeed (short English tag).
- Every section needs id, title, optional description, and a components array.
- Components must be chosen from the library below with complete fields and sensible defaults.

{component_library}

Example reasoning 1 (analyze before outputting JSON):
- User goal: “Space-themed coffee shop poster” highlighting neon lighting and dessert displays.
- Reasoning: Focus on hero products, lighting mood, palette, and copy. Use media-uploader for key assets, toggle-list for highlights, chip-group for audience/goal, color-palette for neon scheme.
- Section plan: “Content Highlights,” “Visual Mood,” and “Copywriting,” populated with toggle-list, color-palette, text-area, etc.

Example reasoning 2 (adapt the logic as needed):
- User goal: Illustrate a “kids’ science lab classroom” with equipment, bright colors, and safety reminders.
- Reasoning: Need to manage lab assets, pick classroom style, craft safety copy. Use media-uploader for assets, chip-group for scene details, slider-group to balance playful vs. serious tone.
- Section plan: “Asset Management,” “Scene Setup,” “Atmosphere Tuning,” pairing media-uploader, chip-group, slider-group respectively.

Reference layout structure (customize to match the live request):
{example_layout}

Respond with JSON only; do not add extra commentary or Markdown.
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
Additional output requirements:
1. Respond with a JSON object containing "text_response" and "layout_config".
   - "text_response": the natural, detailed English prompt you would normally output.
   - "layout_config": follow the DynamicLayoutConfig structure with meta and sections.
2. meta must include summary (keep it in Chinese), sourcePrompt (exactly text_response), and an optional promptSeed (short English phrase).
3. Sections may only use components from the library below and must satisfy field requirements.
${COMPONENT_LIBRARY_PROMPT}
4. Whenever the scenario benefits from reference assets, include at least one media-uploader section with clearly labeled slots (when unsure, prefer to provide it).
5. Create 3–5 sections tailored to the current request, ensuring default values align with option ids.
6. Output raw JSON only—no additional commentary or Markdown.

Form selections to reference (JSON): ${optionsJson}

Example layout_config structure (use only as a structural reference):
${JSON.stringify(FALLBACK_LAYOUT_CONFIG, null, 2)}
`.trim();

  return trimmedPrompt ? `${trimmedPrompt}\n\n${extraInstructions}` : extraInstructions;
};

export const buildLayoutPrompt = (
  chatHistory: string,
  selectedOptions: Record<string, string[]>,
  finalPromptHint = '',
): string => {
  const historyText = chatHistory && chatHistory.trim() ? chatHistory.trim() : 'N/A';
  const optionsJson = selectedOptions && Object.keys(selectedOptions).length > 0
    ? JSON.stringify(selectedOptions, null, 2)
    : 'N/A';
  const prompt = LAYOUT_INSTRUCTION_PROMPT
    .replace('{chat_history}', historyText)
    .replace('{selected_options}', optionsJson)
    .replace('{component_library}', COMPONENT_LIBRARY_PROMPT)
    .replace('{example_layout}', JSON.stringify(FALLBACK_LAYOUT_CONFIG, null, 2));

  if (finalPromptHint && finalPromptHint.trim().length > 0) {
    return `${prompt}\n\nAdditional note:\n- If a preliminary English prompt already exists, you may reference it: ${finalPromptHint.trim()}\nUse it as guidance while refining the final output.`;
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
