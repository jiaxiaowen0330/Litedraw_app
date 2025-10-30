# 🎭 全新Demo系统完整文档

> 基于最新的分层素材管理系统  
> 完成时间：2025-10-30  
> 主题：清新护肤品海报

## 🎯 Demo 设计理念

### 为什么选择"护肤品海报"？

1. **视觉冲击力** - 清新自然的配色，吸引眼球
2. **图层丰富** - 4个图层展示分层效果
3. **实用性强** - 真实的商业应用场景
4. **功能展示** - 完美演示上传、AI生成、抠图等功能

### Demo 特色

- ✨ 完整展示新的素材管理流程
- ✨ 演示图层计划注入
- ✨ 展示一键生成功能
- ✨ 展示详情弹窗交互
- ✨ 展示默认布局组装

## 📊 完整数据流

```
ChatScreen
  用户输入: "我想设计一张清新自然的护肤品海报"
  ↓
  AI生成表单:
    - 产品定位 [天然有机]
    - 主打卖点 [补水保湿]
    - 视觉风格 [清新自然]
    - 色调偏好 [薄荷绿]
  ↓
  用户选择选项
  ↓
  点击"生成编辑界面"
  ↓ 并行调用（模拟）
  ├─ layoutConfig（编辑界面配置）
  └─ layerPlan（4个图层）
      ↓
EditScreen
  ├─ 素材管理区域
  │   └─ media-uploader（4个素材卡片）
  │       ├─ 清新背景（背景层）
  │       ├─ 护肤品瓶（主体层）
  │       ├─ 绿叶装饰（装饰层）
  │       └─ 水滴元素（装饰层）
  │
  ├─ 文案内容
  │   ├─ 主标题："天然之美\n由内而外"
  │   └─ 副标题："有机植萃 · 深度补水"
  │
  └─ 视觉设置
      ├─ 配色方案：清新绿调
      ├─ 画幅比例：3:4
      └─ 氛围标签：清新、自然
  ↓
  点击 "✨ 一键生成" （demo可选）
  ↓
  点击 "生成预览"
  ↓
LoadingScreen（组装模式）
  ├─ 生成背景（使用示例图片）
  ├─ 收集素材
  ├─ 默认布局
  └─ 组装画布
  ↓
PreviewScreen
  └─ 显示完整海报
```

## 🎨 Demo 数据结构

### 1. 图层计划 (DEMO_V2_LAYER_PLAN)

```typescript
{
  layer_plan: [
    {
      layer_id: 'background-gradient',
      layer_type: 'background',
      layer_name: '清新背景',
      prompt: 'Fresh mint green gradient background...',
      order: 0,
      placement: { x: 0.5, y: 0.5, scale: 1.0 },
      generation_params: {
        needs_transparent_bg: false,
        aspect_ratio: '3:4'
      }
    },
    {
      layer_id: 'skincare-bottle',
      layer_type: 'subject',
      layer_name: '护肤品瓶',
      prompt: 'Luxury skincare serum bottle...',
      order: 1,
      placement: { x: 0.5, y: 0.45, scale: 1.2 },
      generation_params: {
        needs_transparent_bg: true,
        aspect_ratio: '1:1'
      }
    },
    {
      layer_id: 'green-leaves',
      layer_type: 'decoration',
      layer_name: '绿叶装饰',
      prompt: 'Fresh green monstera leaves...',
      order: 2,
      placement: { x: 0.2, y: 0.3, scale: 0.8 }
    },
    {
      layer_id: 'water-droplets',
      layer_type: 'decoration',
      layer_name: '水滴元素',
      prompt: 'Crystal clear water droplets...',
      order: 3,
      placement: { x: 0.7, y: 0.6, scale: 0.6 }
    }
  ],
  estimated_layers: 4,
  estimated_time_seconds: 48
}
```

### 2. 动态布局配置 (DEMO_V2_LAYOUT_CONFIG)

#### Section 1: 素材管理

```typescript
{
  id: 'materials-section',
  title: '素材管理',
  components: [
    {
      type: 'media-uploader',
      id: 'layer-materials',
      title: '图层素材',
      slots: [
        // 4个slots，自动从图层计划注入
      ]
    }
  ]
}
```

#### Section 2: 文案内容

```typescript
{
  id: 'text-content',
  title: '文案内容',
  components: [
    {
      type: 'text-area',
      id: 'headline-text',
      defaultValue: '天然之美\n由内而外'
    },
    {
      type: 'text-area',
      id: 'tagline-text',
      defaultValue: '有机植萃 · 深度补水'
    }
  ]
}
```

#### Section 3: 视觉设置

