# 🎨 OpenRouter 图像生成配置指南

## ✅ 修正说明

感谢发现！**OpenRouter 确实支持图像生成**，但使用不同的 API 格式。

### 🔍 关键区别

| 方式 | API 端点 | 使用场景 |
|------|---------|---------|
| **OpenAI 官方** | `/v1/images/generate` | OpenAI DALL-E 模型 |
| **OpenRouter** | `/v1/chat/completions` + `modalities` | 通过 chat API 生成图片 |

---

## 🚀 OpenRouter 图像生成配置

### 1️⃣ 设置环境变量

```bash
# OpenRouter API Key
export OPENAI_API_KEY='sk-or-v1-...'  # 你的 OpenRouter Key

# 使用 OpenRouter
export OPENAI_BASE_URL='https://openrouter.ai/api/v1'

# 指定支持图像生成的模型（可选，已有默认值）
export OPENAI_IMAGE_MODEL='google/gemini-2.5-flash-image-preview'
```

### 2️⃣ 启动服务器

```bash
cd aigc_server
python3 aigc-openai-server.py
```

**服务器会自动检测** OpenRouter 并使用正确的 API 格式！

---

## 📋 支持图像生成的 OpenRouter 模型

根据你的资料，以下模型支持图像生成（`output_modalities` 包含 `"image"`）：

### 推荐模型

| 模型 ID | 说明 | 特点 |
|---------|------|------|
| `google/gemini-2.5-flash-image-preview` | Gemini 2.5 Flash 图像预览版 | ⭐ 推荐，速度快 |
| `google/gemini-2.0-flash-exp:generate-content` | Gemini 2.0 Flash 实验版 | 功能丰富 |
| `google/gemini-exp-1206:free` | Gemini 实验版（免费） | 💰 免费额度 |

### 配置示例

```bash
# 使用 Gemini 2.5 Flash（推荐）
export OPENAI_IMAGE_MODEL='google/gemini-2.5-flash-image-preview'

# 使用 Gemini 2.0 Flash
export OPENAI_IMAGE_MODEL='google/gemini-2.0-flash-exp:generate-content'

# 使用免费版本
export OPENAI_IMAGE_MODEL='google/gemini-exp-1206:free'
```

---

## 🔧 技术实现细节

### OpenRouter API 格式

服务器现在会根据 `OPENAI_BASE_URL` 自动选择正确的格式：

**OpenRouter 方式：**
```python
response = client.chat.completions.create(
    model="google/gemini-2.5-flash-image-preview",
    messages=[{"role": "user", "content": prompt}],
    extra_body={
        "modalities": ["image", "text"]  # 关键参数！
    }
)

# 从响应中提取图片
message = response.choices[0].message
if message.images:
    image_url = message.images[0].image_url.url  # Base64 数据 URL
```

**OpenAI 官方方式：**
```python
response = client.images.generate(
    model="dall-e-3",
    prompt=prompt,
    response_format="b64_json"
)

# 从响应中提取图片
image_base64 = response.data[0].b64_json
```

---

## 📊 响应格式差异

### OpenRouter 响应结构

```json
{
  "choices": [
    {
      "message": {
        "role": "assistant",
        "content": "...",
        "images": [
          {
            "image_url": {
              "url": "data:image/png;base64,iVBORw0KGgo..."
            }
          }
        ]
      }
    }
  ]
}
```

### OpenAI 官方响应结构

```json
{
  "data": [
    {
      "b64_json": "iVBORw0KGgo..."
    }
  ]
}
```

---

## ✅ 测试验证

### 测试 OpenRouter 图像生成

```bash
# 1. 配置 OpenRouter
export OPENAI_API_KEY='sk-or-v1-你的key'
export OPENAI_BASE_URL='https://openrouter.ai/api/v1'
export OPENAI_IMAGE_MODEL='google/gemini-2.5-flash-image-preview'

# 2. 启动服务器
cd aigc_server
python3 aigc-openai-server.py

# 3. 测试（在另一个终端）
curl -X POST http://localhost:5001/generate-image \
  -H "Content-Type: application/json" \
  -d '{"prompt": "A beautiful sunset over mountains"}'
```

