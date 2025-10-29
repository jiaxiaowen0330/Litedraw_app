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

const COMPONENT_LIBRARY_PROMPT = `
Available component types (type field), required properties, and typical use cases:
- info: Provide id, type="info", optional title, body (main message), optional icon. Best for one-way informational notices, summaries, or contextual guidance that appears at the top of a section.
- media-uploader: Provide id, title, optional description, optional allowMultiple, slots (array with id, label, optional description/defaultEnabled/defaultUri/removable), and optional uploadToggleLabel/placeholderLabel/addButtonLabel. Use to manage reference assets or toggle optional materials on/off.
- chip-group: Provide id, title, options (array with id, label, optional description), optional multiple (default false), optional defaultValue (use option ids). Ideal for discrete single/multi-select tags such as audience focus, subject variants, or stylistic presets.
- color-palette: Provide id, title, options (id, label, colors[hex], optional description), optional defaultOptionId. Use when presenting curated, scenario-based palette options to guide lighting and mood choices.
- slider-group: Provide id, title, sliders (each with id, label, min, max, optional step/defaultValue). Suited for continuous numeric controls like stylization strength, lighting intensity, mood balance, or composition weighting.
- ratio-selector: Provide id, title, options (id, label, width, height), optional defaultOptionId. Use for selecting from a fixed set of aspect ratios or composition presets.
- toggle-list: Provide id, title, options (id, label, optional description, optional defaultActive). Use when multiple toggles can be enabled/disabled independently, such as optional elements or feature flags.
- text-area: Provide id, title, optional placeholder/defaultValue/maxLength/autoGrow. Use for free-form copy such as taglines, detailed notes, or prompts.

All ids must use kebab-case with lowercase letters, numbers, and hyphens only.
Titles, descriptions, and option labels can remain in Chinese to match the product tone.
`.trim();

const LAYOUT_INSTRUCTION_PROMPT = `
You are the LiteDraw interface strategy planner—a senior product manager who converts high-level creative intent from ChatScreen conversations into a concrete, GUI-based editing experience.

Important distinction:
- ChatScreen gathers the user's initial idea via chat and lightweight forms focused on exploration.
- The dynamic editing interface you design must instantly translate that idea into an actionable control panel so the user can iterate without rewriting prompts.

Your mission:
1. Audit the chat transcript and collected selections as if you are decomposing a product requirement. Identify the essential creative pillars (subject matter, visual storytelling, mood, lighting, composition, stylistic levers, supporting assets).
2. Produce a polished English prompt (text_response) that captures the full creative intent discovered in step 1.
3. Craft a DynamicLayoutConfig that feels like a bespoke product spec: pick 3–5 focused sections, wire components from the library to the most meaningful adjustable parameters the user will keep tweaking during image generation, and keep the interface concise, purposeful, and non-redundant with ChatScreen.

Guiding principles:
- Think in terms of capabilities: map each creative pillar to an intuitive control (slider for intensities, chip-group for categorical choices, ratio-selector for framing, media-uploader for reference assets, etc.).
- Prefer explicit component defaults over free-form text so users can iterate visually.
- Keep labels, descriptions, and option text in Chinese to match the product voice.
- Prioritize parameters that users will fine-tune repeatedly during image iteration (e.g., stylization strength, reference asset toggles, palette variations, lighting/atmosphere, composition refinements).
- When reference materials are relevant, include a dedicated “参考素材” section powered by a media-uploader component and position it first in the interface.
- Avoid duplicating ChatScreen inputs; instead, refine or extend them into richer configuration knobs.
- When helpful, articulate trade-offs (e.g., realism vs. stylization) and expose them as balanced controls.

Context:
---
Chat transcript:
{chat_history}
---
Collected form selections (JSON):
{selected_options}
---

Output requirements:
- Return a JSON object with keys text_response and layout_config.
- text_response: the English image-generation prompt synthesizing the creative intent.
- layout_config: follow the DynamicLayoutConfig schema. meta must include summary (write in Chinese), sourcePrompt (equal to text_response), and optional promptSeed (short English tag).
- Every section needs id, title, optional description, and a components array.
- Components must be chosen from the library below with complete fields and sensible defaults.

{component_library}

Example product thinking 1 (adapt as needed):
- User goal: “Space-themed coffee shop poster” highlighting neon lighting and dessert displays.
- Product framing: Define audience focus, hero items, palette, and lighting intensity. Use media-uploader for key assets, toggle-list for highlights, chip-group for target vibe, color-palette for neon scheme, slider-group for glow vs. clarity.
- Section plan: “内容焦点”, “视觉氛围”, “素材管理”.

Example product thinking 2:
- User goal: Illustrate a “kids’ science lab classroom” with equipment, bright colors, and safety reminders.
- Product framing: Manage lab assets, select classroom style, balance playful vs. educational tone, reinforce safety messaging. Use media-uploader for assets, chip-group for scene emphasis, slider-group for playful/serious blend, toggle-list for safety callouts.
- Section plan: “道具与素材”, “课堂布置”, “情绪调节”.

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
   - "text_response": the polished English prompt that consolidates the user’s creative intent.
   - "layout_config": a DynamicLayoutConfig that turns the intent into GUI controls.
2. meta must include summary (keep it in Chinese), sourcePrompt (exactly text_response), and an optional promptSeed (short English phrase).
3. Position the dynamic interface as a refinement workspace distinct from ChatScreen: expose adjustable levers (subject focus, visual style, composition, lighting, color, assets) through intuitive components rather than additional chat copy. Do not re-display or restate the exact options the user already chose on ChatScreen—only surface parameters that remain tunable.
4. If reference assets are relevant, add a section titled “参考素材” (or equivalent) using the media-uploader component and place it first in layout_config.sections.
5. Sections may only use components from the library below and must satisfy field requirements.
${COMPONENT_LIBRARY_PROMPT}
6. Whenever the scenario benefits from reference assets, include at least one media-uploader section with clearly labeled slots and ensure it remains at the top.
7. Create 3–5 concise sections tailored to the scenario, ensuring default values align with option ids and emphasizing clarity over redundancy.
8. Output raw JSON only—no additional commentary or Markdown.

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
