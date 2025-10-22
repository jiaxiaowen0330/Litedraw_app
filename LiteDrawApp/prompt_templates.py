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
- media-uploader: Provide id, title, optional description, optional allowMultiple, slots (array with id, label, optional description/defaultEnabled/defaultUri/removable), and optional uploadToggleLabel/placeholderLabel/addButtonLabel. Manages reference assets or placeholder media with clear slot definitions.
- chip-group: Provide id, title, options (id, label, optional description), optional multiple (default false), optional defaultValue (option ids). Ideal for discrete single/multi-select categories like audience, goals, or style tags.
- color-palette: Provide id, title, options (id, label, colors[hex], optional description), optional defaultOptionId. Presents curated color schemes for quick selection.
- slider-group: Provide id, title, sliders (id, label, min, max, optional step/defaultValue). Suited for continuous numeric controls such as style weights or intensity sliders.
- ratio-selector: Provide id, title, options (id, label, width, height), optional defaultOptionId. Use for choosing from fixed aspect ratios or composition presets.
- toggle-list: Provide id, title, options (id, label, optional description, optional defaultActive). Enables toggling independent elements or optional features.
- text-area: Provide id, title, optional placeholder/defaultValue/maxLength/autoGrow. Supports free-form copy like taglines, notes, or prompt refinements.

All ids must be kebab-case, using lowercase letters, numbers, and hyphens only.
Titles, descriptions, and option labels should remain in Chinese to match the product voice.
""")

LAYOUT_INSTRUCTION_PROMPT = dedent("""
You are the LiteDraw interface strategy planner. Design a dynamic editing configuration based on the conversation context.

Context:
---
Chat transcript:
{chat_history}
---
Collected form selections (JSON):
{selected_options}
---

Tasks:
1. Summarize the user’s creative intent and produce a fluent English final prompt for a text-to-image model, covering subject, style, mood, lighting, composition, and other key cues.
2. Build a DynamicLayoutConfig that helps the user refine or adjust their idea. Organize 3–5 sections with at least one component each, focusing on the most relevant controls.

Output requirements:
- Return a JSON object containing text_response and layout_config.
- text_response: your English prompt for image generation.
- layout_config: follow the DynamicLayoutConfig schema. meta must include summary (write it in Chinese), sourcePrompt (exactly text_response), and optional promptSeed (short English tag).
- Each section requires id, title, optional description, and a components array.
- Components must come from the curated library above with complete fields and sensible defaults.

{component_library}

Example reasoning 1 (analyze before outputting JSON):
- User goal: “Space-themed coffee shop poster” highlighting neon lighting and dessert displays.
- Reasoning: Focus on hero products, lighting mood, palette, and copy. Use media-uploader for assets, toggle-list for highlights, chip-group for audience/goal, and color-palette for neon scheme.
- Section plan: “Content Highlights,” “Visual Mood,” and “Copywriting,” populated with toggle-list, color-palette, text-area, etc.

Example reasoning 2 (adapt the logic as needed):
- User goal: Illustrate a “kids’ science lab classroom” with equipment, bright colors, and safety reminders.
- Reasoning: Manage lab assets, choose classroom style, craft safety copy. Use media-uploader for assets, chip-group for scene details, slider-group to balance playful vs. serious tone.
- Section plan: “Asset Management,” “Scene Setup,” and “Atmosphere Tuning,” pairing media-uploader, chip-group, slider-group respectively.

Reference layout structure (adapt to the current request):
{example_layout}

Respond with JSON only; do not add extra commentary or Markdown.
""").strip()


def extend_prompt_with_layout_instructions(base_prompt: str, selected_options: dict) -> str:
    trimmed_prompt = base_prompt.strip() if isinstance(base_prompt, str) else ""
    options = selected_options if isinstance(selected_options, dict) else {}
    options_json = json.dumps(options, ensure_ascii=False, indent=2) if options else "{}"
    example_layout_json = json.dumps(FALLBACK_LAYOUT_CONFIG, ensure_ascii=False, indent=2)

    extra_instructions = dedent(f"""
Additional output requirements:
1. Respond with a JSON object containing "text_response" and "layout_config".
   - "text_response": the natural, detailed English prompt you would produce.
   - "layout_config": follow the DynamicLayoutConfig structure with meta and sections.
2. meta must include summary (keep it in Chinese), sourcePrompt (equal to text_response), and optional promptSeed (short English phrase).
3. Sections may only use the component types listed below and must satisfy their field requirements.
{COMPONENT_LIBRARY_PROMPT}
4. Whenever reference assets could help, include at least one media-uploader section with clearly labeled slots (when uncertain, default to providing one).
5. Create 3–5 sections tailored to the scenario, ensuring default values align with option ids.
6. Output raw JSON only—no supplementary commentary or Markdown.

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
