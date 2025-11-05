#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
OpenRouter 图像生成诊断工具
快速检查配置问题并测试 API 连接
"""

import os
import sys

def colored(text, color):
    """简单的颜色输出"""
    colors = {
        'red': '\033[91m',
        'green': '\033[92m',
        'yellow': '\033[93m',
        'blue': '\033[94m',
        'end': '\033[0m'
    }
    if sys.stdout.isatty():
        return f"{colors.get(color, '')}{text}{colors['end']}"
    return text

def check_env_vars():
    """检查环境变量"""
    print(colored("\n=== 1. 检查环境变量 ===", 'blue'))
    
    api_key = os.getenv("OPENAI_API_KEY")
    base_url = os.getenv("OPENAI_BASE_URL")
    image_model = os.getenv("OPENAI_IMAGE_MODEL")
    
    if not api_key:
        print(colored("❌ OPENAI_API_KEY 未设置！", 'red'))
        print("请运行: export OPENAI_API_KEY='sk-or-v1-你的Key'")
        return False
    
    if api_key.startswith("sk-or-v1-"):
        print(colored(f"✅ API Key 格式正确: {api_key[:20]}...", 'green'))
    else:
        print(colored(f"⚠️  API Key 格式异常: {api_key[:20]}...", 'yellow'))
        print("OpenRouter Key 应该以 'sk-or-v1-' 开头")
    
    if base_url:
        print(colored(f"✅ Base URL: {base_url}", 'green'))
        if "openrouter" not in base_url:
            print(colored("⚠️  Base URL 不包含 'openrouter'，确认这是正确的吗？", 'yellow'))
    else:
        print(colored("⚠️  OPENAI_BASE_URL 未设置，将使用默认值", 'yellow'))
    
    if image_model:
        print(colored(f"✅ Image Model: {image_model}", 'green'))
    else:
        print(colored("⚠️  OPENAI_IMAGE_MODEL 未设置，将使用默认值", 'yellow'))
    
    return True

def test_openai_sdk():
    """测试 OpenAI SDK 是否安装"""
    print(colored("\n=== 2. 检查 OpenAI SDK ===", 'blue'))
    
    try:
        from openai import OpenAI
        print(colored("✅ OpenAI SDK 已安装", 'green'))
        return True
    except ImportError as e:
        print(colored(f"❌ OpenAI SDK 未安装: {e}", 'red'))
        print("请运行: pip install openai")
        return False

def test_api_connection():
    """测试 API 连接"""
    print(colored("\n=== 3. 测试 API 连接 ===", 'blue'))
    
    try:
        from openai import OpenAI
        
        api_key = os.getenv("OPENAI_API_KEY")
        base_url = os.getenv("OPENAI_BASE_URL", "https://openrouter.ai/api/v1")
        
        client = OpenAI(api_key=api_key, base_url=base_url)
        
        print(f"正在连接: {base_url}")
        print("测试文本生成...")
        
        # 测试简单的文本生成
        response = client.chat.completions.create(
            model="google/gemini-2.5-flash",
            messages=[
                {"role": "user", "content": "Say 'pong'"}
            ],
            max_tokens=10
        )
        
        if response.choices:
            print(colored("✅ 文本生成测试成功！", 'green'))
            print(f"   响应: {response.choices[0].message.content}")
            return True
        else:
            print(colored("❌ 未收到有效响应", 'red'))
            return False
            
    except Exception as e:
        print(colored(f"❌ API 连接失败: {e}", 'red'))
        print(f"\n错误详情: {str(e)}")
        
        error_str = str(e).lower()
        if "401" in error_str or "unauthorized" in error_str:
            print(colored("\n💡 这是 API Key 问题！", 'yellow'))
            print("   1. 检查 API Key 是否正确")
            print("   2. 登录 OpenRouter 确认 Key 有效")
            print("   3. 检查账户是否有余额")
        elif "404" in error_str or "not found" in error_str:
            print(colored("\n💡 这是模型或端点问题！", 'yellow'))
            print("   1. 检查 Base URL 是否正确")
            print("   2. 检查模型名称是否支持")
        elif "timeout" in error_str or "network" in error_str:
            print(colored("\n💡 这是网络问题！", 'yellow'))
            print("   1. 检查网络连接")
            print("   2. 检查是否需要代理")
        
        return False

def test_image_generation():
    """测试图像生成"""
    print(colored("\n=== 4. 测试图像生成 ===", 'blue'))
    
    try:
        from openai import OpenAI
        
        api_key = os.getenv("OPENAI_API_KEY")
        base_url = os.getenv("OPENAI_BASE_URL", "https://openrouter.ai/api/v1")
        image_model = os.getenv("OPENAI_IMAGE_MODEL", "google/gemini-2.5-flash-image-preview")
        
        client = OpenAI(api_key=api_key, base_url=base_url)
        
        print(f"使用模型: {image_model}")
        print("正在生成测试图片...")
        
        response = client.chat.completions.create(
            model=image_model,
            messages=[
                {"role": "user", "content": "Generate a simple red circle"}
            ],
            extra_body={
                "modalities": ["image", "text"]
            }
        )
        
        print(colored("\n✅ 图像生成 API 调用成功！", 'green'))
        
        # 检查响应
        if response.choices:
            message = response.choices[0].message
            print(f"   Message role: {message.role}")
            
            if hasattr(message, 'images') and message.images:
                print(colored("   ✅ 找到图片数据！", 'green'))
                print(f"   图片数量: {len(message.images)}")
                return True
            else:
                print(colored("   ⚠️  响应中没有图片数据", 'yellow'))
                print(f"   Content: {str(message.content)[:200] if message.content else 'None'}")
                
                if message.content:
                    print(colored("\n💡 模型返回了文本而非图片！", 'yellow'))
                    print("   可能原因：")
                    print("   1. 模型不支持图像生成")
                    print("   2. 需要更明确的图像生成提示")
                    print("   3. modalities 参数未生效")
                
                return False
        else:
            print(colored("   ❌ 未收到有效响应", 'red'))
            return False
            
    except Exception as e:
        print(colored(f"❌ 图像生成测试失败: {e}", 'red'))
        print(f"\n错误详情: {str(e)}")
        
        error_str = str(e).lower()
        if "model" in error_str and "not found" in error_str:
            print(colored("\n💡 模型不存在或不支持！", 'yellow'))
            print("   尝试使用其他模型：")
            print("   export OPENAI_IMAGE_MODEL='google/gemini-2.0-flash-exp:generate-content'")
            print("   或")
            print("   export OPENAI_IMAGE_MODEL='google/gemini-exp-1206:free'")
        elif "modalities" in error_str:
            print(colored("\n💡 modalities 参数问题！", 'yellow'))
            print("   这可能是 OpenAI SDK 版本问题")
            print("   尝试升级: pip install --upgrade openai")
        
        return False

def main():
    """主函数"""
    print(colored("╔══════════════════════════════════════════════════╗", 'blue'))
    print(colored("║   OpenRouter 图像生成诊断工具                   ║", 'blue'))
    print(colored("╚══════════════════════════════════════════════════╝", 'blue'))
    
    all_passed = True
    
    # 1. 检查环境变量
    if not check_env_vars():
        all_passed = False
        print(colored("\n⚠️  请先设置环境变量后再运行诊断", 'yellow'))
        return 1
    
    # 2. 检查 SDK
    if not test_openai_sdk():
        all_passed = False
        return 1
    
    # 3. 测试 API 连接
    if not test_api_connection():
        all_passed = False
        print(colored("\n⚠️  API 连接失败，跳过图像生成测试", 'yellow'))
        return 1
    
    # 4. 测试图像生成
    if not test_image_generation():
        all_passed = False
    
    # 总结
    print(colored("\n" + "="*50, 'blue'))
    if all_passed:
        print(colored("🎉 所有测试通过！", 'green'))
        print("\n服务器应该可以正常工作。")
        print("如果还有问题，请查看服务器日志。")
        return 0
    else:
        print(colored("⚠️  发现问题，请根据上述提示修复", 'yellow'))
        print("\n修复后重新运行: python3 diagnose.py")
        return 1

if __name__ == "__main__":
    sys.exit(main())

