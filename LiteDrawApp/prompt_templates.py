"""Shared prompt templates and layout helpers for LiteDraw servers."""

from textwrap import dedent
import json

FALLBACK_LAYOUT_CONFIG = {
    "meta": {
        "summary": "默认动态界面，用于在模型返回异常时兜底。",
        "sourcePrompt": "",
        "promptSeed": "fallback-default-layout",
    },
    "sections": [
        {
            "id": "reference-assets",
            "title": "参考素材",
            "description": "上传或启用有助于本次创作的图片/素材，系统会在生成时引用。",
            "components": [
                {
                    "type": "media-uploader",
                    "id": "asset-library",
                    "title": "素材库",
                    "description": "管理与当前创意相关的参考图像或品牌素材。",
                    "allowMultiple": True,
                    "uploadToggleLabel": "启用素材上传",
                    "placeholderLabel": "拖拽或点击上传图片",
                    "addButtonLabel": "添加更多素材",
                    "slots": [
                        {
                            "id": "primary-reference",
                            "label": "核心参考",
                            "description": "用于锁定主体造型或关键元素。",
                            "defaultEnabled": True,
                        },
                        {
                            "id": "style-inspiration",
                            "label": "风格灵感",
                            "description": "可选，用于传达质感、配色或氛围参考。",
                            "defaultEnabled": False,
                        },
                    ],
                },
            ],
        },
        {
            "id": "creative-direction",
            "title": "创意方向",
            "description": "选择画面整体的风格基调与氛围。",
            "components": [
                {
                    "type": "chip-group",
                    "id": "visual-style",
                    "title": "视觉风格",
                    "multiple": True,
                    "options": [
                        {"id": "realistic", "label": "写实风"},
                        {"id": "stylized", "label": "风格化"},
                        {"id": "minimal", "label": "极简风"},
                        {"id": "vintage", "label": "复古风"},
                    ],
                    "defaultValue": ["stylized"],
                },
                {
                    "type": "chip-group",
                    "id": "mood",
                    "title": "画面情绪",
                    "multiple": True,
                    "options": [
                        {"id": "calm", "label": "宁静"},
                        {"id": "energetic", "label": "活力"},
                        {"id": "mysterious", "label": "神秘"},
                        {"id": "romantic", "label": "浪漫"},
                    ],
                    "defaultValue": ["energetic"],
                },
            ],
        },
        {
            "id": "composition",
            "title": "构图参数",
            "components": [
                {
                    "type": "ratio-selector",
                    "id": "aspect-ratio",
                    "title": "画幅比例",
                    "options": [
                        {"id": "1:1", "label": "1:1", "width": 40, "height": 40},
                        {"id": "3:4", "label": "3:4", "width": 32, "height": 42},
                        {"id": "16:9", "label": "16:9", "width": 48, "height": 28},
                        {"id": "9:16", "label": "9:16", "width": 28, "height": 48},
                    ],
                    "defaultOptionId": "3:4",
                },
                {
                    "type": "slider-group",
                    "id": "style-balance",
                    "title": "风格权重",
                    "sliders": [
                        {
                            "id": "detail-vs-minimal",
                            "label": "写实 vs. 极简",
                            "min": 0,
                            "max": 10,
                            "defaultValue": 5,
                        },
                        {
                            "id": "soft-vs-bold",
                            "label": "柔和 vs. 强烈",
                            "min": 0,
                            "max": 10,
                            "defaultValue": 5,
                        },
                    ],
                },
            ],
        },
        {
            "id": "copywriting",
            "title": "文案要点",
            "components": [
                {
                    "type": "text-area",
                    "id": "headline-ideas",
                    "title": "标题文案",
                    "placeholder": "填写最能突出主题的标题或口号。",
                    "autoGrow": True,
                },
                {
                    "type": "toggle-list",
                    "id": "callouts",
                    "title": "强化元素",
                    "options": [
                        {"id": "logo", "label": "品牌 Logo", "defaultActive": True},
                        {"id": "slogan", "label": "标语"},
                        {"id": "product", "label": "主打产品"},
                        {"id": "offer", "label": "优惠信息"},
                    ],
                },
            ],
        },
    ],
}