```typescript
{
  id: 'visual-settings',
  title: '视觉设置',
  components: [
    {
      type: 'color-palette',
      id: 'color-scheme',
      options: [
        { id: 'fresh-green', label: '清新绿调', colors: [...] },
        { id: 'elegant-white', label: '优雅白调', colors: [...] },
        { id: 'soft-pink', label: '柔和粉调', colors: [...] }
      ]
    },
    {
      type: 'ratio-selector',
      id: 'aspect-ratio',
      defaultOptionId: '3:4'
    },
    {
      type: 'chip-group',
      id: 'mood-tags',
      defaultValue: ['fresh', 'natural']
    }
  ]
}
```

## 🎮 Demo 使用流程

### 方式 1：快速体验（推荐）

```
1. 打开应用（默认Demo模式）
2. 看到欢迎消息
3. 输入框已填入："我想设计一张清新自然的护肤品海报"
4. 点击发送
5. AI返回表单，自动展开选项
6. 点击选择选项（产品定位、卖点、风格、色调）
7. 点击"生成编辑界面"
8. 进入EditScreen，看到：
   - 素材库（4个图层素材卡片）
   - 文案内容区域
   - 视觉设置区域
9. 点击 "✨ 一键生成"（可选，演示批量生成）
10. 点击 "生成预览"
11. LoadingScreen组装（约2秒）
12. 进入PreviewScreen，看到完整海报
```

### 方式 2：深度体验

```
步骤1-8: 同上
9. 点击某个素材卡片的 ⚙️ 按钮
10. 查看详情弹窗：
    - 查看完整的AI提示词
    - 查看图层类型和顺序
11. 在弹窗中操作：
    - 点击 "📤 上传" 上传自己的图片
    - 或点击 "✨ AI生成" 生成素材
    - 或点击 "🎨 抠图" 移除背景
12. 关闭弹窗，看到小卡片更新
13. 点击"生成预览"
14. 进入PreviewScreen
```

## 🎨 界面展示

### ChatScreen

```
┌────────────────────────────────────┐
│ [菜单]    新对话    [演示模式 ●]  │
├────────────────────────────────────┤
│                                    │
│ 👤 Bot:                            │
│ 你好！有什么创作想法，随时可以告诉│
│ 我。我可以帮你把模糊的想法变成具体│
│ 的图片。👋                         │
│                                    │
│                          👤 User:  │
│          我想设计一张清新自然的    │
│          护肤品海报                │
│                                    │
│ 👤 Bot:                            │
│ 太好了！让我帮你完善这个护肤品海报│
│ 的设计细节，请回答几个问题～       │
│                                    │
│ 产品定位                           │
│ [天然有机] [科技护肤]              │
│ [轻奢高端] [年轻活力]              │
│                                    │
│ 主打卖点                           │
│ [补水保湿] [美白亮肤]              │
│ [抗衰修护] [舒缓敏感]              │
│                                    │
│ 视觉风格                           │
│ [清新自然] [简约现代]              │
│ [奢华优雅] [活力时尚]              │
│                                    │
│ 色调偏好                           │
│ [薄荷绿] [珍珠白]                  │
│ [玫瑰金] [天空蓝]                  │
├────────────────────────────────────┤
│ [请输入你想生成的内容___________] │
│                          [发送] [🎤]│
│                                    │
│ ┌────────────────────────────────┐ │
│ │      生成编辑界面              │ │
│ └────────────────────────────────┘ │
└────────────────────────────────────┘
```

### EditScreen

```
┌────────────────────────────────────┐
│ ← 编辑页面                 [Demo] │
├────────────────────────────────────┤
│ ┌────────────────────────────────┐ │
│ │ 生成目标概要          [查看▼] │ │
│ │ 清新自然的护肤品海报，强调天然 │ │
│ │ 有机与补水保湿功效             │ │
│ │                                │ │
│ │ 产品定位: [天然有机]           │ │
│ │ 主打卖点: [补水保湿]           │ │
│ │ 视觉风格: [清新自然]           │ │
│ └────────────────────────────────┘ │
│                                    │
│ ┌────────────────────────────────┐ │
│ │ 📦 图层素材  [✨一键生成] [+] │ │
│ │ 管理 4 个图层素材              │ │
│ ├────────────────────────────────┤ │
│ │ ◉ 用户上传                     │ │
│ │                                │ │
│ │ ┌───┐ ┌───┐ ┌───┐ ┌───┐  →   │ │
│ │ │🖼️│ │🧴│ │🍃│ │💧│         │ │
│ │ │背景│ │瓶子│ │叶子│ │水滴│      │ │
│ │ └───┘ └───┘ └───┘ └───┘      │ │
│ │  ⚙️🗑️  ⚙️🗑️  ⚙️🗑️  ⚙️🗑️     │ │
│ └────────────────────────────────┘ │
│                                    │
│ ┌────────────────────────────────┐ │
│ │ ✍️ 文案内容                    │ │
│ ├────────────────────────────────┤ │
│ │ 主标题                         │ │
│ │ ┌──────────────────────────┐   │ │
│ │ │天然之美                  │   │ │
│ │ │由内而外                  │   │ │
│ │ └──────────────────────────┘   │ │
│ │                                │ │
│ │ 副标题                         │ │
│ │ ┌──────────────────────────┐   │ │
│ │ │有机植萃 · 深度补水       │   │ │
│ │ └──────────────────────────┘   │ │
│ └────────────────────────────────┘ │
│                                    │
│ ┌────────────────────────────────┐ │
│ │ 🎨 视觉设置                    │ │
│ ├────────────────────────────────┤ │
│ │ 配色方案                       │ │
│ │ ● 清新绿调  ○ 优雅白调        │ │
│ │ ○ 柔和粉调                     │ │
│ │                                │ │
│ │ 画幅比例                       │ │
│ │ [1:1] [3:4✓] [16:9] [9:16]     │ │
│ │                                │ │
│ │ 氛围标签                       │ │
│ │ [清新✓] [自然✓] [优雅] [高级] │ │
│ └────────────────────────────────┘ │
│                                    │
│ ┌────────────────────────────────┐ │
│ │        生成预览                │ │
│ └────────────────────────────────┘ │
└────────────────────────────────────┘
```

