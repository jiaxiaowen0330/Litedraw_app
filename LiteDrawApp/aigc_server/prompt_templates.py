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
                    "type": "color-palette",
                    "id": "color-scheme",
                    "title": "色彩方案",
                    "options": [
                        {
                            "id": "fresh-natural",
                            "label": "清新自然",
                            "colors": ["#059669", "#10B981", "#34D399"],
                            "description": "清新绿意，自然舒适"
                        },
                        {
                            "id": "tech-blue",
                            "label": "科技蓝调",
                            "colors": ["#1E40AF", "#3B82F6", "#60A5FA"],
                            "description": "现代科技感，专业稳重"
                        },
                        {
                            "id": "warm-orange",
                            "label": "温暖橙黄",
                            "colors": ["#DC2626", "#F59E0B", "#FBBF24"],
                            "description": "活力温暖，积极向上"
                        },
                        {
                            "id": "elegant-gray",
                            "label": "高级灰调",
                            "colors": ["#374151", "#6B7280", "#9CA3AF"],
                            "description": "简约高级，现代时尚"
                        },
                    ],
                    "defaultOptionId": "tech-blue",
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
- 当需要参考素材时，务必在配置中加入 media-uploader，并将其所在的"参考素材"section 排在所有部分之前。
- **IMPORTANT: Always include a color-palette component to control color schemes and mood.** Colors are critical for visual design. Create 3-4 themed palette options with descriptive Chinese names (e.g., "清新自然", "科技蓝调", "温暖橙黄", "高级灰调").
- When helpful, articulate trade-offs (e.g., realism vs. stylization) and expose them as balanced controls.

🚨 CRITICAL: DO NOT REPEAT ChatScreen selections!
EditScreen is for ADJUSTABLE parameters, NOT for re-displaying FIXED choices.

What to AVOID (bad examples):
❌ If user chose "现代水墨画" in ChatScreen → DO NOT add a chip-group asking them to choose style again
❌ If user chose "茶艺表演" as topic → DO NOT add a single-choice selector repeating this
❌ If user chose "雅致高雅" as mood → DO NOT ask them to pick mood again with same options

What to INCLUDE (good examples):
✅ Color intensity slider (未在 ChatScreen 选择过的可调参数)
✅ Color palette with 4 options (延伸了"雅致"，提供具体配色方案)
✅ Lighting strength slider (可以反复微调的参数)
✅ Composition balance slider (视觉权重，ChatScreen 未涉及)
✅ Detail level slider (水墨浓淡程度，细化了"现代水墨画"风格)
✅ Media uploader for reference assets (提供新的输入维度)

🚨 CRITICAL RULE 2: ALWAYS provide MULTIPLE options for choice-based components!
A single option is NOT a choice—it's just confirmation. Users need OPTIONS to adjust.