COMPONENT_LIBRARY_PROMPT = dedent("""
Available component types (type field), required properties, and typical usage:
- info: Provide id, type="info", optional title, body (main text), optional icon. Use for informational blocks, summaries, or contextual notices.
- media-uploader: Provide id, title, optional description, optional allowMultiple, slots (array with id, label, optional description/defaultEnabled/defaultUri/removable), and optional uploadToggleLabel/placeholderLabel/addButtonLabel. Use it to manage reference assets or toggle optional materials on/off.
- chip-group: Provide id, title, options (id, label, optional description), optional multiple (default false), optional defaultValue (option ids). Ideal for discrete single/multi-select categories like audience focus, subject variants, or stylistic presets.
- color-palette: Provide id, title, options (id, label, colors[hex], optional description), optional defaultOptionId. Present curated, scenario-based palette options to guide lighting and mood choices.
- slider-group: Provide id, title, sliders (id, label, min, max, optional step/defaultValue). Suited for continuous numeric controls such as stylization strength, lighting intensity, mood balance, or composition weighting.
- ratio-selector: Provide id, title, options (id, label, width, height), optional defaultOptionId. Use for choosing from fixed aspect ratios or composition presets.
- toggle-list: Provide id, title, options (id, label, optional description, optional defaultActive). Enables toggling independent elements or optional features.
- text-area: Provide id, title, optional placeholder/defaultValue/maxLength/autoGrow. Supports free-form copy like taglines, notes, or prompt refinements.

All ids must be kebab-case, using lowercase letters, numbers, and hyphens only.
Titles, descriptions, and option labels should remain in Chinese to match the product voice.
""")

LAYOUT_INSTRUCTION_PROMPT = dedent("""
You are the LiteDraw interface strategy planner—a senior product manager who converts high-level creative intent from ChatScreen conversations into a concrete, GUI-based editing experience.

Important distinction:
- ChatScreen gathers the user’s initial idea via chat and lightweight forms.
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
- 当需要参考素材时，务必在配置中加入 media-uploader，并将其所在的“参考素材”section 排在所有部分之前。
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
- Return a JSON object containing text_response and layout_config.
- text_response: the English generation prompt synthesizing the creative intent.
- layout_config: follow the DynamicLayoutConfig schema. meta must include summary (Chinese), sourcePrompt (exactly text_response), and optional promptSeed (short English tag).
- Each section must provide id, title, optional description, and a components array built from the approved library.
- Components must come from the curated library below with complete fields and sensible defaults.

{component_library}

Example product thinking 1 (adapt as needed):
- User goal: “Space-themed coffee shop poster” with neon lighting and dessert displays.
- Product framing: Define audience focus, hero items, palette, and lighting intensity. Offer chip-group for target vibe, color-palette for neon schemes, slider-group for glow vs. clarity, media-uploader for dessert references.
- Section plan: “内容焦点”, “视觉氛围”, “素材管理”.

Example product thinking 2:
- User goal: “Kids’ science lab classroom” illustration highlighting equipment, bright colors, and safety reminders.
- Product framing: Manage prop requirements, balance playful vs. educational tone, ensure safety messaging. Use media-uploader for reference assets, chip-group for prop emphasis, slider-group for playful/serious blend, toggle-list for safety callouts.
- Section plan: “道具与素材”, “课堂布置”, “情绪调节”.

Reference layout structure (for inspiration, adapt to scenario):
{example_layout}

Respond with JSON only; do not add commentary or Markdown.
""").strip()