### 素材详情弹窗

```
点击素材卡片的 ⚙️ 按钮后：

    ┌─────────────────────────────┐
    │ 素材详情              ✕    │
    ├─────────────────────────────┤
    │ 🧴 护肤品瓶      [待处理]  │
    │ 主体层                      │
    │ ┌───────────────────────┐   │
    │ │                       │   │
    │ │   [🖼️ 暂无素材]      │   │
    │ │                       │   │
    │ └───────────────────────┘   │
    │                             │
    │ AI 提示词:                  │
    │ Luxury skincare serum       │
    │ bottle, elegant frosted     │
    │ glass, minimalist design... │
    │                             │
    │ ┌─────┐ ┌──────────────┐   │
    │ │📤上传│ │✨ AI生成     │   │
    │ └─────┘ └──────────────┘   │
    │ ┌────────────────────┐     │
    │ │ 🎨 抠图            │     │
    │ └────────────────────┘     │
    │                             │
    │ 启用此素材            ●    │
    └─────────────────────────────┘
```

## 💾 Demo 数据文件

### demoDataV2.ts 导出

```typescript
// ChatScreen 数据
export const DEMO_V2_INITIAL_USER_PROMPT
export const DEMO_V2_FORM_PAYLOAD
export const DEMO_V2_SELECTED_OPTIONS
export const DEMO_V2_FOLLOWUP_RESPONSE

// EditScreen 数据
export const DEMO_V2_LAYOUT_CONFIG
export const DEMO_V2_LAYER_PLAN
export const DEMO_V2_GENERATED_PROMPT

// LoadingScreen 数据
export const DEMO_V2_STABLE_DIFFUSION_PROMPT
export const DEMO_V2_GENERATION_CONTEXT

// 素材数据
export const DEMO_V2_MATERIALS
export const DEMO_V2_CHAT_HISTORY
```

## 🔧 技术实现

### ChatScreen Demo 处理

```typescript
// 初始提示词
const [inputText, setInputText] = useState(
  demoMode ? DEMO_V2_INITIAL_USER_PROMPT : ''
);

// Demo消息处理
const handleDemoSend = (updatedMessages, isFirstUserMessage) => {
  if (isFirstUserMessage) {
    // 返回新的表单
    const newBotMessage = {
      text: DEMO_V2_FORM_PAYLOAD.text_response,
      form: DEMO_V2_FORM_PAYLOAD.form,
    };
    setMessages([...updatedMessages, newBotMessage]);
  }
};

// 生成编辑界面
if (demoMode) {
  navigation.replace('EditScreen', {
    layoutConfig: DEMO_V2_LAYOUT_CONFIG,
    generatedPrompt: DEMO_V2_GENERATED_PROMPT,
    layerPlan: DEMO_V2_LAYER_PLAN,  // 🔥 传递图层计划
    selectedOptions: DEMO_V2_SELECTED_OPTIONS,
    mode: 'demo',
  });
}
```

### EditScreen Demo 处理

