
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
""")

LAYOUT_INSTRUCTION_PROMPT = dedent("""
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
""").strip()


def extend_prompt_with_layout_instructions(base_prompt: str, selected_options: dict) -> str:
    trimmed_prompt = base_prompt.strip() if isinstance(base_prompt, str) else ""
    options = selected_options if isinstance(selected_options, dict) else {}
    options_json = json.dumps(options, ensure_ascii=False, indent=2) if options else "{}"
    example_layout_json = json.dumps(FALLBACK_LAYOUT_CONFIG, ensure_ascii=False, indent=2)

    extra_instructions = dedent(f"""
额外输出要求：
1. 以 JSON 对象形式回复，键为 "text_response" 和 "layout_config"。
   - "text_response": 你原本会输出的英文提示词，保持自然连贯且覆盖关键信息。
   - "layout_config": 依据 DynamicLayoutConfig 结构生成的配置，需包含 meta 与 sections。
2. meta 中需要包含 summary（中文）、sourcePrompt（等于 text_response）、可选 promptSeed（英文短语）。
3. sections 中只允许使用以下组件类型，并满足字段要求：
{COMPONENT_LIBRARY_PROMPT}
4. 根据当前需求自定义 3-5 个 section，合理设置默认值，保证 options 的 id 与 defaultValue 一致。
5. 仅输出 JSON，不要添加额外说明或 Markdown。

供参考的表单选择项（JSON）：{options_json}

示例 layout_config 结构（请结合实际需求重新生成内容）：
{example_layout_json}
""").strip()

    if trimmed_prompt:
        return f"{trimmed_prompt}\n\n{extra_instructions}"
    return extra_instructions


def build_layout_prompt(chat_history: str, selected_options: dict, final_prompt_hint: str = "") -> str:
    history = chat_history.strip() if chat_history else "无"
    options = selected_options if isinstance(selected_options, dict) else {}
    options_json = json.dumps(options, ensure_ascii=False, indent=2) if options else "无"
    example_layout_json = json.dumps(FALLBACK_LAYOUT_CONFIG, ensure_ascii=False, indent=2)
    hint = final_prompt_hint.strip() if isinstance(final_prompt_hint, str) else ""
    hint_text = hint or "无"

    prompt = LAYOUT_INSTRUCTION_PROMPT.format(
        chat_history=history,
        selected_options=options_json,
        component_library=COMPONENT_LIBRARY_PROMPT,
        example_layout=example_layout_json,
    )
    if hint:
        prompt += f"\n\n额外提示：\n- 如果已经生成了初步英文提示词，可参考：{hint_text}\n请基于该提示词优化最终输出。"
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