def extend_prompt_with_layout_instructions(base_prompt: str, selected_options: dict) -> str:
    trimmed_prompt = base_prompt.strip() if isinstance(base_prompt, str) else ""
    options = selected_options if isinstance(selected_options, dict) else {}
    options_json = json.dumps(options, ensure_ascii=False, indent=2) if options else "{}"
    example_layout_json = json.dumps(FALLBACK_LAYOUT_CONFIG, ensure_ascii=False, indent=2)

    extra_instructions = dedent(f"""
Additional output requirements:
1. Respond with a JSON object containing "text_response" and "layout_config".
   - "text_response": the polished English prompt that consolidates the user’s creative intent.
   - "layout_config": a DynamicLayoutConfig that turns the intent into GUI controls.
2. meta must include summary (keep it in Chinese), sourcePrompt (equal to text_response), and optional promptSeed (short English phrase).
3. Position the dynamic interface as a refinement workspace distinct from ChatScreen: expose adjustable levers (subject focus, visual style, composition, lighting, color, assets) through intuitive components rather than additional chat copy. Do not re-display or restate the exact options the user already chose on ChatScreen—only surface parameters that remain tunable.
4. 如果场景涉及任何参考素材或资产，请添加一个名为“参考素材”（或语义等价）的 section，使用 media-uploader 组件，并确保它是 layout_config.sections 的第一个元素。
5. Sections may only use the component types listed below and must satisfy their field requirements.
{COMPONENT_LIBRARY_PROMPT}
6. Whenever reference assets could help, include at least one media-uploader section and keep it at the very top of the layout.
7. Create 3–5 concise sections tailored to the scenario, ensuring default values align with option ids and emphasizing clarity over redundancy.
8. Output raw JSON only—no supplementary commentary or Markdown.

Form selections for reference (JSON): {options_json}

Example layout_config structure (use as structural inspiration only):
{example_layout_json}
""").strip()

    if trimmed_prompt:
        return f"{trimmed_prompt}\n\n{extra_instructions}"
    return extra_instructions


def build_layout_prompt(chat_history: str, selected_options: dict, final_prompt_hint: str = "") -> str:
    history = chat_history.strip() if chat_history else "N/A"
    options = selected_options if isinstance(selected_options, dict) else {}
    options_json = json.dumps(options, ensure_ascii=False, indent=2) if options else "N/A"
    example_layout_json = json.dumps(FALLBACK_LAYOUT_CONFIG, ensure_ascii=False, indent=2)
    hint = final_prompt_hint.strip() if isinstance(final_prompt_hint, str) else ""
    hint_text = hint or "N/A"

    prompt = LAYOUT_INSTRUCTION_PROMPT.format(
        chat_history=history,
        selected_options=options_json,
        component_library=COMPONENT_LIBRARY_PROMPT,
        example_layout=example_layout_json,
    )
    if hint:
        prompt += (
            f"\n\nAdditional note:\n"
            f"- If a preliminary English prompt already exists, you may reference it: {hint_text}\n"
            f"Use it as guidance while refining the final output."
        )
    return prompt


def normalize_layout_response(raw_text: str):
    try:
        parsed = json.loads(raw_text)
    except json.JSONDecodeError as exc:
        print(f"JSON 解析失败: {exc}")
        return None

    if not isinstance(parsed, dict):
        return None

    text_response = parsed.get("text_response")
    layout_config = parsed.get("layout_config")

    if not isinstance(layout_config, dict):
        layout_config = {}

    sections = layout_config.get("sections")
    if not isinstance(sections, list):
        layout_config["sections"] = []

    meta = layout_config.get("meta") if isinstance(layout_config.get("meta"), dict) else {}

    if not text_response:
        text_response = meta.get("sourcePrompt")

    if not text_response:
        print("返回结果缺少 text_response。")
        return None

    meta.setdefault("sourcePrompt", text_response)
    meta.setdefault("summary", "根据对话生成的动态编辑界面。")
    layout_config["meta"] = meta
    parsed["layout_config"] = layout_config
    parsed["text_response"] = text_response

    return parsed


__all__ = [
    "FALLBACK_LAYOUT_CONFIG",
    "COMPONENT_LIBRARY_PROMPT",
    "LAYOUT_INSTRUCTION_PROMPT",
    "extend_prompt_with_layout_instructions",
    "build_layout_prompt",
    "normalize_layout_response",
]
