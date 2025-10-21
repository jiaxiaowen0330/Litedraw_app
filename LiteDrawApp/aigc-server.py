
# server.py (最终修正版 - 已添加文本生成接口)

from flask import Flask, request, jsonify
from flask_cors import CORS
from google import genai
from google.genai import types
from io import BytesIO
from textwrap import dedent
import base64
import json
import os

app = Flask(__name__)
CORS(app)

# --- Google AI Studio API 配置 ---
# 确保你已经在环境中设置了 GEMINI_API_KEY
API_KEY = os.getenv('GEMINI_API_KEY')
if not API_KEY:
    raise ValueError("GEMINI_API_KEY 环境变量未设置！")

# 初始化客户端
# genai.configure(api_key=API_KEY) # 老版本的配置方式
# model = genai.GenerativeModel('gemini-1.5-flash')
client = genai.Client(api_key=API_KEY) # 新版本的客户端初始化方式，保持不变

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
        prompt += f"\n\nAdditional note:\n- If a preliminary English prompt already exists, you may reference it: {hint_text}\nUse it as guidance while refining the final output."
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

# --- 接口1: 生成图片 ---
@app.route('/generate-image', methods=['POST'])
def generate_image_handler():
    json_data = request.get_json()
    if not json_data or 'prompt' not in json_data:
        return jsonify({'error': '请求失败，请在 JSON body 中提供 "prompt" 字段'}), 400

    prompt = json_data['prompt']
    print(f"收到图片生成请求，prompt: {prompt}")

    try:
        # 使用专门用于生成图片的模型
        print("开始调用 Gemini 生成图片...")
        response = client.models.generate_content(
            model="gemini-2.0-flash-preview-image-generation",
            contents=prompt,
            config=types.GenerateContentConfig(
              response_modalities=['TEXT', 'IMAGE']
            )
        )

        # 遍历返回的部分，找到图片数据
        if response.candidates and response.candidates[0].content.parts:
            for part in response.candidates[0].content.parts:
                if part.inline_data and part.inline_data.mime_type.startswith('image/'):
                    image_bytes = part.inline_data.data
                    base64_image = base64.b64encode(image_bytes).decode('utf-8')
                    print("图片生成成功，以 Base64 格式返回。")
                    return jsonify({
                        'prompt': prompt,
                        'image_base64': base64_image
                    })

        # 如果循环结束都没有找到图片，返回错误
        print("API 返回结果中未找到图片数据。")
        return jsonify({'error': 'API 返回结果中未找到图片'}), 500

    except Exception as e:
        print(f"图片生成时发生错误: {e}")
        return jsonify({'error': f'服务器内部错误: {e}'}), 500

# --- 接口2: 生成文字 (新增) ---
@app.route('/generate-text', methods=['POST'])
def generate_text_handler():
    json_data = request.get_json()
    if not json_data or 'prompt' not in json_data:
        return jsonify({'error': '请求失败，请在 JSON body 中提供 "prompt" 字段'}), 400

    prompt = json_data['prompt']
    print(f"收到文本生成请求，prompt: {prompt}")

    try:
        # 使用强大的文本模型，如 gemini-1.5-flash
        # 注意：这里的模型名称与生成图片所用的不同
        print("开始调用 Gemini 生成文本...")
        response = client.models.generate_content(
            model="gemini-2.5-flash",  # 这是一个高效的文本模型
            contents=prompt
        )
        
        # 直接从 response.text 获取文本回复
        text_response = response.text
        print(f"文本生成成功: {text_response}")

        return jsonify({
            'prompt': prompt,
            'text_response': text_response
        })

    except Exception as e:
        print(f"文本生成时发生错误: {e}")
        return jsonify({'error': f'服务器内部错误: {e}'}), 500
    
# --- 接口3: 生成结构化JSON (新增) ---
@app.route('/generate-json', methods=['POST'])
def generate_json_handler():
    json_data = request.get_json()
    if not json_data or 'prompt' not in json_data:
        return jsonify({'error': '请求失败，请在 JSON body 中提供 "prompt" 字段'}), 400

    prompt = json_data['prompt']
    print(f"收到文本生成请求，prompt: {prompt}")

    try:
        # 使用强大的文本模型，如 gemini-1.5-flash
        # 注意：这里的模型名称与生成图片所用的不同
        print("开始调用 Gemini 生成结构化 JSON...")
        response = client.models.generate_content(
            model="gemini-2.5-flash",  # 这是一个高效的文本模型
            contents=prompt,
            config={
                "response_mime_type": "application/json",
            },
        )
        
        # 直接从 response.text 获取文本回复
        text_response = response.text
        print(f"JSON生成成功: {text_response}")

        return jsonify({
            'prompt': prompt,
            'text_response': text_response
        })

    except Exception as e:
        print(f"文本生成时发生错误: {e}")
        return jsonify({'error': f'服务器内部错误: {e}'}), 500


@app.route('/generate-layout', methods=['POST'])
def generate_layout_handler():
    json_data = request.get_json() or {}
    chat_history = json_data.get('chat_history', '')
    selected_options = json_data.get('selected_options', {})
    prompt_hint = json_data.get('prompt_hint', '')
    prompt_template = json_data.get('prompt', '')

    if not chat_history and not prompt_hint and not prompt_template:
        return jsonify({'error': '请提供 chat_history 或 prompt_hint 以生成界面配置。'}), 400

    if prompt_template:
        layout_prompt = extend_prompt_with_layout_instructions(prompt_template, selected_options)
    else:
        layout_prompt = build_layout_prompt(chat_history, selected_options, prompt_hint)

    print("生成动态界面请求上下文：")
    print(layout_prompt[:1000])

    try:
        print("开始调用 Gemini 生成动态界面配置...")
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=layout_prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.4,
            ),
        )
        raw_text = response.text
        print(f"模型返回：{raw_text[:800]}")

        normalized = normalize_layout_response(raw_text)
        if normalized:
            print("动态界面配置生成成功。")
            return jsonify(normalized)

        print("模型返回结果无效，使用兜底配置。")
    except Exception as e:
        print(f"生成动态界面失败: {e}")

    fallback_prompt = prompt_hint if isinstance(prompt_hint, str) and prompt_hint else "Prompt generation failed. Please retry."
    if prompt_template and fallback_prompt == prompt_hint:
        fallback_prompt = "Prompt generation failed. Please retry."
    fallback_layout = json.loads(json.dumps(FALLBACK_LAYOUT_CONFIG))
    fallback_layout['meta']['sourcePrompt'] = fallback_prompt
    return jsonify({
        'text_response': fallback_prompt,
        'layout_config': fallback_layout,
        'error': 'fallback_layout_used',
    }), 200


if __name__ == '__main__':
    # 启动服务器，监听在 5001 端口
    app.run(host='0.0.0.0', port=5001)
