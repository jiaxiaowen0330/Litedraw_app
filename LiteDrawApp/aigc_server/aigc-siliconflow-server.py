# -*- coding: utf-8 -*-
"""
SiliconFlow (硅基流动) AIGC 服务器
支持文本生成和图片生成
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import json
import os
import base64
from io import BytesIO

from prompt_templates import (
    FALLBACK_LAYOUT_CONFIG,
    build_layout_prompt,
    extend_prompt_with_layout_instructions,
    normalize_layout_response,
    LAYER_ANALYSIS_SYSTEM_PROMPT,
    build_layer_analysis_prompt,
)

app = Flask(__name__)
CORS(app)

# ===================================
# 配置
# ===================================

# SiliconFlow API 配置
SILICONFLOW_API_KEY = os.getenv('SILICONFLOW_API_KEY')
if not SILICONFLOW_API_KEY:
    raise ValueError("SILICONFLOW_API_KEY 环境变量未设置！请运行: export SILICONFLOW_API_KEY='sk-your-key'")

# API 基础地址
SILICONFLOW_BASE_URL = 'https://api.siliconflow.cn/v1'

# API 端点
IMAGE_API_URL = 'https://api.siliconflow.cn/v1/images/generations'
CHAT_API_URL = 'https://api.siliconflow.cn/v1/chat/completions'

# 模型配置
DEFAULT_TEXT_MODEL = os.getenv('SILICONFLOW_TEXT_MODEL', 'Tongyi-Zhiwen/QwenLong-L1-32B')
DEFAULT_IMAGE_MODEL = os.getenv('SILICONFLOW_IMAGE_MODEL', 'Qwen/Qwen-Image')

# 默认图片尺寸
DEFAULT_IMAGE_SIZE = os.getenv('SILICONFLOW_IMAGE_SIZE', '1024x1024')

print(f"[SiliconFlow] Text Model: {DEFAULT_TEXT_MODEL}")
print(f"[SiliconFlow] Image Model: {DEFAULT_IMAGE_MODEL}")
print(f"[SiliconFlow] Default Size: {DEFAULT_IMAGE_SIZE}")


# ===================================
# 辅助函数
# ===================================

def download_image_as_base64(image_url):
    """
    下载图片并转换为 base64 格式
    因为 SiliconFlow 返回的 URL 只有效 1 小时
    """
    try:
        print(f"下载图片: {image_url}")
        response = requests.get(image_url, timeout=30)
        response.raise_for_status()
        
        # 转换为 base64
        image_data = response.content
        base64_data = base64.b64encode(image_data).decode('utf-8')
        
        print(f"图片下载成功，大小: {len(base64_data) // 1024} KB")
        return base64_data
    except Exception as e:
        print(f"图片下载失败: {e}")
        raise


# ===================================
# 接口 1: 生成图片
# ===================================

@app.route('/generate-image', methods=['POST'])
def generate_image_handler():
    """
    图片生成接口
    
    请求格式:
    {
        "prompt": "图片描述",
        "negative_prompt": "负面提示词（可选）",
        "image_size": "宽x高（可选，默认 1024x1024）",
        "batch_size": 1,
        "num_inference_steps": 20,
        "guidance_scale": 7.5
    }
    
    响应格式:
    {
        "prompt": "...",
        "image_base64": "base64编码的图片数据"
    }
    """
    data = request.get_json() or {}
    prompt = data.get('prompt', '')
    
    if not prompt:
        return jsonify({'error': '请在 JSON body 中提供 "prompt" 字段'}), 400
    
    print(f"收到图片生成请求，prompt: {prompt}")
    
    # 准备请求数据
    request_data = {
        'model': DEFAULT_IMAGE_MODEL,
        'prompt': prompt,
        'negative_prompt': data.get('negative_prompt') or 
            'low quality, blurry, text, watermark, signature, ugly, distorted, deformed',
        'image_size': data.get('image_size', DEFAULT_IMAGE_SIZE),
        'batch_size': data.get('batch_size', 1),
        'num_inference_steps': data.get('num_inference_steps', 20),
        'guidance_scale': data.get('guidance_scale', 7.5),
    }
    
    # seed 参数：如果指定了 seed 且 >= 0，才添加到请求中
    # 否则让 API 自动随机生成
    seed = data.get('seed')
    if seed is not None and seed >= 0:
        request_data['seed'] = seed
    
    try:
        print("开始调用 SiliconFlow 图片生成 API...")
        
        # 发送请求
        response = requests.post(
            IMAGE_API_URL,
            json=request_data,
            headers={
                'Authorization': f'Bearer {SILICONFLOW_API_KEY}',
                'Content-Type': 'application/json'
            },
            timeout=120  # 图片生成可能需要较长时间
        )
        
        # 检查响应状态
        if response.status_code != 200:
            error_msg = response.text
            try:
                error_json = response.json()
                error_msg = error_json.get('error', {}).get('message', error_msg)
            except:
                pass
            
            print(f"API 调用失败 ({response.status_code}): {error_msg}")
            return jsonify({
                'error': f'SiliconFlow API 错误: {error_msg}',
                'status_code': response.status_code
            }), 502
        
        # 解析响应
        result = response.json()
        
        if not result.get('images') or len(result['images']) == 0:
            print("API 返回结果中没有图片")
            return jsonify({'error': 'API 返回的数据中没有图片'}), 502
        
        # 获取图片 URL
        image_url = result['images'][0]['url']
        timings = result.get('timings', {})
        seed = result.get('seed', -1)
        
        print(f"图片生成成功！URL: {image_url}")
        print(f"生成耗时: {timings.get('inference', 'N/A')} 毫秒")
        print(f"使用的种子: {seed}")
        
        # 下载图片并转换为 base64
        # 因为 SiliconFlow 的 URL 只有效 1 小时
        print("正在下载图片并转换为 base64...")
        base64_image = download_image_as_base64(image_url)
        
        return jsonify({
            'prompt': prompt,
            'image_base64': base64_image,
            'seed': seed,
            'timings': timings
        })
        
    except requests.exceptions.Timeout:
        print("请求超时")
        return jsonify({'error': '请求超时，图片生成时间过长，请稍后重试'}), 504
    except requests.exceptions.RequestException as e:
        print(f"网络请求错误: {e}")
        return jsonify({'error': f'网络请求失败: {str(e)}'}), 502
    except Exception as e:
        print(f"图片生成时发生错误: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': f'服务器内部错误: {str(e)}'}), 500


# ===================================
# 接口 2: 生成文本
# ===================================

@app.route('/generate-text', methods=['POST'])
def generate_text_handler():
    """
    文本生成接口
    
    请求格式:
    {
        "prompt": "输入文本"
    }
    
    响应格式:
    {
        "prompt": "...",
        "text_response": "生成的文本"
    }
    """
    data = request.get_json() or {}
    prompt = data.get('prompt', '')
    
    if not prompt:
        return jsonify({'error': '请在 JSON body 中提供 "prompt" 字段'}), 400
    
    print(f"收到文本生成请求，prompt: {prompt[:100]}...")
    
    try:
        print("开始调用 SiliconFlow 文本生成 API...")
        
        # 发送请求
        response = requests.post(
            CHAT_API_URL,
            json={
                'model': DEFAULT_TEXT_MODEL,
                'messages': [
                    {'role': 'user', 'content': prompt}
                ],
                'max_tokens': 2048,
                'temperature': 0.7,
                'stream': False
            },
            headers={
                'Authorization': f'Bearer {SILICONFLOW_API_KEY}',
                'Content-Type': 'application/json'
            },
            timeout=60
        )
        
        if response.status_code != 200:
            error_msg = response.text
            try:
                error_json = response.json()
                error_msg = error_json.get('error', {}).get('message', error_msg)
            except:
                pass
            
            print(f"API 调用失败 ({response.status_code}): {error_msg}")
            return jsonify({'error': f'SiliconFlow API 错误: {error_msg}'}), 502
        
        result = response.json()
        
        # 提取文本
        if not result.get('choices') or len(result['choices']) == 0:
            print("API 返回结果中没有文本")
            return jsonify({'error': 'API 返回的数据中没有文本'}), 502
        
        text_response = result['choices'][0]['message']['content']
        
        print(f"文本生成成功，长度: {len(text_response)}")
        
        return jsonify({
            'prompt': prompt,
            'text_response': text_response
        })
        
    except Exception as e:
        print(f"文本生成时发生错误: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': f'服务器内部错误: {str(e)}'}), 500


# ===================================
# 接口 3: 生成结构化 JSON
# ===================================

@app.route('/generate-json', methods=['POST'])
def generate_json_handler():
    """
    结构化 JSON 生成接口
    """
    data = request.get_json() or {}
    prompt = data.get('prompt', '')
    
    if not prompt:
        return jsonify({'error': '请在 JSON body 中提供 "prompt" 字段'}), 400
    
    print(f"收到 JSON 生成请求")
    
    # 在提示词中明确要求返回 JSON
    enhanced_prompt = f"{prompt}\n\n请仅返回有效的 JSON 格式，不要包含其他说明文字。"
    
    try:
        response = requests.post(
            CHAT_API_URL,
            json={
                'model': DEFAULT_TEXT_MODEL,
                'messages': [
                    {'role': 'user', 'content': enhanced_prompt}
                ],
                'max_tokens': 4096,
                'temperature': 0.3,
                'stream': False
            },
            headers={
                'Authorization': f'Bearer {SILICONFLOW_API_KEY}',
                'Content-Type': 'application/json'
            },
            timeout=60
        )
        
        if response.status_code != 200:
            return jsonify({'error': 'API 调用失败'}), 502
        
        result = response.json()
        text_response = result['choices'][0]['message']['content']
        
        # 尝试解析为 JSON
        try:
            # 移除可能的 markdown 代码块标记
            clean_text = text_response.strip()
            if clean_text.startswith('```json'):
                clean_text = clean_text[7:]
            if clean_text.startswith('```'):
                clean_text = clean_text[3:]
            if clean_text.endswith('```'):
                clean_text = clean_text[:-3]
            clean_text = clean_text.strip()
            
            json_object = json.loads(clean_text)
            
            return jsonify({
                'prompt': prompt,
                'text_response': clean_text,
                'json_object': json_object
            })
        except json.JSONDecodeError:
            # 如果无法解析，直接返回文本
            return jsonify({
                'prompt': prompt,
                'text_response': text_response
            })
        
    except Exception as e:
        print(f"JSON 生成时发生错误: {e}")
        return jsonify({'error': f'服务器内部错误: {str(e)}'}), 500


# ===================================
# 接口 4: 生成动态布局
# ===================================

@app.route('/generate-layout', methods=['POST'])
def generate_layout_handler():
    """
    动态布局生成接口
    """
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
    
    print("生成动态界面请求上下文（截断预览）：")
    print(layout_prompt[:1000])
    
    try:
        print("开始调用 SiliconFlow 生成动态界面配置...")
        print(f"📝 提示词长度: {len(layout_prompt)} 字符")
        
        # 在提示词中强调返回 JSON 格式
        enhanced_prompt = f"""{layout_prompt}

