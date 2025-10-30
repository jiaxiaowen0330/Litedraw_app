# AIGC Server - AI图像生成服务器

这个目录包含了 LiteDraw 应用的 AI 图像生成后端服务器实现。

## 🎉 最新更新

**现已支持 SiliconFlow（硅基流动）！** 国内服务商，速度更快，价格更低！⭐

- ✅ OpenRouter 图像生成（已支持）
- ✅ SiliconFlow 图像生成（新增）
- ✅ Gemini 直接访问（已支持）
- ✅ OpenAI 官方 API（已支持）

查看 [CHANGELOG.md](./CHANGELOG.md) 了解详情。

## 📁 文件结构

```
aigc_server/
├── __init__.py              # Python 包初始化文件
├── aigc-gemini-server.py    # Gemini AI 服务器实现
├── aigc-openai-server.py    # OpenAI 服务器实现
├── prompt_templates.py      # 提示词模板和布局辅助函数
├── servertest.py           # 服务器测试工具
└── README.md               # 本文档
```

## 🚀 快速开始

### 方式一：使用启动脚本（推荐）⭐

#### SiliconFlow（推荐国内用户）🇨🇳
```bash
export SILICONFLOW_API_KEY='sk-your-key'
./aigc_server/start-siliconflow.sh
```

#### OpenRouter 用户
```bash
export OPENAI_API_KEY='sk-or-v1-你的Key'
export OPENAI_BASE_URL='https://openrouter.ai/api/v1'
./aigc_server/start-openrouter.sh
```

#### Gemini 直接访问
```bash
export GEMINI_API_KEY='your-key'
./aigc_server/start-gemini.sh
```

#### OpenAI 官方 API
```bash
export OPENAI_API_KEY='sk-proj-...'
./aigc_server/start-openai.sh
```

### 方式二：手动启动

#### 1. 安装依赖
```bash
pip install flask flask-cors google-generativeai openai requests
```

#### 2. 启动服务器
```bash
cd aigc_server
python3 aigc-gemini-server.py
# 或
python3 aigc-openai-server.py
```

## 📡 API 接口

两个服务器都提供以下接口:

### 1. 生成图片
- **端点**: `POST /generate-image`
- **请求体**: 
  ```json
  {
    "prompt": "生成一个红苹果的图片"
  }
  ```
- **响应**: 
  ```json
  {
    "prompt": "...",
    "image_base64": "..."
  }
  ```

### 2. 生成文本
- **端点**: `POST /generate-text`
- **请求体**: 
  ```json
  {
    "prompt": "写一段关于科技的描述"
  }
  ```
- **响应**: 
  ```json
  {
    "prompt": "...",
    "text_response": "..."
  }
  ```

### 3. 生成结构化 JSON
- **端点**: `POST /generate-json`
- **请求体**: 
  ```json
  {
    "prompt": "生成一个产品列表的 JSON"
  }
  ```
- **响应**: 
  ```json
  {
    "prompt": "...",
    "text_response": "{...}"
  }
  ```

### 4. 生成动态界面配置
- **端点**: `POST /generate-layout`
- **请求体**: 
  ```json
  {
    "chat_history": "用户对话历史",
    "selected_options": {},
    "prompt_hint": "提示信息"
  }
  ```
- **响应**: 
  ```json
  {
    "text_response": "...",
    "layout_config": {...}
  }
  ```

### 5. 背景移除（抠图）⭐ 新增
- **端点**: `POST /remove-background`
- **功能**: 移除图片背景，生成透明PNG
- **依赖**: `pip install rembg pillow`
- **请求体**: 
  ```json
  {
    "image_base64": "base64编码的图片"
  }
  ```
- **响应**: 
  ```json
  {
    "image_base64": "透明背景的PNG图片（base64）",
    "original_size": [512, 512],
    "processed_size": [512, 512]
  }
  ```
- **详细说明**: 见 [透明背景功能说明.md](./透明背景功能说明.md)

## 🧪 测试服务器

使用内置的测试工具检查服务器是否正常运行:

```bash
# 测试本地服务器
python servertest.py --base-url http://localhost:5001

# 测试远程服务器
python servertest.py --base-url https://your-server:5001

# 跳过图片生成测试 (图片生成较慢)
python servertest.py --base-url http://localhost:5001 --skip-image

# 以 JSON 格式输出结果
python servertest.py --base-url http://localhost:5001 --json

# 设置超时和重试次数
python servertest.py --base-url http://localhost:5001 --timeout 120 --retries 2
```

## 📝 提示词模板

`prompt_templates.py` 提供了以下功能:

- **FALLBACK_LAYOUT_CONFIG**: 默认的界面配置,用于模型返回异常时的兜底
- **build_layout_prompt()**: 根据对话历史构建界面生成提示词
- **extend_prompt_with_layout_instructions()**: 扩展提示词以包含界面生成指令
- **normalize_layout_response()**: 规范化模型返回的界面配置

## 🔧 技术细节

### Gemini 服务器特点:
- 使用 Google Gemini 2.0/2.5 模型
- 支持文本和图片生成
- 使用 `genai.Client` 进行 API 调用

### OpenAI 服务器特点:
- 兼容 OpenAI API 和 OpenRouter
- 支持自定义基础 URL
- 提供健康检查功能
- 支持 JSON Schema 严格模式

## ⚙️ 配置选项

### 环境变量

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| `GEMINI_API_KEY` | Gemini API 密钥 | 必需 |
| `OPENAI_API_KEY` | OpenAI API 密钥 | 必需 |
| `OPENAI_BASE_URL` | OpenAI API 基础地址 | `https://api.openai.com/v1` |
| `OPENAI_TEXT_MODEL` | 文本生成模型 | `gpt-4.1-mini` |
| `OPENAI_IMAGE_MODEL` | 图片生成模型 | `gpt-image-1` |
| `PORT` | 服务器端口 | `5001` |

## 🐛 故障排查

### 1. "GEMINI_API_KEY 环境变量未设置"
确保已正确设置环境变量:
```bash
export GEMINI_API_KEY='your-key-here'
```

### 2. "连接超时"
- 检查网络连接
- 增加超时时间: `--timeout 120`
- 检查 API 配额是否用尽

### 3. "API 返回结果中未找到图片"
- 确认使用的模型支持图片生成
- 检查提示词是否清晰明确

## 📚 更多信息

- [Flask 文档](https://flask.palletsprojects.com/)
- [Google Gemini API](https://ai.google.dev/)
- [OpenAI API 文档](https://platform.openai.com/docs/)

