# server.py
from flask import Flask, request, jsonify
from flask_cors import CORS
from openai import OpenAI
import json
import os
import re
from typing import Optional

from prompt_templates import (
    FALLBACK_LAYOUT_CONFIG,
    build_layout_prompt,
    extend_prompt_with_layout_instructions,
    normalize_layout_response,
)

app = Flask(__name__)
CORS(app)

# ----------------------------
# 配置与客户端初始化
# ----------------------------
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
if not OPENAI_API_KEY:
    raise ValueError("OPENAI_API_KEY 环境变量未设置！")

OPENAI_BASE_URL =  "https://openrouter.ai/api/v1"
# 使用 OpenRouter（支持通过 chat/completions + modalities 生成图片）：
# export OPENAI_BASE_URL="https://openrouter.ai/api/v1"

# OpenRouter 兼容：自动带上 Referer / X-Title（建议在环境变量中配置）
default_headers = {}
if "openrouter.ai" in OPENAI_BASE_URL:
    site = os.getenv("SITE_URL", "http://localhost")
    title = os.getenv("APP_TITLE", "LiteDraw Server")
    default_headers = {
        "HTTP-Referer": site,
        "X-Title": title,
    }

# 模型名兼容：OpenRouter 需要带提供商前缀
def _with_provider_prefix(model: str) -> str:
    if "openrouter.ai" not in OPENAI_BASE_URL:
        return model  # 走官方 OpenAI
    # OpenRouter 上的 OpenAI 系列常见写法：openai/<model>
    if not re.match(r"^[\w-]+\/", model):
        return f"openai/{model}"
    return model

# 文本与结构化的默认模型（可通过环境变量覆盖）
DEFAULT_TEXT_MODEL = _with_provider_prefix(os.getenv("OPENAI_TEXT_MODEL", "gpt-4o-mini"))

# 图片默认模型：根据是否使用 OpenRouter 自动选择
if "openrouter.ai" in OPENAI_BASE_URL:
    # OpenRouter 支持图像生成的模型
    DEFAULT_IMAGE_MODEL = os.getenv("OPENAI_IMAGE_MODEL", "google/gemini-2.5-flash-image-preview")
else:
    # OpenAI 官方使用 dall-e-3 或 dall-e-2
    DEFAULT_IMAGE_MODEL = os.getenv("OPENAI_IMAGE_MODEL", "dall-e-3")

client = OpenAI(api_key=OPENAI_API_KEY, base_url=OPENAI_BASE_URL, default_headers=default_headers)

# Responses.create 兼容：部分旧版 SDK 暂不支持 response_format 参数
_RESPONSE_FORMAT_SUPPORT = {"create": None}
JSON_ONLY_FALLBACK_INSTRUCTION = "请仅返回一个有效的 JSON 对象，不要输出额外说明。"


def call_responses_create_json_object(prompt: str, *, temperature: float = None,
                                      fallback_instruction: Optional[str] = JSON_ONLY_FALLBACK_INSTRUCTION):
    """
    调用 responses.create，并在 SDK 不支持 response_format 时回退到提示约束。
    返回 (response, used_response_format)。
    """
    prompt_text = prompt if isinstance(prompt, str) else f"{prompt}"
    kwargs = {
        "model": DEFAULT_TEXT_MODEL,
        "input": prompt_text,
    }
    if temperature is not None:
        kwargs["temperature"] = temperature

    support = _RESPONSE_FORMAT_SUPPORT["create"]
    if support is not False:
        kwargs_with_format = dict(kwargs)
        kwargs_with_format["response_format"] = {"type": "json_object"}
        try:
            resp = client.responses.create(**kwargs_with_format)
            _RESPONSE_FORMAT_SUPPORT["create"] = True
            return resp, True
        except TypeError as exc:
            if "response_format" in str(exc):
                if _RESPONSE_FORMAT_SUPPORT["create"] is not False:
                    print("⚠️ 当前 OpenAI SDK 不支持 response_format 参数，将改为通过提示约束 JSON 输出。")
                _RESPONSE_FORMAT_SUPPORT["create"] = False
            else:
                raise

    prompt_for_fallback = prompt_text or ""
    if fallback_instruction:
        instruction = fallback_instruction.strip()
        if instruction and instruction not in prompt_for_fallback:
            separator = "\n\n" if prompt_for_fallback and not prompt_for_fallback.endswith("\n") else ""
            prompt_for_fallback = f"{prompt_for_fallback}{separator}{instruction}"
    kwargs["input"] = prompt_for_fallback
    resp = client.responses.create(**kwargs)
    return resp, False

