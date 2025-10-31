# 📦 Demo 素材生成工具

自动生成演示模式所需的所有图层素材、配色变体和布局示例。

## 🚀 快速开始

### 方法1：使用 npm 命令（推荐）

```bash
# 生成所有素材
npm run generate-materials

# 只生成图层素材（4个图层）
npm run generate-materials:layers

# 只生成配色变体（3种配色）
npm run generate-materials:variants

# 只生成布局示例（3种布局）
npm run generate-materials:layout

# 干运行模式（不实际生成，只显示计划）
npm run generate-materials:dry-run
```

### 方法2：直接运行脚本

```bash
# Node.js 版本（推荐）
node scripts/generate-demo-materials.js [选项]

# Python 版本
python scripts/generate-demo-materials.py [选项]
```

## 📋 前置要求

### 1. 启动 AIGC 服务器

确保 AIGC 服务器正在运行：

```bash
# 进入服务器目录
cd aigc_server

# 启动 SiliconFlow 服务器（推荐）
./start-siliconflow.sh

# 或使用其他服务器
./start-openai.sh
# ./start-gemini.sh
```

服务器默认运行在：
- **线上服务器**：`http://60.205.2.116:5001`
- **本地服务器**：`http://localhost:5001`

### 2. 检查服务器状态

```bash
# 测试服务器是否可用
curl http://60.205.2.116:5001/health

# 应该返回：
# {"status":"ok","message":"Server is running"}
```

## 🎯 生成素材说明

### 1. 图层素材（--layers）

生成 4 个图层素材，用于演示分层组装效果：

| 图层 | 文件名 | 说明 | 是否透明背景 |
|------|--------|------|-------------|
| 清新背景 | `layer-background.png` | 薄荷绿渐变背景 | ❌ |
| 护肤品瓶 | `layer-bottle.png` | 精致的护肤品瓶子 | ✅ |
| 绿叶装饰 | `layer-leaves.png` | 热带绿植装饰 | ✅ |
| 水滴元素 | `layer-droplets.png` | 晶莹的水滴 | ✅ |

**生成时间**：约 3-5 分钟

**用途**：
- 在 EditScreen 的素材库中显示预览
- 在 PreviewScreen 中组装为完整图片
- 演示图层叠加和位置调整功能

### 2. 配色变体（--variants）

生成 3 种配色方案的完整海报：

| 变体 | 文件名 | 配色 | 说明 |
|------|--------|------|------|
| 清新绿调 | `variant-green.png` | #A8E6CF, #56C596 | 薄荷绿主调，清新自然 |
| 优雅白调 | `variant-white.png` | #FFFFFF, #C4B5A0 | 珍珠白为主，高级优雅 |
| 柔和粉调 | `variant-pink.png` | #FFE5EC, #FFC2D4 | 玫瑰粉调，温柔细腻 |

**生成时间**：约 2-3 分钟

**用途**：
- 演示用户切换配色方案后的不同效果
- 展示参数调整对结果的影响
- 让用户体验快速迭代的价值

### 3. 布局示例（--layout）

生成 3 种不同构图方式的海报：

| 布局 | 文件名 | 说明 |
|------|--------|------|
| 中心构图 | `layout-central.png` | 产品居中，稳定平衡 |
| 对角线动势 | `layout-diagonal.png` | 对角线排列，动感活力 |
| 留白强调 | `layout-whitespace.png` | 大量留白，简约高级 |

**生成时间**：约 2-3 分钟

**用途**：
- 展示不同版式风格的效果
- 演示自动布局功能
- 提供多样化的视觉参考

## 🔧 命令行选项

### 通用选项

```bash
--server URL      # 指定服务器地址
                  # 默认: http://60.205.2.116:5001
                  # 示例: --server http://localhost:5001

--output DIR      # 指定输出目录
                  # 默认: src/assets/images/examples
                  # 示例: --output ./temp/images

--dry-run         # 干运行模式，只显示计划不实际生成
                  # 用于预览将要生成的素材

--help, -h        # 显示帮助信息
```

### 生成任务选项

```bash
--layers          # 只生成图层素材（4个文件）
--variants        # 只生成配色变体（3个文件）
--layout          # 只生成布局示例（3个文件）
--all             # 生成所有素材（默认，共10个文件）
```

## 📝 使用示例

### 示例 1：完整生成所有素材

```bash
npm run generate-materials
```

