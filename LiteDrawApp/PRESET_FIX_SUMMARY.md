# 预设案例离线模式修复总结

## 修复日期
2025-11-01

## 问题描述
1. ❌ 离线模式进入编辑界面报错：`each child in a list should have a unique "key" prop`
2. ❌ 画面构图、色彩调性卡片下的组件没有显示
3. ❌ 图层素材卡片的UI虽然显示，但素材库没有显示预设图片

## 根本原因
1. **组件类型错误**：预设数据使用了不存在的组件类型（`single-choice`, `slider`）
2. **数据结构不匹配**：组件配置格式与实际组件接口不符
3. **图片资源未加载**：slots 配置中缺少 `defaultUri` 字段

## 已完成的修复

### 1. 修复 `src/demo/presetSessions.ts`

#### A. 修正组件类型和结构
- ✅ 将 `type: 'single-choice'` 改为 `type: 'ratio-selector'`（画布比例）
- ✅ 将 `type: 'single-choice'` 改为 `type: 'chip-group'`（主色调）
- ✅ 将 `type: 'slider'` 改为 `type: 'slider-group'`（明度调整）

#### B. 修正数据格式
- ✅ `options` 从字符串数组改为对象数组：`[{id, label}]`
- ✅ `slider-group` 包装在 `sliders` 数组中
- ✅ 添加必需字段：`defaultOptionId`, `defaultValue`, `multiple`

#### C. 添加静态图片预加载
```typescript
import { images } from '../assets/images';

slots: [
  {
    id: 'background-slot',
    label: '背景层',
    defaultEnabled: true,
    defaultUri: images.presets.campingBackground,  // 🔥 直接预加载
    metadata: { ... }
  },
  // ... 其他 slots
]
```

#### D. 更新 UI 状态格式
```typescript
userUiState: {
  'aspect-ratio': '3:4',
  'color-tone': ['warm-tone'],  // chip-group 格式
  'brightness': {                // slider-group 格式
    'brightness-value': 10
  }
}
```

### 2. 修复 `src/components/dynamic/components/MediaUploader.tsx`

#### A. 处理 require() 返回的静态资源
```typescript
// 在 slots 初始化时转换 defaultUri
let uriValue = slotConfig.defaultUri ?? null;
if (typeof uriValue === 'number') {
  const resolvedSource = Image.resolveAssetSource(uriValue);
  uriValue = resolvedSource?.uri || null;
}
```

#### B. 支持静态资源显示
```typescript
{slot.uri ? (
  <Image source={{ uri: slot.uri }} />
) : slotConfig?.defaultUri ? (
  <Image 
    source={typeof slotConfig.defaultUri === 'number' 
      ? slotConfig.defaultUri 
      : { uri: slotConfig.defaultUri }} 
  />
) : ...}
```

### 3. 修复 `src/screens/EditScreen.tsx`

#### A. 确认初始化逻辑支持新组件
- ✅ `ratio-selector` 初始化（已存在，Line 1017-1020）
- ✅ `slider-group` 初始化（已存在，Line 1009-1016）
- ✅ `media-uploader` 正确处理 `defaultUri`（Line 1074）

#### B. 添加回放模式保护
```typescript
// handleGenerateSingleMaterial (Line 214-218)
if (playbackMode) {
  Alert.alert('回放模式', '回放模式下不支持重新生成素材');
  return;
}

// handleRemoveBackground (Line 365-369)
if (playbackMode) {
  Alert.alert('回放模式', '回放模式下不支持移除背景操作');
  return;
}

// handleGenerateAllMaterials (Line 476-480)
if (playbackMode) {
  Alert.alert('回放模式', '回放模式下不支持批量生成素材');
  return;
}
```

## 预期效果

### 离线模式演示流程
1. ✅ 启动应用，切换到离线模式
2. ✅ 点击预设建议"我是一个小红书户外运动博主..."
3. ✅ 进入 ChatScreen，显示表单并提交
4. ✅ 进入 EditScreen，显示完整的编辑界面：
   - 画面构图卡片正常显示（ratio-selector）
   - 色彩调性卡片正常显示（chip-group + slider-group）
   - 图层素材卡片显示 4 张预设图片：
     * 背景层：camping-background.png
     * 帐篷：camping-tent.png
     * 背包客：hiker-backpack.png
     * 文字装饰：camping-text.png
5. ✅ 点击"生成预览"进入 LoadingScreen
6. ✅ 快速加载后进入 PreviewScreen，显示完整场景

### 在线模式保证
- ✅ 所有修改都向后兼容
- ✅ 在线模式的正常流程不受影响
- ✅ 只是修复了数据结构，没有改变核心逻辑

## 使用的静态资源

所有图片均位于 `src/assets/images/examples/`：
- ✅ `camping-background.png` - 山野营地背景
- ✅ `camping-tent.png` - 黄色帐篷（已抠图）
- ✅ `hiker-backpack.png` - 背包客背影（已抠图）
- ✅ `camping-text.png` - 文字装饰（已抠图）

## 测试验证

### 验证步骤
1. 重新加载应用
2. 切换到离线模式
3. 选择预设案例
4. 检查 EditScreen 是否：
   - 无 key prop 错误
   - 组件正常显示
   - 图片正确加载
5. 完整走完演示流程

### 预期结果
- ❌ 修复前：报错 + 组件不显示 + 图片不显示
- ✅ 修复后：无错误 + 组件正常 + 图片正常

## 备注

- 所有修改仅影响预设数据和组件渲染逻辑
- 不影响在线模式的 API 调用和数据处理
- 回放模式保护确保用户不会误操作
- 静态资源直接从 assets 加载，无需网络请求

---

**修复完成！** 🎉