# ----------------------------
# Responses 解析辅助
# ----------------------------
def extract_text_from_response(response):
    """
    优先使用 SDK 的便捷属性，退化到扫描 output -> content。
    """
    # 1) 便捷属性
    txt = getattr(response, "output_text", None)
    if isinstance(txt, str) and txt.strip():
        return txt.strip()

    # 2) 兼容扫描
    items = getattr(response, "output", None) or []
    texts = []
    for item in items:
        if getattr(item, "type", "") != "message":
            continue
        for content in getattr(item, "content", []) or []:
            # output_text
            if getattr(content, "type", "") == "output_text":
                val = getattr(content, "text", "")
                if val:
                    texts.append(val)
            else:
                # 某些实现仍把文本放在 text 字段
                val = getattr(content, "text", None)
                if val:
                    texts.append(val)
    combined = "\n".join(texts).strip()
    return combined or None


def extract_json_object_text(response):
    """
    在 response_format={"type":"json_object"} 下，OpenAI SDK 会让 output_text 返回“有效 JSON 字符串”。
    这里统一从 output_text 取，再尝试 json.loads。
    """
    txt = extract_text_from_response(response)
    if not txt:
        return None, None
    try:
        parsed = json.loads(txt)
        return txt, parsed
    except Exception:
        # 某些网关可能把 JSON 放到 content.json；尝试扫描
        items = getattr(response, "output", None) or []
        for item in items:
            if getattr(item, "type", "") != "message":
                continue
            for content in getattr(item, "content", []) or []:
                jv = getattr(content, "json", None)
                if isinstance(jv, (dict, list)):
                    return json.dumps(jv, ensure_ascii=False), jv
                if isinstance(jv, str):
                    try:
                        return jv, json.loads(jv)
                    except Exception:
                        pass
        # 解析失败，返回原始文本
        return txt, None


# ----------------------------
# 启动健康检查
# ----------------------------
def perform_startup_healthcheck():
    try:
        print("执行启动健康检查：请求模型返回 'pong' ...")
        resp = client.responses.create(
            model=DEFAULT_TEXT_MODEL,
            input="请仅回复单词 pong。"
        )
        text = extract_text_from_response(resp) or ""
        if text.strip().lower() == "pong":
            print("✅ 连接正常。")
        else:
            print(f"⚠️ 健康检查返回异常内容：{text}")
    except Exception as exc:
        print(f"❌ 启动健康检查失败：{exc}")