**输出：**
```
============================================================
     Demo 素材生成脚本 (Node.js)
============================================================

配置:
  服务器: http://60.205.2.116:5001
  输出目录: src/assets/images/examples
  生成图层素材: true
  生成配色变体: true
  生成布局示例: true

ℹ️  检查服务器连接...
✅ 服务器连接成功

============================================================
🎨 生成图层素材
============================================================

[1/4] 生成 清新背景
ℹ️  生成图片: Fresh mint green gradient background...
✅ 图片生成成功
✅ 保存图片: layer-background.png (245.3 KB)

[2/4] 生成 护肤品瓶
ℹ️  生成图片: Luxury skincare serum bottle...
✅ 图片生成成功
ℹ️  正在移除背景...
✅ 背景移除成功
✅ 保存图片: layer-bottle.png (189.7 KB)

... (更多输出)

============================================================
✨ 完成
============================================================

总耗时: 567.2 秒
输出目录: /path/to/src/assets/images/examples
```

### 示例 2：使用本地服务器

```bash
node scripts/generate-demo-materials.js --server http://localhost:5001
```

### 示例 3：只生成图层素材

```bash
npm run generate-materials:layers

# 或
node scripts/generate-demo-materials.js --layers
```

### 示例 4：干运行预览

```bash
npm run generate-materials:dry-run

# 输出预览而不实际生成
[DRY RUN] 将生成: layer-background.png
  Prompt: Fresh mint green gradient background...
  需要透明背景: false
```

### 示例 5：生成到自定义目录

```bash
node scripts/generate-demo-materials.js --output ./temp/demo-images
```

## 📂 生成的文件结构

运行完成后，将在 `src/assets/images/examples/` 目录生成以下文件：

```
src/assets/images/examples/
├── layer-background.png          # 图层1：背景
├── layer-bottle.png              # 图层2：主体产品
├── layer-leaves.png              # 图层3：装饰元素
├── layer-droplets.png            # 图层4：点缀细节
├── variant-green.png             # 变体1：清新绿调
├── variant-white.png             # 变体2：优雅白调
├── variant-pink.png              # 变体3：柔和粉调
├── layout-central.png            # 布局1：中心构图
├── layout-diagonal.png           # 布局2：对角线动势
├── layout-whitespace.png         # 布局3：留白强调
├── demo-materials-metadata.json  # 元数据（记录生成信息）
└── generated-skincare.png        # (已有) 示例完整图
```

## 🔄 更新代码以使用生成的素材

素材生成后，需要更新代码引用这些图片：

### 1. 更新 `src/assets/images/index.ts`

```typescript
const examples = {
  generatedImage: require('./examples/generated-skincare.png'),
  previewImage: require('./examples/previewimg.png'),
  
  // 🔥 新增：图层素材
  layerBackground: require('./examples/layer-background.png'),
  layerBottle: require('./examples/layer-bottle.png'),
  layerLeaves: require('./examples/layer-leaves.png'),
  layerDroplets: require('./examples/layer-droplets.png'),
  
  // 🔥 新增：配色变体
  variantGreen: require('./examples/variant-green.png'),
  variantWhite: require('./examples/variant-white.png'),
  variantPink: require('./examples/variant-pink.png'),
  
  // 🔥 新增：布局示例
  layoutCentral: require('./examples/layout-central.png'),
  layoutDiagonal: require('./examples/layout-diagonal.png'),
  layoutWhitespace: require('./examples/layout-whitespace.png'),
};
```

### 2. 更新 `src/demo/demoDataV2.ts`

```typescript
import { Image } from 'react-native';
import { images } from '../assets/images';

// 在 media-uploader 的 slots 中注入默认图片
slots: [
  {
    id: 'background-gradient',
    label: '清新背景',
    defaultEnabled: true,
    // 🔥 使用生成的图片
    defaultUri: Image.resolveAssetSource(
      images.examples.layerBackground
    ).uri,
    metadata: { /* ... */ },
  },
  {
    id: 'skincare-bottle',
    label: '护肤品瓶',
    defaultEnabled: true,
    // 🔥 使用生成的图片
    defaultUri: Image.resolveAssetSource(
      images.examples.layerBottle
    ).uri,
    metadata: { /* ... */ },
  },
  // ... 其他图层
]
```

### 3. 支持配色变体切换