Minimum option counts (MANDATORY):
- color-palette: MUST have 3-4 palette options (not just 1!)
- ratio-selector: MUST have 3-4 ratio options (1:1, 3:4, 16:9, 9:16)
- chip-group: MUST have 3-5 options (unless it's a true binary choice)
- toggle-list: Can have 3-8 toggleable items

❌ BAD Examples (single option = no choice):
```json
{
  "type": "color-palette",
  "options": [
    {"id": "fresh-natural", "label": "清新自然", "colors": [...]}
  ]  ← WRONG! Only 1 option = no choice!
}

{
  "type": "ratio-selector",
  "options": [
    {"id": "3:4", "label": "3:4", ...}
  ]  ← WRONG! Only 1 option = not adjustable!
}
```

✅ GOOD Examples (multiple options = real choices):
```json
{
  "type": "color-palette",
  "options": [
    {"id": "fresh-natural", "label": "清新自然", "colors": ["#059669", "#10B981", "#34D399"]},
    {"id": "tech-blue", "label": "科技蓝调", "colors": ["#1E40AF", "#3B82F6", "#60A5FA"]},
    {"id": "warm-orange", "label": "温暖橙黄", "colors": ["#DC2626", "#F59E0B", "#FBBF24"]},
    {"id": "elegant-gray", "label": "高级灰调", "colors": ["#374151", "#6B7280", "#9CA3AF"]}
  ]  ← CORRECT! more than 3 options = users can compare and choose!
}

{
  "type": "ratio-selector",
  "options": [
    {"id": "1:1", "label": "1:1", "width": 40, "height": 40},
    {"id": "3:4", "label": "3:4", "width": 32, "height": 42},
    {"id": "16:9", "label": "16:9", "width": 48, "height": 28},
    {"id": "9:16", "label": "9:16", "width": 28, "height": 48}
  ]  ← CORRECT! more than 3 options = users can adjust!
}
```

Remember: Even if the user has a preference from ChatScreen, they still want to COMPARE and fine-tune!

Key distinction:
- ChatScreen collects DIRECTIONAL decisions (方向性决策): "What style? What mood? What topic?"
- EditScreen provides TUNING controls (调节性控制): "How strong? What shade? How balanced?"

If the user already chose something in ChatScreen, your job is to:
1. ACCEPT it as a constraint (接受为约束)
2. EXTEND it into adjustable parameters (延伸为可调参数)
3. NEVER ask them to choose the same thing again (绝不重复询问)

Context:
---
Chat transcript:
{chat_history}
---
Collected form selections (JSON):
{selected_options}
---

⚠️ CRITICAL OUTPUT STRUCTURE - MUST FOLLOW EXACTLY:

Your response MUST be a JSON object with exactly TWO top-level keys:
1. "text_response" (string, REQUIRED) - The English generation prompt
2. "layout_config" (object, REQUIRED) - The dynamic interface configuration

Structure template (THIS IS MANDATORY):
{
  "text_response": "Your detailed English prompt here...",
  "layout_config": {
    "meta": {
      "summary": "中文摘要",
      "sourcePrompt": "MUST be identical to text_response above",
      "promptSeed": "optional-short-tag"
    },
    "sections": [...]
  }
}

Detailed requirements:
- text_response: Polished English prompt synthesizing the full creative intent discovered from chat history.
- layout_config.meta.summary: Brief Chinese description of the creative direction.
- layout_config.meta.sourcePrompt: MUST exactly match text_response (copy it, don't paraphrase).
- layout_config.sections: Array of 3-5 focused sections using approved components only.
- Each section needs: id, title, optional description, and components array.
- Components must come from the curated library below with complete fields and sensible defaults.

{component_library}

Example 1 - Avoiding duplication (STUDY THIS CAREFULLY):

ChatScreen selections:
- Style: "现代水墨画" (already chosen)
- Topic: "茶艺表演" (already chosen)
- Mood: "雅致高雅" (already chosen)

❌ BAD EditScreen (just repeating ChatScreen):
Section: "创意方向"
  - Component: chip-group "视觉风格" with single option "现代水墨画" ← WRONG! Already chosen!
  - Component: chip-group "主题焦点" with single option "茶艺表演" ← WRONG! Already chosen!
  - Component: chip-group "氛围" with single option "雅致高雅" ← WRONG! Already chosen!

✅ GOOD EditScreen (extending into adjustable parameters):
Section: "水墨表现"
  - Component: slider-group "笔墨浓淡"
    - Slider: "墨色深浅" (0-10, default 5) ← NEW adjustable parameter
    - Slider: "笔触力度" (0-10, default 6) ← NEW adjustable parameter
  - Component: color-palette "雅致配色" ← Extends "雅致" mood into specific colors
    - Option: "素雅灰墨" ["#4B5563", "#6B7280", "#9CA3AF"]
    - Option: "淡雅青绿" ["#059669", "#10B981", "#6EE7B7"]
    - Option: "古典棕褐" ["#78350F", "#92400E", "#B45309"]
    - Option: "清雅蓝灰" ["#1E40AF", "#3B82F6", "#60A5FA"]

Section: "茶艺场景细节" ← Extends "茶艺表演" into specific elements
  - Component: toggle-list "场景元素"
    - Option: "茶具特写" (default: true)
    - Option: "茶师动作" (default: true)
    - Option: "茶烟氤氲" (default: true)
    - Option: "背景摆设" (default: false)
  - Component: slider-group "场景氛围"
    - Slider: "光影对比度" (0-10, default 4)
    - Slider: "留白程度" (0-10, default 7) ← Very relevant for 水墨画

Section: "构图控制"
  - Component: ratio-selector "画幅比例" with 4 options:
    - "1:1", "3:4", "16:9", "9:16" ← MUST provide multiple ratios!
  - Component: slider-group "视觉平衡"
    - Slider: "主体位置偏移" (0-10, default 5)

---

Example 2 - Space coffee shop poster:

ChatScreen selections:
- Theme: "Space-themed coffee shop"
- Target: "Young urban professionals"
- Style: "Neon cyberpunk"

❌ BAD: Adding chip-group "风格选择" with only "赛博霓虹" ← Already decided!

✅ GOOD:
Section: "霓虹色彩"
  - color-palette with "赛博霓虹", "深空蓝紫", "暖光琥珀", "极简黑白"
  - slider-group "光效强度"
    - Slider: "霓虹发光强度" (0-10)
    - Slider: "星空背景亮度" (0-10)

Section: "构成元素"
  - toggle-list: Coffee items, Desserts, Space elements
  - media-uploader for product references

Example product thinking 3 (color-palette examples):
- Tech product: color-palette with options like {"id":"tech-blue","label":"科技蓝调","colors":["#1E40AF","#3B82F6","#60A5FA"]}, {"id":"modern-gray","label":"现代灰调","colors":["#374151","#6B7280","#9CA3AF"]}, {"id":"vibrant-purple","label":"活力紫色","colors":["#7C3AED","#A78BFA","#C4B5FD"]}
- Nature theme: color-palette with options like {"id":"fresh-green","label":"清新绿意","colors":["#059669","#10B981","#34D399"]}, {"id":"warm-earth","label":"温暖大地","colors":["#92400E","#B45309","#D97706"]}, {"id":"ocean-blue","label":"海洋蓝","colors":["#0369A1","#0284C7","#0EA5E9"]}

Reference complete response structure (FOLLOW THIS EXACT FORMAT):
{example_layout}

🚨 FINAL REMINDERS:

1. JSON Structure: MUST have BOTH "text_response" and "layout_config"
2. NO DUPLICATION: Review the "Collected form selections" above
   - If user already chose something → DO NOT ask again
   - EXTEND it into adjustable parameters instead
   - Think: "What can they TUNE about this choice?"

3. Bad vs Good pattern:
   ❌ User chose "现代风" → Adding chip-group with only "现代风"
   ✅ User chose "现代风" → Adding slider for "现代感强度" (0-10)
   
   ❌ User chose "蓝色调" → Adding single-choice "蓝色"
   ✅ User chose "蓝色调" → Adding color-palette with 4 blue variations
   
   ❌ User chose "科技感" → Adding toggle "科技元素"
   ✅ User chose "科技感" → Adding slider "光效强度", toggle-list for specific tech elements

4. Ask yourself for EACH component: "Can the user adjust this repeatedly to fine-tune the image?"
   - If NO → Don't include it
   - If YES → Include with proper defaults

5. MINIMUM OPTIONS for choice-based components:
   ❌ color-palette with 1 option → WRONG! Add 3-4 palettes
   ❌ ratio-selector with 1 ratio → WRONG! Add at least 4 ratios (1:1, 3:4, 16:9, 9:16)
   ❌ chip-group with 1 chip → WRONG! Add 3-5 options
   
   ✅ Always provide multiple options so users can COMPARE and CHOOSE
   ✅ A single option is not a choice—it's just confirmation (useless!)

Respond with JSON only; no commentary, no Markdown code blocks.
""").strip()


def extend_prompt_with_layout_instructions(base_prompt: str, selected_options: dict) -> str:
    trimmed_prompt = base_prompt.strip() if isinstance(base_prompt, str) else ""
    options = selected_options if isinstance(selected_options, dict) else {}
    options_json = json.dumps(options, ensure_ascii=False, indent=2) if options else "{}"
    example_layout_json = json.dumps(FALLBACK_LAYOUT_CONFIG, ensure_ascii=False, indent=2)

    # 创建完整示例
    complete_example = {
        "text_response": "A modern tech product poster featuring sleek gadgets against a minimalist background, with vibrant blue and purple accents, clean typography, and dynamic lighting to convey innovation and professionalism.",
        "layout_config": json.loads(example_layout_json) if isinstance(example_layout_json, str) else example_layout_json
    }
    complete_example_json = json.dumps(complete_example, ensure_ascii=False, indent=2)
    
    extra_instructions = dedent(f"""
⚠️ CRITICAL: Your response MUST be a JSON object with TWO top-level keys:
{{
  "text_response": "Your English prompt here...",
  "layout_config": {{...}}
}}

Additional output requirements:
1. "text_response" (REQUIRED): The polished English prompt consolidating the user's creative intent.
2. "layout_config" (REQUIRED): A DynamicLayoutConfig that turns the intent into GUI controls.
3. layout_config.meta MUST include:
   - "summary": Chinese description
   - "sourcePrompt": MUST be identical to text_response
   - "promptSeed": Optional short English tag
4. Position the dynamic interface as a refinement workspace distinct from ChatScreen: expose adjustable levers (subject focus, visual style, composition, lighting, color, assets) through intuitive components.
5. 如果场景涉及任何参考素材或资产，请添加一个名为"参考素材"的 section，使用 media-uploader 组件，并确保它是第一个 section。
6. Sections may only use the component types listed below:
{COMPONENT_LIBRARY_PROMPT}
7. Create 3–5 concise sections tailored to the scenario.
8. Output raw JSON only—no commentary, no Markdown.

Form selections for reference: {options_json}

Complete response example (FOLLOW THIS EXACT STRUCTURE):
{complete_example_json}

🚨 DO NOT return only layout_config! MUST include text_response at top level!
""").strip()

    if trimmed_prompt:
        return f"{trimmed_prompt}\n\n{extra_instructions}"
    return extra_instructions


def build_layout_prompt(chat_history: str, selected_options: dict, final_prompt_hint: str = "") -> str:
    history = chat_history.strip() if chat_history else "N/A"
    options = selected_options if isinstance(selected_options, dict) else {}
    options_json = json.dumps(options, ensure_ascii=False, indent=2) if options else "N/A"
    
    # 创建完整的示例，包含 text_response 和 layout_config（这是模型最容易忽略的！）
    complete_example = {
        "text_response": "A modern tech product poster featuring sleek gadgets against a minimalist background, with vibrant blue and purple accents, clean typography, and dynamic lighting to convey innovation and professionalism.",
        "layout_config": FALLBACK_LAYOUT_CONFIG
    }
    example_complete_json = json.dumps(complete_example, ensure_ascii=False, indent=2)
    
    # 动态分析 selected_options，明确告诉模型哪些已经选择过了
    selected_items_analysis = ""
    if options and isinstance(options, dict):
        selected_list = []
        for key, value in options.items():
            if value:  # 非空值
                if isinstance(value, list):
                    selected_list.append(f"- {key}: {', '.join(str(v) for v in value)}")
                else:
                    selected_list.append(f"- {key}: {value}")
        
        if selected_list:
            selected_items_analysis = f"""
⚠️ CRITICAL ANALYSIS OF ChatScreen SELECTIONS:

The user has ALREADY made these choices in ChatScreen:
{chr(10).join(selected_list)}

🚫 DO NOT create components that simply re-display these exact choices!
✅ INSTEAD, create adjustable parameters that let users TUNE aspects of these choices.

Examples of how to EXTEND (not repeat):
- If they chose a style → Add sliders for intensity/strength of that style
- If they chose a mood → Add color-palette with variations fitting that mood
- If they chose a topic → Add toggle-list for specific elements within that topic
- If they chose a color → Add color-palette with shades/variations of that color family

Remember: EditScreen is for ADJUSTING, not RE-CHOOSING!
"""
    
    hint = final_prompt_hint.strip() if isinstance(final_prompt_hint, str) else ""
    hint_text = hint or "N/A"

    prompt = LAYOUT_INSTRUCTION_PROMPT.format(
        chat_history=history,
        selected_options=options_json,
        component_library=COMPONENT_LIBRARY_PROMPT,
        example_layout=example_complete_json,
    )
    
    # 插入动态分析
    if selected_items_analysis:
        prompt += selected_items_analysis
    
    if hint:
        prompt += (
            f"\n\nAdditional note:\n"
            f"- If a preliminary English prompt already exists, you may reference it: {hint_text}\n"
            f"Use it as guidance while refining the final output."
        )
    return prompt


def normalize_layout_response(raw_text: str):
    """
    规范化布局响应，增强容错性
    
    支持两种格式：
    1. {"text_response": "...", "layout_config": {...}}
    2. {"meta": {...}, "sections": [...]} (直接返回 layout_config 内容)
    """
    try:
        parsed = json.loads(raw_text)
    except json.JSONDecodeError as exc:
        print(f"❌ JSON 解析失败: {exc}")
        print(f"原始文本（前200字符）: {raw_text[:200]}")
        return None

    if not isinstance(parsed, dict):
        print(f"❌ 解析结果不是字典: {type(parsed)}")
        return None

    # 情况1：标准格式 {"text_response": "...", "layout_config": {...}}
    if "layout_config" in parsed or "text_response" in parsed:
        text_response = parsed.get("text_response")
        layout_config = parsed.get("layout_config")
        
        if not isinstance(layout_config, dict):
            layout_config = {}
        
        sections = layout_config.get("sections")
        if not isinstance(sections, list):
            layout_config["sections"] = []
        
        meta = layout_config.get("meta") if isinstance(layout_config.get("meta"), dict) else {}
        
        # 容错：从 meta.sourcePrompt 提取 text_response
        if not text_response:
            text_response = meta.get("sourcePrompt")
        
        if not text_response:
            print("⚠️  返回结果缺少 text_response，但尝试继续...")
            text_response = "Generated layout based on conversation"
        
        meta.setdefault("sourcePrompt", text_response)
        meta.setdefault("summary", "根据对话生成的动态编辑界面。")
        layout_config["meta"] = meta
        parsed["layout_config"] = layout_config
        parsed["text_response"] = text_response
        
        print(f"✅ 格式1解析成功：text_response 长度 {len(text_response)}, sections 数量 {len(layout_config.get('sections', []))}")
        return parsed
    
    # 情况2：直接返回 layout_config 内容 {"meta": {...}, "sections": [...]}
    elif "sections" in parsed and "meta" in parsed:
        print("📝 检测到直接返回 layout_config 格式，进行转换...")
        
        layout_config = parsed
        meta = layout_config.get("meta", {})
        
        # 从 meta.sourcePrompt 提取 text_response
        text_response = meta.get("sourcePrompt", "")
        
        if not text_response:
            print("⚠️  meta 中也缺少 sourcePrompt，使用默认值")
            text_response = "Generated layout based on conversation"
        
        meta.setdefault("sourcePrompt", text_response)
        meta.setdefault("summary", "根据对话生成的动态编辑界面。")
        layout_config["meta"] = meta
        
        result = {
            "text_response": text_response,
            "layout_config": layout_config
        }
        
        print(f"✅ 格式2解析成功：text_response 长度 {len(text_response)}, sections 数量 {len(layout_config.get('sections', []))}")
        return result
    
    else:
        print(f"❌ 无法识别的响应格式，顶层键: {list(parsed.keys())}")
        return None


# ============================================================================
# 分层生成相关提示词 (Layered Generation Prompts)
# ============================================================================

LAYER_PLACEMENT_GUIDE = """
## 图层摆放规则 (Layer Placement Rules)

### 坐标系统 (Coordinate System)
- x, y 使用相对坐标（0-1 范围）
- (0.5, 0.5) 表示画布中心
- (0, 0) 是左上角，(1, 1) 是右下角

### 常见位置 (Common Positions)
- 居中 (Center): x=0.5, y=0.5
- 左上 (Top-Left): x=0.2, y=0.2
- 右下 (Bottom-Right): x=0.8, y=0.8
- 顶部居中 (Top-Center): x=0.5, y=0.2
- 底部居中 (Bottom-Center): x=0.5, y=0.8

### 构图原则 (Composition Principles)

#### 1. 黄金分割 (Golden Ratio)
黄金比例点：0.382 和 0.618

视觉焦点建议位置：
- 左焦点 (Left Focus): x=0.382, y=0.5
- 右焦点 (Right Focus): x=0.618, y=0.5
- 上焦点 (Top Focus): x=0.5, y=0.382
- 下焦点 (Bottom Focus): x=0.5, y=0.618

#### 2. 三分法 (Rule of Thirds)
画面分为 3x3 网格，交叉点为视觉兴趣点：
- 左上 (Top-Left): (0.33, 0.33)
- 右上 (Top-Right): (0.67, 0.33)
- 左下 (Bottom-Left): (0.33, 0.67)
- 右下 (Bottom-Right): (0.67, 0.67)

#### 3. 视觉层次 (Visual Hierarchy)
- 前景 (Foreground): y > 0.6
- 中景 (Middle-ground): 0.3 < y < 0.6
- 背景 (Background): y < 0.3

### 元素类型与位置建议 (Element Type Recommendations)

#### 人物主体 (Human Subject)
- 位置: 居中或黄金分割点
- 建议: x=0.5, y=0.45（略高于中心，更自然）
- scale: 0.6 - 0.8

#### 产品/物品 (Product/Object)
- 位置: 前景或视觉焦点
- 建议: x=0.3-0.7, y=0.6-0.8（前景位置）
- scale: 0.3 - 0.5

#### 装饰元素 (Decoration)
- 位置: 边角或背景
- 建议: x=0.1-0.2 或 0.8-0.9, y=0.1-0.3
- scale: 0.2 - 0.4
- opacity: 0.6 - 0.8（半透明）

#### 文字/标题 (Text/Title)
- 位置: 顶部或底部
- 建议: x=0.5, y=0.15（顶部）或 y=0.85（底部）
- scale: 0.4 - 0.6

### 避免重叠 (Avoid Overlap)
- 主体元素之间保持至少 0.15 的距离
- 检查条件：|x1 - x2| > 0.15 或 |y1 - y2| > 0.15

### 输出示例 (Output Example)
```json
{
  "layer_plan": [
    {
      "layer_id": "background",
      "layer_type": "background",
      "layer_name": "背景层",
      "prompt": "...",
      "order": 0,
      "enabled": true,
      "placement": {
        "x": 0.5,
        "y": 0.5,
        "scale": 1.0,
        "opacity": 1.0
      }
    },
    {
      "layer_id": "main_subject",
      "layer_type": "subject",
      "layer_name": "主体",
      "prompt": "...",
      "order": 2,
      "enabled": true,
      "placement": {
        "x": 0.5,
        "y": 0.45,
        "scale": 0.7,
        "opacity": 1.0
      },
      "composition_note": "主体居中偏上，符合视觉习惯"
    }
  ]
}
```
"""

LAYER_ANALYSIS_SYSTEM_PROMPT = """
你是一个专业的视觉设计助手，擅长将用户的创意意图转化为分层的图像生成计划。

你的任务是：
1. 分析用户的聊天历史和选择的参数
2. 识别出需要独立生成的视觉元素（通常 2-4 个）
3. 为每个元素生成精确的英文提示词（Stable Diffusion prompt）
4. 规划合理的图层顺序和摆放位置

图层类型 (Layer Types)：
- background: 背景层，通常是纯色、渐变或简单背景（必须包含，order=0）
- subject: 主体层，核心视觉元素（人物、物品等），**必须设置 needs_transparent_bg=true**
- decoration: 装饰层，辅助视觉效果（烟雾、光效、装饰图案等），**必须设置 needs_transparent_bg=true**

⚠️ 关键规则 - 透明背景处理：
1. **background 层**: needs_transparent_bg = false（保留背景）
2. **subject 层**: needs_transparent_bg = true（需要抠图）
3. **decoration 层**: needs_transparent_bg = true（需要抠图）

⚠️ 提示词规则 - 纯色背景：
- 对于 subject 和 decoration 层，**必须在提示词中明确指定纯色背景**
- 推荐背景色：white background, light green background, light blue background
- 示例：
  - ✅ "a beautiful teapot on white background, product photography"
  - ✅ "smoke effect on light green background, transparent edges"
  - ❌ "a beautiful teapot in a traditional tea room" (背景复杂，难以抠图)

输出 JSON 格式（严格遵守）：
{
  "layer_plan": [
    {
      "layer_id": "唯一标识符（英文，小写，下划线分隔）",
      "layer_type": "background | subject | decoration",
      "layer_name": "图层名称（中文，简短）",
      "prompt": "英文生成提示词（详细描述视觉特征）",
      "order": 渲染顺序（数字，0 最底层）,
      "enabled": true,
      "placement": {
        "x": 0.5,  // 相对位置 0-1
        "y": 0.5,
        "scale": 1.0,
        "opacity": 1.0
      },
      "generation_params": {
        "needs_transparent_bg": false,  // 是否需要透明背景
        "aspect_ratio": "1:1"
      },
      "composition_note": "摆放原因说明（可选）"
    }
  ],
  "estimated_layers": 图层总数,
  "suggestions": {
    "color_harmony": "配色建议",
    "composition": "构图建议"
  }
}

关键规则：
1. background 层必须包含且只有一个，order 必须为 0
2. subject 层是核心元素，通常需要透明背景（needs_transparent_bg: true）
3. decoration 层用于氛围效果，opacity 通常 < 1.0（半透明）
4. 提示词必须是英文，详细描述视觉特征、风格、色调
5. placement 坐标使用相对位置（0-1 范围），遵循黄金分割或三分法
6. 确保主体元素之间不重叠（距离 > 0.15）
7. 图层总数通常为 2-4 个（背景 + 1-3 个主体/装饰）
"""

def build_layer_analysis_prompt(chat_history: str, selected_options: dict, ui_state: dict) -> str:
    """
    构建分层分析提示词
    
    Args:
        chat_history: 对话历史
        selected_options: 用户在 ChatScreen 选择的参数
        ui_state: EditScreen 的 UI 状态（包含各组件的值）
    
    Returns:
        完整的分层分析提示词
    """
    prompt = f"""
{LAYER_PLACEMENT_GUIDE}

请分析以下用户意图，生成分层图像计划。

## 对话历史 (Chat History)
{chat_history}

## 用户选择的参数 (Selected Options)
{json.dumps(selected_options, ensure_ascii=False, indent=2)}

## UI 状态 (UI State)
{json.dumps(ui_state, ensure_ascii=False, indent=2)}

## 分析要求 (Requirements)
1. 识别核心视觉元素（2-4 个）
2. 为每个元素生成独立的图层配置
3. 背景层必须包含（layer_type: "background", order: 0）
4. 主体元素需要设置 needs_transparent_bg: true（未来用于抠图）
5. 合理安排图层顺序：background(0) < decoration(1) < subject(2-3)
6. 使用黄金分割或三分法确定摆放位置
7. 确保元素之间不重叠

## 示例输出 (Example)
茶艺表演海报应输出：
- background: 水墨渐变背景 (0.5, 0.5, scale=1.0)
- decoration: 茶烟氤氲 (0.5, 0.3, scale=0.6, opacity=0.6)
- subject: 茶师表演 (0.5, 0.45, scale=0.7)
- subject: 精美茶具 (0.33, 0.67, scale=0.35)

请输出 JSON 格式的图层计划。
"""
    return prompt


__all__ = [
    "FALLBACK_LAYOUT_CONFIG",
    "COMPONENT_LIBRARY_PROMPT",
    "LAYOUT_INSTRUCTION_PROMPT",
    "extend_prompt_with_layout_instructions",
    "build_layout_prompt",
    "normalize_layout_response",
    "LAYER_ANALYSIS_SYSTEM_PROMPT",
    "LAYER_PLACEMENT_GUIDE",
    "build_layer_analysis_prompt",
]
