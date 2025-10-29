
# server.py (最终修正版 - 已添加文本生成接口)

from flask import Flask, request, jsonify
from flask_cors import CORS
from google import genai
from google.genai import types
import base64
import json
import os
from prompt_templates import (
    FALLBACK_LAYOUT_CONFIG,
    build_layout_prompt,
    extend_prompt_with_layout_instructions,
    normalize_layout_response,
)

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
        print(f"📝 提示词长度: {len(layout_prompt)} 字符")
        
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=layout_prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.3,  # 降低温度提高确定性
            ),
        )
        raw_text = response.text
        
        print(f"📄 模型返回长度: {len(raw_text)} 字符")
        print(f"📄 模型返回（前500字符）：{raw_text[:500]}")

        normalized = normalize_layout_response(raw_text)
        if normalized:
            print("✅ 动态界面配置生成成功！")
            return jsonify(normalized)

        print("⚠️  模型返回结果无效，使用兜底配置。")
    except Exception as e:
        print(f"❌ 生成动态界面失败: {e}")
        import traceback
        traceback.print_exc()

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