```typescript
// PreviewScreen.tsx 或 LoadingScreen.tsx
if (isDemo) {
  const selectedColorScheme = generationContext?.uiState?.['color-scheme'];
  
  // 根据选择的配色方案使用不同的变体
  const variantImages = {
    'fresh-green': images.examples.variantGreen,
    'elegant-white': images.examples.variantWhite,
    'soft-pink': images.examples.variantPink,
  };
  
  const variantImage = variantImages[selectedColorScheme] || variantImages['fresh-green'];
  backgroundImageUri = Image.resolveAssetSource(variantImage).uri;
}
```

## ⚠️ 注意事项

### 1. 服务器可用性

- 确保服务器正在运行且可访问
- 线上服务器可能有访问限制或速率限制
- 本地服务器需要正确配置 API Key

### 2. 生成时间

- 每张图片生成时间：20-40秒
- 背景移除额外时间：10-20秒
- 总计时间取决于网络和服务器负载
- **建议在非高峰时段运行**

### 3. 文件大小

- 每张图片约 150-300 KB
- 总计约 2-3 MB
- 确保有足够的磁盘空间

### 4. 跳过已存在文件

- 脚本会自动跳过已存在的文件
- 如需重新生成，请先删除对应文件
- 或修改 `filename` 配置

### 5. 网络超时

如果遇到超时错误：
- 检查网络连接
- 增加 timeout 配置
- 重试单个任务而不是全部

## 🐛 故障排除

### 问题 1：服务器连接失败

```
❌ 服务器连接失败: connect ECONNREFUSED
```

**解决：**
1. 检查服务器是否启动：`./aigc_server/start-siliconflow.sh`
2. 检查服务器地址是否正确
3. 尝试访问健康检查端点：`curl http://服务器地址/health`

### 问题 2：图片生成失败

```
❌ 生成图片失败: API 错误: 500
```

**解决：**
1. 检查服务器日志查看详细错误
2. 确认 API Key 已正确配置
3. 检查 prompt 是否合法
4. 尝试减少 `num_inference_steps`

### 问题 3：背景移除失败

```
❌ 移除背景失败: timeout
```

**解决：**
1. 增加超时时间（在代码中修改 `timeout` 参数）
2. 检查服务器负载
3. 尝试手动调用 `/remove-background` 接口测试

### 问题 4：文件保存失败

```
❌ 保存图片失败: EACCES: permission denied
```

**解决：**
1. 检查目录权限：`ls -la src/assets/images/examples`
2. 确保有写入权限
3. 尝试使用 `--output` 指定其他目录

## 🎓 工作原理

### 生成流程

```
1. 读取配置
   ├─ 图层定义（来自 DEMO_V2_LAYER_PLAN）
   ├─ 配色方案（来自 DEMO_V2_LAYOUT_CONFIG）
   └─ 布局样式

2. 连接服务器
   └─ 健康检查 /health

3. 生成图片
   ├─ 调用 /generate-image API
   ├─ 传入 prompt 和参数
   └─ 获取 base64 图片数据

4. 处理透明背景（可选）
   ├─ 调用 /remove-background API
   └─ 传入原始图片的 base64 数据

5. 保存文件
   ├─ 解码 base64 数据
   ├─ 写入 PNG 文件
   └─ 生成元数据 JSON

6. 完成
   └─ 显示统计信息
```

### API 调用示例

**生成图片：**
```javascript
POST /generate-image
{
  "prompt": "Fresh mint green gradient background...",
  "negative_prompt": "low quality, blurry...",
  "image_size": "1024x1024",
  "num_inference_steps": 20,
  "guidance_scale": 7.5,
  "seed": 42
}

Response:
{
  "prompt": "...",
  "image_base64": "iVBORw0KGgoAAAANSUhEUgA..."
}
```

**移除背景：**
```javascript
POST /remove-background
{
  "image_base64": "iVBORw0KGgoAAAANSUhEUgA..."
}

Response:
{
  "image_base64": "iVBORw0KGgoAAAANSUhEUgA..."
}
```

## 📚 相关文档

- [PRD.md](../PRD.md) - 产品需求文档
- [DEMO_USAGE_GUIDE.md](../DEMO_USAGE_GUIDE.md) - Demo 模式使用指南
- [DEMO_V2_COMPLETE.md](../DEMO_V2_COMPLETE.md) - Demo V2 完整说明
- [aigc_server/README.md](../aigc_server/README.md) - AIGC 服务器文档

## 🤝 贡献

如需添加新的素材类型或修改生成参数：

1. 在脚本中添加新的定义数组
2. 创建对应的生成函数
3. 在 main 函数中调用
4. 更新此文档

## 📄 许可

MIT License


