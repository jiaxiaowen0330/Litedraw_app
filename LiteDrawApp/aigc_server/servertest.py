#!/usr/bin/env python3
# -*- coding: utf-8 -*-

import argparse
import base64
import json
import sys
import time
from typing import Dict, Any, Tuple, Optional

try:
    import requests
except Exception as e:
    print("请先安装依赖：pip install requests")
    raise

# --------- 简单终端着色（可用则彩色，不可用则纯文本） ----------
class Color:
    _enable = sys.stdout.isatty()
    @staticmethod
    def green(s): return f"\033[92m{s}\033[0m" if Color._enable else s
    @staticmethod
    def red(s):   return f"\033[91m{s}\033[0m" if Color._enable else s
    @staticmethod
    def yellow(s):return f"\033[93m{s}\033[0m" if Color._enable else s
    @staticmethod
    def blue(s):  return f"\033[94m{s}\033[0m" if Color._enable else s

# --------- 工具函数 ----------
def join_url(base: str, path: str) -> str:
    return base.rstrip("/") + "/" + path.lstrip("/")

def try_json(resp: requests.Response) -> Tuple[bool, Optional[Dict[str, Any]], str]:
    try:
        data = resp.json()
        return True, data, ""
    except Exception as e:
        return False, None, f"响应非 JSON 或解析失败: {e}"

def is_base64(s: str) -> bool:
    try:
        # 标准校验：可解码且不是空字节
        decoded = base64.b64decode(s, validate=True)
        return isinstance(decoded, (bytes, bytearray)) and len(decoded) > 0
    except Exception:
        return False

def backoff_sleep(attempt: int, base=0.8, factor=2.0, cap=6.0):
    # 轻量退避，避免瞬时 5xx/网络抖动造成误判
    delay = min(cap, base * (factor ** attempt))
    time.sleep(delay)

# --------- 单接口测试 ----------
def test_generate_text(base_url: str, timeout: int, retries: int) -> Tuple[bool, str]:
    url = join_url(base_url, "/generate-text")
    payload = {"prompt": "Ping. 请返回任意一段文本。"}
    for i in range(retries + 1):
        try:
            resp = requests.post(url, json=payload, timeout=timeout)
            ok_json, data, err = try_json(resp)
            if resp.status_code == 200 and ok_json:
                text = (data or {}).get("text_response", "")
                if isinstance(text, str) and text.strip():
                    return True, f"200 OK，text_response 长度={len(text.strip())}"
                else:
                    return False, "200 OK，但未找到有效的 text_response"
            else:
                msg = f"状态码={resp.status_code}；{err or '返回体非预期'}"
        except Exception as e:
            msg = f"请求异常：{e}"
        if i < retries:
            backoff_sleep(i)
            continue
        return False, msg

def test_generate_json(base_url: str, timeout: int, retries: int) -> Tuple[bool, str]:
    url = join_url(base_url, "/generate-json")
    # 该端点服务端会以 "application/json" 返回文本字段 text_response（JSON 字符串）
    prompt = (
        "请仅返回 JSON（不要多余文字），例如："
        '{"title":"demo","items":[{"id":1,"name":"A"},{"id":2,"name":"B"}]}'
    )
    payload = {"prompt": prompt}
    for i in range(retries + 1):
        try:
            resp = requests.post(url, json=payload, timeout=timeout)
            ok_json, data, err = try_json(resp)
            if resp.status_code == 200 and ok_json:
                text = (data or {}).get("text_response", "")
                if not text or not isinstance(text, str):
                    return False, "200 OK，但未找到 text_response"
                try:
                    parsed = json.loads(text)
                    # 最基础的结构校验
                    if isinstance(parsed, dict) or isinstance(parsed, list):
                        return True, f"200 OK，成功解析为 JSON（类型={type(parsed).__name__}）"
                    else:
                        return False, f"返回 JSON 结构非预期（类型={type(parsed).__name__}）"
                except Exception as parse_err:
                    return False, f"text_response 不是合法 JSON：{parse_err}"
            else:
                msg = f"状态码={resp.status_code}；{err or '返回体非预期'}"
        except Exception as e:
            msg = f"请求异常：{e}"
        if i < retries:
            backoff_sleep(i)
            continue
        return False, msg