# ----------------------------
# 接口1：生成图片
# ----------------------------
@app.route("/generate-image", methods=["POST"])
def generate_image_handler():
    data = request.get_json() or {}
    prompt = data.get("prompt", "")
    if not prompt:
        return jsonify({"error": "请求失败，请在 JSON body 中提供 \"prompt\" 字段"}), 400

    print(f"收到图片生成请求，prompt: {prompt}")

    try:
        # 判断是否使用 OpenRouter
        is_openrouter = "openrouter.ai" in OPENAI_BASE_URL
        
        if is_openrouter:
            # OpenRouter 方式：使用 chat/completions + modalities
            print("使用 OpenRouter 方式生成图片...")
            response = client.chat.completions.create(
                model=DEFAULT_IMAGE_MODEL,
                messages=[
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                extra_body={
                    "modalities": ["image", "text"]
                }
            )
            
            # 解析 OpenRouter 响应
            if response.choices and len(response.choices) > 0:
                message = response.choices[0].message
                
                # 检查是否有 images 字段（OpenRouter 格式）
                if hasattr(message, 'images') and message.images:
                    for image in message.images:
                        if hasattr(image, 'image_url') and image.image_url:
                            url = image.image_url.url
                            # 提取 base64 数据
                            if url.startswith('data:image/'):
                                # 格式: data:image/png;base64,<base64_data>
                                base64_data = url.split(',', 1)[1] if ',' in url else url
                                print("图片生成成功（OpenRouter），以 Base64 返回。")
                                return jsonify({"prompt": prompt, "image_base64": base64_data})
                
                # 检查 content 中是否包含图片信息
                if hasattr(message, 'content') and message.content:
                    # 某些情况下，图片数据可能在 content 中
                    print(f"OpenRouter 返回内容: {str(message.content)[:200]}")
                
                return jsonify({"error": "OpenRouter 返回结果中未找到图片数据"}), 502
            
            return jsonify({"error": "OpenRouter 未返回有效响应"}), 502
        
        else:
            # OpenAI 官方 API 方式：使用 images.generate
            print("使用 OpenAI 官方方式生成图片...")
            resp = client.images.generate(
                model=DEFAULT_IMAGE_MODEL,
                prompt=prompt,
                n=1,
                size="1024x1024",
                response_format="b64_json",
            )
            if getattr(resp, "data", None):
                img0 = resp.data[0]
                base64_image = getattr(img0, "b64_json", None)
                if base64_image:
                    print("图片生成成功（OpenAI），以 Base64 返回。")
                    return jsonify({"prompt": prompt, "image_base64": base64_image})
            return jsonify({"error": "API 返回结果中未找到图片"}), 502
            
    except Exception as e:
        print(f"图片生成时发生错误: {e}")
        import traceback
        traceback.print_exc()
        
        hint = ""
        if "openrouter.ai" in OPENAI_BASE_URL:
            hint = "OpenRouter 图片生成需要支持 'image' 输出模式的模型，如 google/gemini-2.5-flash-image-preview"
        else:
            hint = "OpenAI 官方 API 需要使用 dall-e-2 或 dall-e-3 模型"
        
        return jsonify({"error": f"服务器内部错误: {e}", "hint": hint}), 500


# ----------------------------
# 接口2：生成文本
# ----------------------------
@app.route("/generate-text", methods=["POST"])
def generate_text_handler():
    data = request.get_json() or {}
    prompt = data.get("prompt", "")
    if not prompt:
        return jsonify({"error": "请求失败，请在 JSON body 中提供 \"prompt\" 字段"}), 400

    print(f"收到文本生成请求，prompt: {prompt}")

    try:
        resp = client.responses.create(
            model=DEFAULT_TEXT_MODEL,
            input=prompt,
        )
        text = extract_text_from_response(resp)
        if not text:
            raise ValueError("未能从模型返回结果中提取文本内容。")
        print(f"文本生成成功。")
        return jsonify({"prompt": prompt, "text_response": text})
    except Exception as e:
        print(f"文本生成时发生错误: {e}")
        return jsonify({"error": f"服务器内部错误: {e}"}), 500


# ----------------------------
# 接口3：生成结构化 JSON
# 支持两种用法：
# A) 简单 JSON 模式：response_format={"type":"json_object"}
# B) 强校验 Schema：传 body.schema（JSON Schema 对象），使用 responses.parse + json_schema
# ----------------------------
@app.route("/generate-json", methods=["POST"])
def generate_json_handler():
    data = request.get_json() or {}
    prompt = data.get("prompt", "")
    schema = data.get("schema")  # 可选：JSON Schema 对象
    if not prompt:
        return jsonify({"error": "请求失败，请在 JSON body 中提供 \"prompt\" 字段"}), 400

    print(f"收到结构化 JSON 生成请求，prompt: {prompt[:200]}...  schema={'yes' if schema else 'no'}")

    try:
        # B) 如果提供了 schema，则走严格结构化（更推荐）
        if isinstance(schema, dict):
            resp = client.responses.parse(
                model=DEFAULT_TEXT_MODEL,
                input=prompt,
                response_format={
                    "type": "json_schema",
                    "json_schema": {
                        "name": schema.get("title", "StructuredOutput"),
                        "schema": schema,
                        "strict": True,
                    },
                },
                # 可选：max_output_tokens=2048
            )
            payload = getattr(resp, "output_parsed", None)
            if payload is None:
                # 保险：从文本再 parse 一次
                txt = extract_text_from_response(resp) or ""
                try:
                    payload = json.loads(txt)
                except Exception:
                    pass
            if payload is None:
                raise ValueError("未能解析到符合 schema 的 JSON。")
            return jsonify({
                "prompt": prompt,
                "json_object": payload,
                "mode": "json_schema",
            })

        # A) 否则走 JSON 模式（保证有效 JSON，但不保证 schema）
        resp, _used_response_format = call_responses_create_json_object(prompt)
        raw, parsed = extract_json_object_text(resp)
        if parsed is None:
            # 少数网关可能返回纯文本；最后再试一次文本->json
            try:
                parsed = json.loads(raw or "")
            except Exception:
                pass
        if parsed is None:
            return jsonify({"prompt": prompt, "text_response": raw or ""}), 200
        return jsonify({
            "prompt": prompt,
            "text_response": json.dumps(parsed, ensure_ascii=False),
            "json_object": parsed,
            "mode": "json_object",
        })
    except Exception as e:
        print(f"生成结构化 JSON 时发生错误: {e}")
        return jsonify({"error": f"服务器内部错误: {e}"}), 500


# ----------------------------
# 接口4：生成动态界面（layout）
# 使用 JSON 模式，并做归一化
# ----------------------------
@app.route("/generate-layout", methods=["POST"])
def generate_layout_handler():
    data = request.get_json() or {}
    chat_history = data.get("chat_history", "")
    selected_options = data.get("selected_options", {})
    prompt_hint = data.get("prompt_hint", "")
    prompt_template = data.get("prompt", "")

    if not chat_history and not prompt_hint and not prompt_template:
        return jsonify({"error": "请提供 chat_history 或 prompt_hint 以生成界面配置。"}), 400

    if prompt_template:
        layout_prompt = extend_prompt_with_layout_instructions(prompt_template, selected_options)
    else:
        layout_prompt = build_layout_prompt(chat_history, selected_options, prompt_hint)

    print("生成动态界面请求上下文（截断预览）：")
    print(layout_prompt[:1000])

    try:
        print("开始调用 OpenAI/OpenRouter 生成动态界面配置...")
        print(f"📝 提示词长度: {len(layout_prompt)} 字符")
        
        resp, _used_response_format = call_responses_create_json_object(
            layout_prompt,
            temperature=0.3,  # 降低温度提高确定性
        )
        raw_text, parsed = extract_json_object_text(resp)
        
        if raw_text:
            print(f"📄 模型返回长度: {len(raw_text)} 字符")
            print(f"📄 模型返回（前500字符）：{raw_text[:500]}")
        
        # 用文本优先（更通用），落不到再用 parsed
        normalized = None
        if raw_text:
            normalized = normalize_layout_response(raw_text)
        if not normalized and parsed is not None:
            print("📝 尝试使用解析后的 JSON")
            normalized = normalize_layout_response(json.dumps(parsed, ensure_ascii=False))

        if normalized:
            print("✅ 动态界面配置生成成功！")
            return jsonify(normalized)

        print("⚠️  模型返回结果无效，使用兜底配置。")
    except Exception as e:
        print(f"❌ 生成动态界面失败: {e}")
        import traceback
        traceback.print_exc()

    # 兜底
    fallback_prompt = prompt_hint if isinstance(prompt_hint, str) and prompt_hint else "Prompt generation failed. Please retry."
    if prompt_template and fallback_prompt == prompt_hint:
        fallback_prompt = "Prompt generation failed. Please retry."
    fallback_layout = json.loads(json.dumps(FALLBACK_LAYOUT_CONFIG))
    fallback_layout["meta"]["sourcePrompt"] = fallback_prompt
    return jsonify({
        "text_response": fallback_prompt,
        "layout_config": fallback_layout,
        "error": "fallback_layout_used",
    }), 200


# ----------------------------
# 入口
# ----------------------------
if __name__ == "__main__":
    print(f"[Boot] Using base_url={OPENAI_BASE_URL}, text_model={DEFAULT_TEXT_MODEL}, image_model={DEFAULT_IMAGE_MODEL}")
    perform_startup_healthcheck()
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5001")))
