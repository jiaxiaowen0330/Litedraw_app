# 离线模式测试指南

## 实施完成清单

✅ **已创建的文件**:
1. `src/utils/presetUriResolver.ts` - URI 解析工具
2. `src/screens/OfflineEditScreen.tsx` - 离线编辑页面
3. `src/screens/OfflineLoadingScreen.tsx` - 离线加载页面
4. `src/screens/OfflinePreviewScreen.tsx` - 离线预览页面（改进版）

✅ **已修改的文件**:
1. `src/screens/ChatScreen.tsx` - 添加离线路由分支
2. `App.tsx` - 注册离线页面路由

## 测试流程

### 前置条件
确保以下图片文件已放置在 `src/assets/images/examples/` 目录：
- `camping-background.png` ✅（已确认存在）
- `camping-tent.png` ✅（已确认存在）
- `camping-text.png` ✅（已确认存在）
- `hiker-backpack.png` ✅（已确认存在）

### 测试步骤

#### 步骤 1: 启动应用并进入离线模式
1. 启动应用
   ```bash
   npm start
   ```
2. 在 ChatScreen 页面
3. 点击右上角切换到"离线模式"
4. ✅ **验证**: 页面显示"离线"标识

#### 步骤 2: 选择预设会话
1. 查看输入框上方是否显示"建议泡泡"
2. 点击"我是一个小红书户外运动博主..."建议泡泡
   - 或者点击侧边栏图标，选择"户外露营"会话
3. ✅ **验证**: 输入框自动填充提示词

#### 步骤 3: 开始离线回放
1. 点击"发送"按钮
2. ✅ **验证**: 显示表单页面，包含多个选项
3. 点击"生成编辑界面"按钮
4. ✅ **验证**: 直接导航到 `OfflineEditScreen`（不是 EditScreen）

#### 步骤 4: 验证 OfflineEditScreen
1. 检查页面布局：
   - ✅ 导航栏显示"离线编辑"标题
   - ✅ 导航栏显示"离线模式"紫色徽章
   - ✅ 页面样式与 EditScreen 一致
2. 检查内容区域：
   - ✅ "生成设置"卡片正常显示
   - ✅ 三个表单区域："画面构图"、"色彩调性"、"图层素材"
3. **重点检查图层素材区域**：
   - ✅ 显示 4 个图层卡片
   - ✅ 每个卡片显示正确的缩略图：
     - 山野营地背景
     - 黄色帐篷
     - 背包客背影
     - 文字装饰
   - ✅ 图层名称正确显示
   - ✅ 图片正确加载（不是占位符）
4. 尝试点击素材卡片
   - ✅ **验证**: 无响应或只是状态切换（不会触发上传/生成）

#### 步骤 5: 导航到 OfflineLoadingScreen
1. 点击底部"生成预览"按钮
2. ✅ **验证**: 进入 `OfflineLoadingScreen`
3. 检查加载动画：
   - ✅ 显示"加载预设数据中..."文本
   - ✅ 显示进度条（0% → 100%）
   - ✅ 动画流畅，无卡顿
4. ✅ **验证**: 约 1.5 秒后自动跳转到 `OfflinePreviewScreen`

#### 步骤 6: 验证 OfflinePreviewScreen
1. 检查导航栏：
   - ✅ 显示"离线预览"标题
   - ✅ 右侧显示"退出离线"按钮
2. 检查预览图区域：
   - ✅ 显示露营背景图（或合成图）
   - ✅ 图片正确加载
   - ✅ 容器样式与 PreviewScreen 一致
3. 检查图层列表区域：
   - ✅ 显示"图层预览"标题
   - ✅ 显示"共 4 个图层"文本
   - ✅ 水平滚动显示 4 个图层卡片：
     - 每个卡片显示缩略图
     - 显示图层名称
     - 显示图层类型徽章（background/subject/decoration）
   - ✅ 图片正确解析并显示
4. 检查操作按钮：
   - ✅ "返回编辑"按钮样式正确
   - ✅ "重新开始"按钮样式正确
   - ✅ 按钮布局与 PreviewScreen 一致

#### 步骤 7: 测试导航功能
1. 点击"返回编辑"按钮
   - ✅ **验证**: 返回到 `OfflineEditScreen`
2. 再次点击"生成预览"回到 `OfflinePreviewScreen`
3. 点击"重新开始"按钮
   - ✅ **验证**: 清除离线模式，返回 `ChatScreen`
   - ✅ **验证**: 离线模式标识消失
4. 点击导航栏的"退出离线"按钮
   - ✅ **验证**: 清除离线模式，返回 `ChatScreen`

## 样式一致性检查