def test_generate_image(base_url: str, timeout: int, retries: int) -> Tuple[bool, str]:
    url = join_url(base_url, "/generate-image")
    payload = {"prompt": "Generate a simple red apple sticker on white background."}
    for i in range(retries + 1):
        try:
            resp = requests.post(url, json=payload, timeout=timeout)
            ok_json, data, err = try_json(resp)
            if resp.status_code == 200 and ok_json:
                img_b64 = (data or {}).get("image_base64", "")
                if isinstance(img_b64, str) and img_b64 and is_base64(img_b64):
                    return True, f"200 OK，收到 Base64 图片（长度={len(img_b64)}）"
                return False, "200 OK，但未发现有效的 image_base64"
            else:
                msg = f"状态码={resp.status_code}；{err or '返回体非预期'}"
        except Exception as e:
            msg = f"请求异常：{e}"
        if i < retries:
            backoff_sleep(i)
            continue
        return False, msg

def test_generate_layout(base_url: str, timeout: int, retries: int) -> Tuple[bool, str]:
    url = join_url(base_url, "/generate-layout")
    payload = {
        "chat_history": "用户想做一个商品对比页，字段包含：标题、价格、评分、购买链接。",
        "selected_options": {"theme": "light", "lang": "zh"},
        "prompt_hint": "确保输出里包含表格组件与过滤条件。",
        # 留空 prompt，走默认拼装逻辑；若你希望强制模板路径，可传 "prompt": "..."
    }
    for i in range(retries + 1):
        try:
            resp = requests.post(url, json=payload, timeout=timeout)
            ok_json, data, err = try_json(resp)
            if resp.status_code == 200 and ok_json:
                # 服务端成功时可能直接返回 normalized 结构；兜底时会返回 layout_config + error=fallback_layout_used
                # 这里认为：状态 200 且返回 JSON 即视为“接口可用”
                info = []
                if isinstance(data, dict):
                    if "layout_config" in data:
                        info.append("包含 layout_config")
                    if "error" in data:
                        info.append(f"error={data.get('error')}")
                return True, "200 OK，" + ("，".join(info) if info else "已返回 JSON")
            else:
                msg = f"状态码={resp.status_code}；{err or '返回体非预期'}"
        except Exception as e:
            msg = f"请求异常：{e}"
        if i < retries:
            backoff_sleep(i)
            continue
        return False, msg

# --------- 主流程 ----------
def main():
    parser = argparse.ArgumentParser(
        description="检测 Flask 服务器 AI 接口可用性的小工具"
    )
    parser.add_argument("--base-url", required=True, help="服务基础地址，例如：https://10.162.249.143:5001 或 http://IP:5001")
    parser.add_argument("--timeout", type=int, default=60, help="单请求超时时间（秒），默认 60")
    parser.add_argument("--retries", type=int, default=1, help="失败重试次数，默认 1（总共尝试 retries+1 次）")
    parser.add_argument("--skip-image", action="store_true", help="跳过 /generate-image 测试")
    parser.add_argument("--json", action="store_true", help="以 JSON 形式输出测试结果（便于 CI 使用）")
    args = parser.parse_args()

    checks = [
        ("generate-text", test_generate_text),
        ("generate-json", test_generate_json),
        ("generate-layout", test_generate_layout),
    ]
    if not args.skip_image:
        checks.append(("generate-image", test_generate_image))  # 将图片放到最后，通常较慢

    results = []
    ok_count = 0

    print(Color.blue(f"开始检测：{args.base_url}\n"))

    for name, fn in checks:
        print(f"→ 测试 {name} ...")
        success, detail = fn(args.base_url, args.timeout, args.retries)
        results.append({
            "endpoint": name,
            "success": success,
            "detail": detail
        })
        if success:
            ok_count += 1
            print("   " + Color.green(f"✔ 通过：{detail}"))
        else:
            print("   " + Color.red(f"✘ 失败：{detail}"))

    total = len(results)
    summary = {
        "base_url": args.base_url,
        "passed": ok_count,
        "total": total,
        "all_passed": ok_count == total,
        "results": results
    }

    print("\n===== 总结 =====")
    if ok_count == total:
        print(Color.green(f"全部通过（{ok_count}/{total}）"))
    else:
        print(Color.yellow(f"部分失败（{ok_count}/{total}）"))

    if args.json:
        # 便于 CI 收集
        print("\n" + json.dumps(summary, ensure_ascii=False, indent=2))

    # 退出码：全部通过=0，否则=1
    sys.exit(0 if ok_count == total else 1)

if __name__ == "__main__":
    main()