**成功的日志输出：**
```
收到图片生成请求，prompt: A beautiful sunset over mountains
使用 OpenRouter 方式生成图片...
图片生成成功（OpenRouter），以 Base64 返回。
```

---

## 🆚 三种方案对比

### 方案 A：OpenRouter + Gemini（现在可用！）✅

```bash
export OPENAI_API_KEY='sk-or-v1-...'
export OPENAI_BASE_URL='https://openrouter.ai/api/v1'
./aigc_server/start-openai.sh
```

**优点：**
- ✅ 通过 OpenRouter 统一管理 API
- ✅ 支持多个模型切换
- ✅ 统一计费和监控
- ✅ 文本 + 图片都支持

**适用场景：**
- 已经在使用 OpenRouter
- 需要访问多个 AI 提供商
- 需要统一的 API 管理

---

### 方案 B：Gemini 直接访问（最简单）⭐

```bash
export GEMINI_API_KEY='your-key'
./aigc_server/start-gemini.sh
```

**优点：**
- ✅ 配置最简单
- ✅ 直连速度快
- ✅ 免费额度高

**适用场景：**
- 只使用 Gemini
- 追求最简配置

---

### 方案 C：OpenAI 官方 API

```bash
export OPENAI_API_KEY='sk-proj-...'
./aigc_server/start-openai.sh
```

**优点：**
- ✅ DALL-E 3 图片质量最高
- ✅ 官方支持，稳定性好

**适用场景：**
- 需要最高质量的图片
- 生产环境部署

---

## 🎯 推荐配置

### 对于你的情况（使用 OpenRouter）

```bash
# 完整的启动配置
export OPENAI_API_KEY='sk-or-v1-你的OpenRouter-Key'
export OPENAI_BASE_URL='https://openrouter.ai/api/v1'
export OPENAI_TEXT_MODEL='google/gemini-2.5-flash'  # 文本模型
export OPENAI_IMAGE_MODEL='google/gemini-2.5-flash-image-preview'  # 图像模型

# 启动服务器
cd aigc_server
python3 aigc-openai-server.py
```

**日志输出：**
```
[Boot] Using base_url=https://openrouter.ai/api/v1
       text_model=google/gemini-2.5-flash
       image_model=google/gemini-2.5-flash-image-preview
```

---

## 🐛 故障排查

### 问题：仍然报 405 错误

**原因：** 模型不支持图像生成

**解决：** 确认使用支持 `output_modalities: ["image"]` 的模型
```bash
export OPENAI_IMAGE_MODEL='google/gemini-2.5-flash-image-preview'
```

### 问题：返回"未找到图片数据"

**可能原因：**
1. 响应格式解析错误
2. 模型返回了文本而非图片

**调试：**
```python
# 服务器会输出详细日志
print(f"OpenRouter 返回内容: {str(message.content)[:200]}")
```

### 问题：图片质量不理想

**优化提示词：**
- 提供更详细的描述
- 指定风格、光照、构图等细节
- 使用英文提示词可能效果更好

---

## 📚 参考资料

- [OpenRouter 文档](https://openrouter.ai/docs)
- [OpenRouter 模型列表](https://openrouter.ai/models)
- [Gemini 图像生成文档](https://ai.google.dev/gemini-api/docs/image-generation)

---

## 💡 学到的知识点

### API 设计的多样性

不同的 AI 提供商有不同的 API 设计：
- **OpenAI**: 专用的 `/images/generate` 端点
- **OpenRouter**: 通过 chat API + `modalities` 参数
- **统一接口的重要性**: 需要在服务器层面做适配

### 灵活的服务器设计

好的服务器设计应该：
- ✅ 自动检测使用的服务提供商
- ✅ 适配不同的 API 格式
- ✅ 提供统一的接口给前端
- ✅ 详细的日志便于调试

---

**更新时间：** 2025-10-29  
**状态：** ✅ OpenRouter 图像生成已支持

