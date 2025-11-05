# 📝 更新日志

## [2025-10-29-2] 🚀 新增 SiliconFlow 支持

### ✨ 新增服务商

#### SiliconFlow（硅基流动）🇨🇳
- ✅ 新增 `aigc-siliconflow-server.py` 服务器
- ✅ 支持文本和图片生成
- ✅ 使用快手可图（Kolors）模型
- ✅ 自动下载图片并转换为 base64
- ✅ 国内访问速度快，价格实惠

**优势：**
- 🚀 **访问快** - 国内服务商，无需翻墙
- 💰 **价格低** - 约 ¥0.02/张，比国外便宜 80%
- 🎨 **质量好** - 使用快手可图高质量模型
- 📝 **中文好** - 中文提示词效果优秀

### 📄 新增文档

1. **SiliconFlow配置指南.md** - 详细配置和使用指南
2. **立即使用SiliconFlow.md** - 5 分钟快速开始
3. **start-siliconflow.sh** - 专用启动脚本

### 🎯 推荐配置

**对于国内用户（强烈推荐）：**
```bash
export SILICONFLOW_API_KEY='sk-your-key'
./aigc_server/start-siliconflow.sh
```

### 🆚 四种方案对比

| 方案 | 速度 | 价格 | 质量 | 推荐场景 |
|------|------|------|------|---------|
| **SiliconFlow** 🇨🇳 | ⚡⚡⚡ | 💰 | ⭐⭐⭐⭐ | 国内用户首选 |
| **OpenRouter** | ⚡⚡ | 💰💰 | ⭐⭐⭐⭐ | 需要多模型 |
| **Gemini** | ⚡⚡ | 💰 | ⭐⭐⭐⭐ | 免费额度高 |
| **OpenAI 官方** | ⚡ | 💰💰💰 | ⭐⭐⭐⭐⭐ | 最高质量 |

---

## [2025-10-29] 🎉 重大更新：完整支持 OpenRouter 图像生成

### ✅ 新功能

#### 1. OpenRouter 图像生成支持
- ✅ 自动检测 OpenRouter 并使用正确的 API 格式
- ✅ 支持通过 `chat/completions` + `modalities` 生成图片
- ✅ 自动选择合适的图像生成模型
- ✅ 统一的前端接口，无需修改前端代码

#### 2. 智能 API 适配
服务器现在会根据 `OPENAI_BASE_URL` 自动选择正确的调用方式：
- **OpenRouter**: `chat/completions` + `modalities: ["image", "text"]`
- **OpenAI 官方**: `images/generate` + `response_format: "b64_json"`

#### 3. 自动模型选择
```python
# OpenRouter 默认使用支持图像的 Gemini 模型
if "openrouter.ai" in OPENAI_BASE_URL:
    DEFAULT_IMAGE_MODEL = "google/gemini-2.5-flash-image-preview"
else:
    DEFAULT_IMAGE_MODEL = "dall-e-3"
```

### 📄 新增文档

1. **OpenRouter图像生成配置.md** - OpenRouter 详细配置指南
2. **快速修复405错误-更新版.md** - OpenRouter 用户快速修复指南
3. **CHANGELOG.md** - 本更新日志
4. **start-openrouter.sh** - OpenRouter 专用启动脚本

### 🔧 修改的文件

#### `aigc-openai-server.py`
**主要更新：**
- ✅ 添加 OpenRouter 图像生成支持
- ✅ 智能检测 API 类型并自动适配
- ✅ 完善的错误处理和日志输出
- ✅ 支持 Base64 图片数据提取

**代码变更：**
```python
# 之前：只支持 OpenAI 格式
resp = client.images.generate(...)

# 现在：自动适配
if is_openrouter:
    # OpenRouter 方式
    response = client.chat.completions.create(
        messages=[...],
        extra_body={"modalities": ["image", "text"]}
    )
else:
    # OpenAI 官方方式
    resp = client.images.generate(...)
```

### 🚀 使用方式

#### OpenRouter 用户（推荐配置）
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

### 🎯 修复的问题

#### ❌ 问题：Error 405 - OpenRouter 图像生成失败
**原因：** 服务器使用了 OpenAI 专用的 `images.generate` 接口，OpenRouter 不支持

**解决：** 
- ✅ 添加 OpenRouter 适配逻辑
- ✅ 使用 `chat/completions` + `modalities` 格式
- ✅ 自动检测和切换 API 格式

#### ❌ 问题：文档中错误说明 OpenRouter 不支持图像
**感谢用户指正！**

**解决：**
- ✅ 更新所有相关文档
- ✅ 添加 OpenRouter 配置指南
- ✅ 创建专用启动脚本

### 📊 支持的图像生成方式

| 提供商 | API 格式 | 默认模型 | 状态 |
|--------|---------|---------|------|
| **OpenRouter** | chat/completions + modalities | google/gemini-2.5-flash-image-preview | ✅ 已支持 |
| **Gemini 直接** | generate_content | gemini-2.0-flash-preview-image-generation | ✅ 已支持 |
| **OpenAI 官方** | images.generate | dall-e-3 | ✅ 已支持 |

### 🧪 验证测试

```bash
# 测试所有接口
./aigc_server/test-server.sh

# 预期输出：
# ✔ generate-text 通过
# ✔ generate-json 通过
# ✔ generate-layout 通过
# ✔ generate-image 通过（使用 OpenRouter 方式）
```

### 💡 技术亮点

1. **自动化适配** - 无需手动切换，服务器自动识别
2. **向后兼容** - 前端无需任何修改
3. **统一接口** - 不管用哪个提供商，API 接口保持一致
4. **详细日志** - 清楚显示使用的是哪种方式
5. **错误提示** - 提供具体的修复建议

### 📚 文档体系

```
aigc_server/
├── 快速入门
│   ├── 快速修复405错误-更新版.md ⭐ (OpenRouter 用户看这个)
│   ├── 启动指南.md
│   └── README.md
├── 深入配置
│   ├── OpenRouter图像生成配置.md (新增)
│   └── 故障排查.md
├── 项目管理
│   ├── CHANGELOG.md (本文件)
│   └── 问题修复总结.md
└── 启动脚本
    ├── start-openrouter.sh (新增)
    ├── start-gemini.sh
    ├── start-openai.sh
    └── test-server.sh
```

### 🎓 学习要点

#### API 设计的多样性
不同 AI 提供商有不同的接口设计：
- OpenAI: 专用端点 `/images/generate`
- OpenRouter: 通用端点 + 参数区分
- 需要服务器层面做适配

#### 灵活的服务器设计
- ✅ 运行时检测配置
- ✅ 自动选择合适的 API 格式
- ✅ 统一的对外接口
- ✅ 详细的日志和错误提示

### 🙏 致谢

感谢用户提供 OpenRouter 图像生成的资料，让我们修正了文档中的错误，并实现了完整的 OpenRouter 支持！

---

## [之前的更新]

### [2025-10-29] 项目结构整理
- ✅ 将所有服务器文件移至 `aigc_server/` 目录
- ✅ 创建启动脚本
- ✅ 添加完整文档
- ✅ 修改 OpenAI 服务器默认配置

---

**当前版本:** 2.0 (OpenRouter 完整支持版)  
**更新时间:** 2025-10-29  
**状态:** ✅ 生产就绪