### OfflineEditScreen vs EditScreen
- [ ] 导航栏高度相同
- [ ] 导航栏背景色相同
- [ ] 返回按钮样式相同
- [ ] 标题字体大小和颜色相同
- [ ] "生成设置"卡片样式相同
- [ ] 表单组件间距相同
- [ ] 素材卡片大小和圆角相同
- [ ] 底部按钮样式相同（渐变、阴影）

### OfflineLoadingScreen vs LoadingScreen
- [ ] 背景渐变相同
- [ ] 加载图标位置相同
- [ ] 文本字体和颜色相似
- [ ] 进度条样式相同（高度、圆角、颜色）
- [ ] 装饰圆圈位置和样式相似

### OfflinePreviewScreen vs PreviewScreen
- [ ] 导航栏样式相同
- [ ] 预览图容器尺寸相同
- [ ] 按钮组样式相同（次要/主要按钮）
- [ ] 图层卡片样式相同
- [ ] 底部区域圆角和阴影相同

## 关键功能验证

### URI 解析功能
测试 `presetUriResolver.ts`:
```javascript
// 在 React Native Debugger 中测试
import { resolvePresetUri } from './src/utils/presetUriResolver';

// 测试短标识符
const uri1 = resolvePresetUri('camping-background');
console.log('Resolved URI 1:', uri1); // 应该返回完整 URI

// 测试 require 资源（数字）
const uri2 = resolvePresetUri(require('./src/assets/images/examples/camping-tent.png'));
console.log('Resolved URI 2:', uri2); // 应该返回完整 URI

// 测试已解析的 URI
const uri3 = resolvePresetUri('file:///path/to/image.png');
console.log('Resolved URI 3:', uri3); // 应该直接返回原值
```

### 图片加载验证
在 OfflineEditScreen 和 OfflinePreviewScreen 中：
```javascript
// 检查控制台日志
// 应该看到类似：
// "🎬 [OFFLINE] Resolved URI: file:///..."
// 不应该看到错误：
// "❌ Failed to load image"
```

## 常见问题排查

### 问题 1: OfflineEditScreen 素材图片不显示
**可能原因**:
- URI 解析失败
- 预设数据中的 `defaultUri` 格式不正确

**排查**:
1. 检查控制台是否有错误日志
2. 在 OfflineEditScreen 的 `initializeState` 函数中添加日志：
   ```typescript
   console.log('Slot URI:', uri, 'Resolved:', resolvedUri);
   ```
3. 验证 `images.presets.*` 资源是否正确导出

**解决**:
- 确保 `src/assets/images/index.ts` 中 `presets` 对象正确导出
- 确保图片文件实际存在于 `src/assets/images/examples/` 目录

### 问题 2: 离线模式无法进入 OfflineEditScreen
**可能原因**:
- PlaybackService 没有活跃的会话
- ChatScreen 路由逻辑错误

**排查**:
1. 检查控制台日志："🎬 [OFFLINE] Navigating to OfflineEditScreen"
2. 验证 PlaybackService.hasActiveSession() 返回 true

**解决**:
- 确保在点击建议泡泡或选择历史记录时正确加载了会话
- 检查 `handleSelectSession` 函数是否被调用

### 问题 3: OfflineLoadingScreen 卡住不跳转
**可能原因**:
- PlaybackService.getPreviewData() 返回 null
- 导航逻辑错误

**排查**:
1. 检查控制台日志
2. 在 OfflineLoadingScreen 的 `handleNavigateToPreview` 中添加日志

**解决**:
- 确保预设数据中包含 `previewStep`
- 检查 PlaybackService 是否正确初始化

### 问题 4: OfflinePreviewScreen 显示空白
**可能原因**:
- previewImageUri 为 null
- layers 数据为空

**排查**:
1. 检查 `loadPreviewImage` 函数的日志
2. 验证 `resolvePresetUri` 返回有效 URI

**解决**:
- 确保预设数据中的 background 或 layers 至少有一个有效
- 添加默认图片作为备用

## 性能检查

- [ ] OfflineLoadingScreen 动画流畅（60fps）
- [ ] 图片加载没有明显延迟（< 500ms）
- [ ] 页面切换动画自然
- [ ] 滚动性能良好（图层列表）

## 最终验证

完成所有测试后，确认：
- [ ] 离线流程完全独立，不调用任何在线 API
- [ ] 所有页面样式与在线版本一致
- [ ] 图片正确加载和显示
- [ ] 导航流程顺畅
- [ ] 用户可以正常退出离线模式
- [ ] 离线模式和在线模式不会相互干扰

## 报告问题

如果发现任何问题，请记录：
1. 问题发生的步骤
2. 控制台错误日志
3. 截图（如适用）
4. 设备和操作系统信息

---

**测试日期**: _______________  
**测试人员**: _______________  
**测试结果**: ⬜ 通过 / ⬜ 失败  
**备注**: _________________________________