```typescript
// 使用demo配置
const layoutConfig = useMemo(() => {
  const baseConfig = layoutConfigParam ?? 
    (demoMode ? DEMO_V2_LAYOUT_CONFIG : DEMO_LAYOUT_CONFIG);
  
  // 注入图层计划
  if (params.layerPlan) {
    return injectLayerPlanToLayout(baseConfig, params.layerPlan);
  }
  
  return baseConfig;
}, [layoutConfigParam, params.layerPlan, demoMode]);

// 生成预览
if (mode === 'demo') {
  // 收集素材数据
  const materials = extractMaterialsFromUploader(uploaderState);
  const materialsCollectionData = materials.map(m => materialToCollectionData(m));
  
  // 导航到组装流程
  navigation.navigate('LoadingScreen', {
    compositionMode: true,
    layerPlan: params.layerPlan,
    materialsData: materialsCollectionData,
    isDemo: true,  // 🔥 标记为demo
  });
}
```

### LoadingScreen Demo 处理

```typescript
const isDemo = params.isDemo || false;

// 组装模式
if (compositionMode) {
  // 生成背景
  if (!backgroundImageUri && backgroundTask) {
    if (isDemo) {
      // 🎭 Demo模式：使用示例图片
      const { Image: RNImage } = await import('react-native');
      backgroundImageUri = RNImage.resolveAssetSource(
        images.examples.generatedImage
      ).uri;
      
      // 模拟延迟
      await new Promise(resolve => setTimeout(resolve, 800));
    } else {
      // 真实模式：调用API
      const response = await axios.post('/generate-image', {...});
      backgroundImageUri = response.data.image_base64;
    }
  }
  
  // 其他步骤相同...
}
```

## 📝 使用说明

### 切换到 Demo 模式

在 ChatScreen 右上角，打开"演示模式"开关。

### Demo 模式特点

1. **不调用真实API**
   - 使用预设的响应数据
   - 使用示例图片
   - 节省API费用

2. **展示完整流程**
   - 从对话到预览
   - 所有功能都可体验
   - 数据流完整

3. **快速响应**
   - 模拟延迟很短
   - 立即看到效果

## 🎯 Demo 优势

### 对比旧 Demo

| 方面 | 旧Demo | 新Demo (V2) |
|------|--------|-------------|
| 主题 | 中国风商品海报 | 清新护肤品海报 |
| 图层 | 无图层概念 | 4个图层（背景+主体+装饰） |
| 素材管理 | 无 | ✅ 完整的素材管理 |
| 一键生成 | 无 | ✅ 支持 |
| 详情弹窗 | 无 | ✅ 支持 |
| 布局系统 | 无 | ✅ 默认布局 |
| 数据流 | 简单 | ✅ 完整的新系统 |

### 展示功能

- ✅ 并行API调用
- ✅ 图层计划注入
- ✅ 素材卡片管理
- ✅ 一键生成按钮
- ✅ 详情弹窗
- ✅ 上传/生成/抠图
- ✅ 默认布局组装
- ✅ 完整预览

## 🔮 扩展 Demo 素材

### 方式 1：使用生成脚本（可选）

```bash
# 生成真实的demo素材
node scripts/generate-demo-materials.js

# 这会调用后端API生成4张图片：
# - demo-background.txt (背景)
# - demo-product.txt (产品)
# - demo-leaf.txt (绿叶)
# - demo-droplet.txt (水滴)
```

### 方式 2：直接在Demo模式体验

- 点击 "✨ 一键生成" 
- 实际调用后端生成真实素材
- 生成后保存在 componentState 中

### 方式 3：手动上传

- 点击素材卡片的 ⚙️
- 点击 "📤 上传"
- 选择自己的图片

## ✨ Demo 亮点

### 1. 真实场景
- 商业海报设计
- 多图层组合
- 实用性强

### 2. 功能完整
- 展示所有新功能
- 数据流完整
- 交互流畅

### 3. 易于理解
- 步骤清晰
- 反馈及时
- 学习曲线平滑

### 4. 视觉美观
- 清新配色
- 现代UI
- 专业感强

## 📋 文件清单

### 新增文件
1. `src/demo/demoDataV2.ts` - V2 demo数据
2. `scripts/generate-demo-materials.js` - 素材生成脚本（可选）

### 修改文件
1. `src/screens/ChatScreen.tsx` - 使用V2 demo
2. `src/screens/EditScreen.tsx` - 使用V2 demo
3. `src/screens/LoadingScreen.tsx` - Demo模式处理

## 🎊 总结

### 新Demo系统的价值

1. **展示最新功能** ✨
   - 完整的分层素材管理
   - 图层计划系统
   - 一键生成
   - 详情弹窗

2. **易于演示** 🎭
   - 不需要后端
   - 快速响应
   - 数据完整

3. **学习价值** 🎓
   - 展示正确的使用方式
   - 最佳实践示例
   - 完整的数据流

4. **商业价值** 💼
   - 真实应用场景
   - 专业视觉效果
   - 可直接展示客户

---

**Demo V2 完成** ✅  
**基于最新系统** 🆕  
**完美展示功能** ✨  
**立即可用** 🚀

