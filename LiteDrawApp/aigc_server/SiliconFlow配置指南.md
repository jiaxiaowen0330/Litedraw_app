# 🚀 SiliconFlow (硅基流动) 配置指南

## ✨ 为什么选择 SiliconFlow？

### 优势
- 🇨🇳 **国内服务商** - 访问速度快，无需翻墙
- 💰 **价格实惠** - 比国外服务商便宜很多
- 🎨 **高质量图片** - 使用快手可图（Kolors）模型
- 🔥 **稳定可靠** - 专业的 AI 服务平台
- 📝 **中文支持** - 文档和客服都是中文

### 适用场景
- ✅ 需要频繁生成图片的应用
- ✅ 预算有限的个人项目
- ✅ 需要快速响应的国内用户
- ✅ 想要稳定服务的生产环境

---

## 🎯 快速开始

### 1️⃣ 获取 API Key

#### 步骤 A：注册账户
1. 访问 [SiliconFlow 官网](https://siliconflow.cn/)
2. 点击"免费试用"或"注册"
3. 使用手机号或邮箱注册

#### 步骤 B：获取 API Key
1. 登录后进入控制台
2. 找到"API 密钥"或"API Keys"
3. 点击"创建新密钥"
4. 复制生成的 API Key（格式：`sk-...`）

#### 步骤 C：充值（可选）
- 新用户通常有免费额度
- 如需更多额度，可以在控制台充值
- 费用参考：图片生成约 ¥0.01-0.05 /张

---

### 2️⃣ 配置环境变量

```bash
# 设置 API Key（必需）
export SILICONFLOW_API_KEY='sk-your-api-key-here'

# 可选：自定义模型
export SILICONFLOW_TEXT_MODEL='Qwen/Qwen2.5-7B-Instruct'
export SILICONFLOW_IMAGE_MODEL='Kwai-Kolors/Kolors'

# 可选：自定义图片尺寸
export SILICONFLOW_IMAGE_SIZE='1024x1024'
```

---

### 3️⃣ 启动服务器

```bash
# 方式 A：使用启动脚本（推荐）
./aigc_server/start-siliconflow.sh

# 方式 B：手动启动
cd aigc_server
python3 aigc-siliconflow-server.py
```

**启动成功后，你会看到：**
```
==================================================
🚀 SiliconFlow AIGC 服务器启动
==================================================
文本模型: Qwen/Qwen2.5-7B-Instruct
图片模型: Kwai-Kolors/Kolors
默认尺寸: 1024x1024
==================================================

 * Running on http://0.0.0.0:5001
```

---

### 4️⃣ 测试服务器

```bash
# 在另一个终端运行
./aigc_server/test-server.sh
```

**成功的输出：**
```
✔ generate-text 通过
✔ generate-json 通过
✔ generate-layout 通过
✔ generate-image 通过
```

---

## 📋 支持的模型

### 文本生成模型

| 模型 ID | 说明 | 适用场景 |
|---------|------|---------|
| `Qwen/Qwen2.5-7B-Instruct` | 通义千问 2.5 (7B) | ⭐ 推荐，性价比高 |
| `Qwen/Qwen2.5-14B-Instruct` | 通义千问 2.5 (14B) | 更高质量 |
| `deepseek-ai/DeepSeek-V2.5` | DeepSeek V2.5 | 代码生成 |
| `meta-llama/Meta-Llama-3.1-8B-Instruct` | Llama 3.1 | 英文更好 |

### 图片生成模型

| 模型 ID | 说明 | 特点 |
|---------|------|------|
| `Kwai-Kolors/Kolors` | 快手可图 | ⭐ 推荐，中文理解好 |
| `stabilityai/stable-diffusion-3-medium` | SD 3 Medium | 高质量，慢 |
| `black-forest-labs/FLUX.1-schnell` | FLUX 快速版 | 速度快 |

**配置示例：**
```bash
# 使用不同的文本模型
export SILICONFLOW_TEXT_MODEL='Qwen/Qwen2.5-14B-Instruct'

# 使用不同的图片模型
export SILICONFLOW_IMAGE_MODEL='stabilityai/stable-diffusion-3-medium'
```

---

## 🎨 图片生成参数

### 支持的图片尺寸

| 尺寸 | 说明 | 适用场景 |
|------|------|---------|
| `1024x1024` | 正方形 | ⭐ 推荐，通用 |
| `768x1024` | 竖版海报 | 手机壁纸、海报 |
| `1024x768` | 横版海报 | 电脑壁纸、横幅 |
| `512x512` | 小图 | 快速预览 |

### 高级参数

```python
# 在前端调用时可以传递这些参数
{
    "prompt": "图片描述",
    "negative_prompt": "不想要的元素",  # 可选
    "image_size": "1024x1024",          # 可选
    "num_inference_steps": 20,          # 推理步数，越大质量越好
    "guidance_scale": 7.5,              # 引导系数，控制匹配度
    "seed": 12345                        # 随机种子，固定可重现
}
```

**参数说明：**

- **num_inference_steps**（推理步数）
  - 范围：1-50
  - 推荐：20（性价比最高）
  - 说明：数字越大，质量越好，但生成越慢

- **guidance_scale**（引导系数）
  - 范围：1-20
  - 推荐：7.5
  - 说明：控制生成结果与提示词的匹配度

- **seed**（随机种子）
  - 范围：任意整数，-1 表示随机
  - 说明：相同的种子+提示词会生成相同的图片

---

## 🔧 完整配置示例

### 基础配置（推荐新手）

```bash
#!/bin/bash
# SiliconFlow 基础配置

# API Key
export SILICONFLOW_API_KEY='sk-your-key-here'

# 启动服务器
./aigc_server/start-siliconflow.sh
```

### 高级配置（自定义模型）

```bash
#!/bin/bash
# SiliconFlow 高级配置

# API Key
export SILICONFLOW_API_KEY='sk-your-key-here'

# 文本模型：使用更强大的 14B 模型
export SILICONFLOW_TEXT_MODEL='Qwen/Qwen2.5-14B-Instruct'

# 图片模型：使用 FLUX 快速版
export SILICONFLOW_IMAGE_MODEL='black-forest-labs/FLUX.1-schnell'

# 默认图片尺寸：竖版海报
export SILICONFLOW_IMAGE_SIZE='768x1024'

# 自定义端口
export PORT=5002

# 启动服务器
cd aigc_server
python3 aigc-siliconflow-server.py
```

---

## 📊 API 接口文档

### 1. 生成图片

**端点：** `POST /generate-image`

**请求示例：**
```json
{
  "prompt": "professional tech poster, blue color, futuristic design, 4k",
  "negative_prompt": "low quality, blurry, watermark",
  "image_size": "1024x1024",
  "num_inference_steps": 20,
  "guidance_scale": 7.5
}
```

**响应示例：**
```json
{
  "prompt": "...",
  "image_base64": "iVBORw0KGgo...",
  "seed": 123456,
  "timings": {
    "inference": 15234
  }
}
```

### 2. 生成文本

**端点：** `POST /generate-text`

**请求示例：**
```json
{
  "prompt": "写一段关于人工智能的介绍"
}
```

### 3. 生成 JSON

**端点：** `POST /generate-json`

### 4. 生成布局

**端点：** `POST /generate-layout`

---

## 🐛 常见问题

### 问题 1：API Key 无效

**错误信息：**
```
ValueError: SILICONFLOW_API_KEY 环境变量未设置！
```

**解决方法：**
```bash
# 确认 API Key 已设置
echo $SILICONFLOW_API_KEY

# 如果为空，重新设置
export SILICONFLOW_API_KEY='sk-your-key-here'
```

---

### 问题 2：图片生成失败（401/402）

**可能原因：**
- 401: API Key 无效
- 402: 账户余额不足

**解决方法：**
1. 登录 SiliconFlow 控制台
2. 检查 API Key 是否正确
3. 查看账户余额
4. 如需充值，在控制台充值

---

### 问题 3：图片下载失败

**错误信息：**
```
图片下载失败: Connection timeout
```

**可能原因：**
- 网络连接问题
- SiliconFlow CDN 访问慢

**解决方法：**
- 检查网络连接
- 增加超时时间
- 重试请求

---

### 问题 4：生成速度慢

**优化建议：**

1. **降低推理步数**
   ```bash
   # 在请求中设置
   "num_inference_steps": 15  # 从 20 降到 15
   ```

2. **使用更快的模型**
   ```bash
   export SILICONFLOW_IMAGE_MODEL='black-forest-labs/FLUX.1-schnell'
   ```

3. **减小图片尺寸**
   ```bash
   export SILICONFLOW_IMAGE_SIZE='512x512'
   ```

---

## 💰 费用参考

### 图片生成

| 模型 | 费用 | 速度 |
|------|------|------|
| Kwai-Kolors/Kolors | ¥0.02/张 | 中等 |
| FLUX.1-schnell | ¥0.01/张 | 快 |
| SD 3 Medium | ¥0.05/张 | 慢 |

### 文本生成

| 模型 | 费用 | 说明 |
|------|------|------|
| Qwen2.5-7B | ¥0.0007/1K tokens | 经济 |
| Qwen2.5-14B | ¥0.0014/1K tokens | 性能更好 |

**示例计算：**
- 生成 100 张图片（Kolors）：¥2
- 生成 1000 次文本（平均 500 tokens）：¥0.35

---

## 🆚 与其他服务商对比

| 特性 | SiliconFlow | OpenAI | Gemini |
|------|-------------|---------|---------|
| **访问速度（国内）** | 🚀 快 | 🐢 慢 | 🏃 中等 |
| **价格** | 💰 便宜 | 💰💰💰 贵 | 💰 中等 |
| **图片质量** | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ |
| **中文支持** | ✅ 优秀 | ⚠️ 一般 | ✅ 良好 |
| **需要翻墙** | ❌ 不需要 | ✅ 需要 | ⚠️ 部分需要 |
| **文档语言** | 🇨🇳 中文 | 🇺🇸 英文 | 🇺🇸 英文 |

---

## 🎯 推荐配置

### 对于个人项目
```bash
export SILICONFLOW_API_KEY='sk-your-key'
export SILICONFLOW_IMAGE_MODEL='Kwai-Kolors/Kolors'
export SILICONFLOW_IMAGE_SIZE='1024x1024'
```

### 对于商业项目
```bash
export SILICONFLOW_API_KEY='sk-your-key'
export SILICONFLOW_TEXT_MODEL='Qwen/Qwen2.5-14B-Instruct'
export SILICONFLOW_IMAGE_MODEL='stabilityai/stable-diffusion-3-medium'
```

### 对于快速原型
```bash
export SILICONFLOW_API_KEY='sk-your-key'
export SILICONFLOW_IMAGE_MODEL='black-forest-labs/FLUX.1-schnell'
export SILICONFLOW_IMAGE_SIZE='512x512'
```

---

## 📚 参考资料

- [SiliconFlow 官网](https://siliconflow.cn/)
- [SiliconFlow 文档](https://docs.siliconflow.cn/)
- [API 参考](https://docs.siliconflow.cn/api-reference)
- [定价说明](https://siliconflow.cn/pricing)

---

**最后更新：** 2025-10-29  
**状态：** ✅ 已集成，可用于生产