=== 重要输出要求 ===
1. 必须返回标准 JSON 格式
2. 不要使用 markdown 代码块标记（```json 或 ```）
3. 不要添加任何解释性文字
4. 确保 JSON 包含 "text_response" 和 "layout_config" 两个顶层字段
5. 如果你返回的是 layout_config 的内容，请确保包装在正确的结构中

输出格式示例：
{{
  "text_response": "详细的英文提示词",
  "layout_config": {{
    "meta": {{"summary": "中文摘要", "sourcePrompt": "与text_response相同"}},
    "sections": [...]
  }}
}}

现在请严格按照这个格式返回 JSON："""
        
        response = requests.post(
            CHAT_API_URL,
            json={
                'model': DEFAULT_TEXT_MODEL,
                'messages': [
                    {
                        'role': 'system',
                        'content': 'You are a JSON generator. Always return valid JSON without markdown formatting or explanations.'
                    },
                    {
                        'role': 'user',
                        'content': enhanced_prompt
                    }
                ],
                'max_tokens': 4096,
                'temperature': 0.3,  # 降低温度以提高确定性
                'stream': False
            },
            headers={
                'Authorization': f'Bearer {SILICONFLOW_API_KEY}',
                'Content-Type': 'application/json'
            },
            timeout=90  # 增加超时时间
        )
        
        if response.status_code != 200:
            raise Exception(f"API 返回错误: {response.status_code}")
        
        result = response.json()
        raw_text = result['choices'][0]['message']['content']
        
        print(f"📄 模型返回长度: {len(raw_text)} 字符")
        print(f"📄 模型返回（前500字符）：{raw_text[:500]}")
        
        # 多层清理 JSON
        clean_text = raw_text.strip()
        
        # 移除 markdown 代码块
        if clean_text.startswith('```json'):
            clean_text = clean_text[7:]
            print("🧹 移除了 ```json 标记")
        elif clean_text.startswith('```'):
            clean_text = clean_text[3:]
            print("🧹 移除了 ``` 标记")
        
        if clean_text.endswith('```'):
            clean_text = clean_text[:-3]
            print("🧹 移除了结尾 ``` 标记")
        
        clean_text = clean_text.strip()
        
        # 移除可能的前导文字
        if not clean_text.startswith('{'):
            # 查找第一个 {
            json_start = clean_text.find('{')
            if json_start > 0:
                print(f"🧹 移除了前导文字（{json_start} 字符）")
                clean_text = clean_text[json_start:]
        
        # 移除可能的尾随文字
        if not clean_text.endswith('}'):
            # 查找最后一个 }
            json_end = clean_text.rfind('}')
            if json_end > 0:
                print(f"🧹 移除了尾随文字")
                clean_text = clean_text[:json_end + 1]
        
        print(f"📄 清理后长度: {len(clean_text)} 字符")
        print(f"📄 清理后（前200字符）：{clean_text[:200]}")
        
        # 尝试解析和规范化
        normalized = normalize_layout_response(clean_text)
        if normalized:
            print("✅ 动态界面配置生成成功！")
            return jsonify(normalized)
        
        print("⚠️  模型返回结果无效，使用兜底配置。")
    except Exception as e:
        print(f"❌ 生成动态界面失败: {e}")
        import traceback
        traceback.print_exc()
    
    # 兜底配置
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


# ===================================
# 分层生成分析接口
# ===================================

@app.route('/analyze-layer-plan', methods=['POST'])
def analyze_layer_plan_handler():
    """
    智能分层分析接口
    
    输入用户意图（对话历史、选择参数、UI状态），
    输出结构化的图层生成计划（JSON格式）
    
    请求体:
    {
        "chat_history": "对话历史",
        "selected_options": {"key": ["value"]},
        "ui_state": {"component_id": "value"}
    }
    
    返回:
    {
        "success": true,
        "layer_plan": [
            {
                "layer_id": "background",
                "layer_type": "background",
                "layer_name": "背景层",
                "prompt": "...",
                "order": 0,
                "enabled": true,
                "placement": {"x": 0.5, "y": 0.5, "scale": 1.0, "opacity": 1.0},
                "generation_params": {"needs_transparent_bg": false, "aspect_ratio": "1:1"}
            }
        ],
        "estimated_layers": 4,
        "estimated_time_seconds": 45,
        "suggestions": {"color_harmony": "...", "composition": "..."}
    }
    """
    try:
        data = request.get_json() or {}
        chat_history = data.get('chat_history', '')
        selected_options = data.get('selected_options', {})
        ui_state = data.get('ui_state', {})
        
        print(f"\n{'='*60}")
        print("📊 分层分析请求")
        print(f"{'='*60}")
        print(f"对话历史长度: {len(chat_history)} 字符")
        print(f"选择参数: {list(selected_options.keys())}")
        print(f"UI 状态: {list(ui_state.keys())}")
        
        # 构建分析提示词
        analysis_prompt = build_layer_analysis_prompt(
            chat_history=chat_history,
            selected_options=selected_options,
            ui_state=ui_state
        )
        
        print(f"\n🎯 正在调用大模型分析图层计划...")
        
        # 调用大模型生成 JSON
        url = f"{SILICONFLOW_BASE_URL}/chat/completions"
        headers = {
            "Authorization": f"Bearer {SILICONFLOW_API_KEY}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": DEFAULT_TEXT_MODEL,
            "messages": [
                {
                    "role": "system",
                    "content": LAYER_ANALYSIS_SYSTEM_PROMPT
                },
                {
                    "role": "user",
                    "content": analysis_prompt
                }
            ],
            "response_format": {"type": "json_object"},
            "temperature": 0.3,  # 低温度确保结构化输出
            "max_tokens": 2000
        }
        
        response = requests.post(url, headers=headers, json=payload, timeout=60)
        response.raise_for_status()
        
        result = response.json()
        content = result.get('choices', [{}])[0].get('message', {}).get('content', '{}')
        
        # 解析 JSON
        layer_plan_data = json.loads(content)
        layer_plan = layer_plan_data.get('layer_plan', [])
        
        print(f"\n✅ 分析完成")
        print(f"生成图层数: {len(layer_plan)}")
        for layer in layer_plan:
            print(f"  - {layer.get('layer_name')} ({layer.get('layer_type')})")
        
        # 估算生成时间（每层约 10-15 秒）
        estimated_time = len(layer_plan) * 12
        
        return jsonify({
            'success': True,
            'layer_plan': layer_plan,
            'estimated_layers': len(layer_plan),
            'estimated_time_seconds': estimated_time,
            'suggestions': layer_plan_data.get('suggestions', {})
        })
        
    except requests.exceptions.Timeout:
        print("❌ API 调用超时")
        return jsonify({
            'success': False,
            'error': '分析超时，请重试'
        }), 504
        
    except requests.exceptions.RequestException as e:
        error_msg = str(e)
        if hasattr(e, 'response') and e.response is not None:
            try:
                error_detail = e.response.json()
                error_msg = error_detail.get('error', {}).get('message', error_msg)
            except:
                error_msg = e.response.text or error_msg
        
        print(f"❌ API 调用失败: {error_msg}")
        return jsonify({
            'success': False,
            'error': f'API 调用失败: {error_msg}'
        }), 500
        
    except json.JSONDecodeError as e:
        print(f"❌ JSON 解析失败: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'AI 返回的数据格式错误'
        }), 500
        
    except Exception as e:
        print(f"❌ 未知错误: {str(e)}")
        return jsonify({
            'success': False,
            'error': f'处理失败: {str(e)}'
        }), 500


# ===================================
# 接口 5: 背景移除（抠图）
# ===================================

@app.route('/remove-background', methods=['POST'])
def remove_background_handler():
    """
    背景移除接口
    
    接收 base64 编码的图片，返回移除背景后的透明图片
    使用 rembg 库进行本地处理，无需外部 API
    
    请求格式:
    {
        "image_base64": "base64编码的图片数据（不含data:image前缀）"
    }
    
    响应格式:
    {
        "image_base64": "移除背景后的透明PNG图片（base64编码）",
        "original_size": [width, height],
        "processed_size": [width, height]
    }
    """
    try:
        data = request.get_json() or {}
        image_base64 = data.get('image_base64', '')
        
        if not image_base64:
            return jsonify({'error': '请提供 image_base64 字段'}), 400
        
        print(f"收到背景移除请求，base64 长度: {len(image_base64)}")
        
        # 检查是否安装了 rembg
        try:
            from rembg import remove
            from PIL import Image
        except ImportError:
            print("❌ 未安装 rembg 库，使用简单透明处理")
            # 如果没有 rembg，返回原图（临时方案）
            return jsonify({
                'image_base64': image_base64,
                'warning': 'rembg not installed, returning original image',
                'original_size': [0, 0],
                'processed_size': [0, 0]
            })
        
        # 解码 base64
        import base64
        from io import BytesIO
        
        # 移除可能的 data URI 前缀
        if ',' in image_base64:
            image_base64 = image_base64.split(',', 1)[1]
        
        image_data = base64.b64decode(image_base64)
        
        # 加载图片
        input_image = Image.open(BytesIO(image_data))
        original_size = input_image.size
        
        print(f"原始图片尺寸: {original_size}")
        print("开始移除背景...")
        
        # 使用 rembg 移除背景
        output_image = remove(input_image)
        
        # 确保输出是 RGBA 模式（支持透明）
        if output_image.mode != 'RGBA':
            output_image = output_image.convert('RGBA')
        
        processed_size = output_image.size
        print(f"处理后图片尺寸: {processed_size}")
        
        # 转换为 base64
        output_buffer = BytesIO()
        output_image.save(output_buffer, format='PNG')
        output_base64 = base64.b64encode(output_buffer.getvalue()).decode('utf-8')
        
        print(f"✅ 背景移除完成，输出 base64 长度: {len(output_base64)}")
        
        return jsonify({
            'image_base64': output_base64,
            'original_size': list(original_size),
            'processed_size': list(processed_size)
        })
        
    except Exception as e:
        print(f"❌ 背景移除失败: {e}")
        import traceback
        traceback.print_exc()
        return jsonify({'error': f'背景移除失败: {str(e)}'}), 500


# ===================================
# 健康检查
# ===================================

@app.route('/health', methods=['GET'])
def health_check():
    """健康检查接口"""
    return jsonify({
        'status': 'ok',
        'provider': 'SiliconFlow',
        'text_model': DEFAULT_TEXT_MODEL,
        'image_model': DEFAULT_IMAGE_MODEL
    })


# ===================================
# 启动服务器
# ===================================

if __name__ == '__main__':
    print("\n" + "="*50)
    print("🚀 SiliconFlow AIGC 服务器启动")
    print("="*50)
    print(f"文本模型: {DEFAULT_TEXT_MODEL}")
    print(f"图片模型: {DEFAULT_IMAGE_MODEL}")
    print(f"默认尺寸: {DEFAULT_IMAGE_SIZE}")
    print("="*50 + "\n")
    
    port = int(os.getenv('PORT', '5001'))
    app.run(host='0.0.0.0', port=port, debug=False)


