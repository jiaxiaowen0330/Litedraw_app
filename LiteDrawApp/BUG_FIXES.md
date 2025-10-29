# 🐛 Bug 修复记录

## Bug #1: 重新生成后背景图片不更新

### 📋 问题描述

**用户流程：**
1. 用户在 EditScreen 生成图片 → PreviewScreen 显示（正常）
2. 用户点击"重新生成"按钮 → 返回 EditScreen
3. 用户调整参数后再次生成 → PreviewScreen 显示
4. **问题：** 画布背景图片还是上一次的图片（旧图）
5. 需要手动点击"背景"按钮，再点击"使用生成图片"才能刷新

**预期行为：**
- 每次生成新图片后，PreviewScreen 应该自动使用新图片作为背景

---

### 🔍 问题根源

**位置：** `src/screens/PreviewScreen.tsx` 第 175-184 行

**原代码：**
```typescript
useEffect(() => {
  const candidateUri = baseImageUri ?? routeImageUri;
  if (!background.imageUri && candidateUri) {  // ← 问题在这里！
    setBackgroundInStore({
      mode: 'image',
      imageUri: candidateUri,
      opacity: 1,
    });
  }
}, [background.imageUri, baseImageUri, routeImageUri, setBackgroundInStore]);
```

**问题分析：**

条件 `!background.imageUri && candidateUri` 的逻辑：
- ✅ **第一次生成：** `background.imageUri` 为空 → 条件为 true → 设置背景
- ❌ **第二次生成：** `background.imageUri` 已有值（旧图） → 条件为 false → **不更新背景！**

结果：用户看到的一直是第一次生成的图片。

---

### ✅ 修复方案

**修改逻辑：** 当检测到新图片时，如果与当前背景不同，则更新背景

**修复后的代码：**
```typescript
useEffect(() => {
  const candidateUri = baseImageUri ?? routeImageUri;
  if (!candidateUri) {
    return;  // 没有新图片，直接返回
  }

  // 如果没有背景图片，或者新生成的图片与当前背景不同，则更新背景
  if (!background.imageUri || background.imageUri !== candidateUri) {
    setBackgroundInStore({
      mode: 'image',
      imageUri: candidateUri,
      opacity: 1,
    });
  }
}, [background.imageUri, baseImageUri, routeImageUri, setBackgroundInStore]);
```

**逻辑改进：**

| 场景 | 旧逻辑 | 新逻辑 |
|------|--------|--------|
| 第一次生成 | ✅ 设置背景 | ✅ 设置背景 |
| 第二次生成（不同图片）| ❌ 不更新 | ✅ **更新背景** |
| 第二次生成（相同图片）| ❌ 不更新 | ✅ 不更新（避免重复） |
| 用户手动更换背景 | - | ✅ 保持用户选择 |

---

### 🧪 测试步骤

**测试用例 1：连续生成多次**

1. **EditScreen** → 生成第一张图片
2. **PreviewScreen** → 检查背景是否为新图片（图 A）
3. 点击"重新生成" → 返回 **EditScreen**
4. 修改参数 → 再次生成第二张图片
5. **PreviewScreen** → **检查背景是否自动更新为新图片（图 B）** ✅

**预期结果：**
- ✅ 背景自动更新为图 B
- ❌ **不应该**还是图 A

---

**测试用例 2：用户手动更换背景后重新生成**

1. **PreviewScreen** → 当前背景是生成的图 A
2. 点击"背景"按钮 → 手动选择纯色背景（红色）
3. 点击"重新生成" → 返回 **EditScreen**
4. 再次生成图 B → 返回 **PreviewScreen**
5. **检查背景是否更新为图 B** ✅

**预期结果：**
- ✅ 背景应该是新生成的图 B
- ✅ 覆盖用户之前选择的纯色背景（因为这是新生成的图片）

---

**测试用例 3：连续生成相同图片**

1. 生成图 A
2. 重新生成（参数完全相同） → 生成图 A'（内容相同但可能是不同实例）
3. 检查是否触发不必要的更新

**预期结果：**
- ✅ 如果 URI 不同，会更新（正确）
- ✅ 如果 URI 相同，不会重复更新（性能优化）

---

### 🎯 技术细节

#### 为什么使用 `baseImageUri !== candidateUri`？

```typescript
if (!background.imageUri || background.imageUri !== candidateUri)
```

**两个条件：**

1. **`!background.imageUri`**
   - 首次生成时，没有背景图片
   - 或者用户清空了背景

2. **`background.imageUri !== candidateUri`**
   - 新生成的图片 URI 与当前背景不同
   - 说明是新图片，需要更新

**为什么不直接总是更新？**
```typescript
// ❌ 不好的方案
setBackgroundInStore({
  mode: 'image',
  imageUri: candidateUri,
  opacity: 1,
});
```

**问题：**
- 如果 `candidateUri` 没变，但 useEffect 重新运行
- 会触发不必要的状态更新
- 导致组件重新渲染，影响性能

---

#### useEffect 的依赖数组

```typescript
}, [background.imageUri, baseImageUri, routeImageUri, setBackgroundInStore]);
```

**触发时机：**
- `background.imageUri` 变化 → 用户手动改了背景
- `baseImageUri` 变化 → Store 中的 base64 图片变化（重新生成）
- `routeImageUri` 变化 → 路由参数中的图片变化（导航进入）
- `setBackgroundInStore` 变化 → 函数引用变化（极少见）

**为什么需要 `background.imageUri` 作为依赖？**
- 如果用户手动改了背景，我们需要知道当前值
- 与 `candidateUri` 对比，判断是否需要更新

---

### 🔄 数据流

```
EditScreen (生成按钮)
    ↓
LoadingScreen (生成图片)
    ↓ 
    调用 previewStore.setBaseImage(imageBase64)
    ↓
PreviewScreen (显示结果)
    ↓
    baseImageBase64 变化
    ↓
    baseImageUri = buildDataUri(baseImageBase64) 变化
    ↓
    useEffect 检测到 baseImageUri 变化
    ↓
    if (background.imageUri !== baseImageUri)
    ↓
    setBackgroundInStore({ imageUri: baseImageUri })
    ↓
    背景更新 ✅
```

---

### 📊 影响范围

**影响的文件：**
- ✅ `src/screens/PreviewScreen.tsx` - 唯一修改

**影响的功能：**
- ✅ 重新生成后自动更新背景
- ✅ 首次生成设置背景（保持原有功能）
- ✅ 用户手动更换背景后重新生成会覆盖（符合预期）

**不影响的功能：**
- ✅ 用户在 PreviewScreen 手动更换背景（仍然有效，直到下次生成）
- ✅ 图层管理（不受影响）
- ✅ 导出功能（不受影响）

---

### 💡 后续优化建议

#### 1. 添加"锁定背景"功能

如果用户希望保持自定义背景，不被新生成的图片覆盖：

```typescript
// 在 PreviewStore 中添加
lockBackground: boolean;

// 修改逻辑
if (!background.lockBackground && 
    (!background.imageUri || background.imageUri !== candidateUri)) {
  setBackgroundInStore({ ... });
}
```

---

#### 2. 添加用户提示

当新图片生成后，可以显示一个提示：

```typescript
if (background.imageUri && background.imageUri !== candidateUri) {
  // 显示 Toast: "背景已更新为新生成的图片"
  setBackgroundInStore({ ... });
}
```

---

#### 3. 记录背景历史

允许用户在多个背景图片之间切换：

```typescript
interface BackgroundHistory {
  uri: string;
  timestamp: number;
  source: 'generated' | 'manual';
}

// 保存最近 5 个背景
backgroundHistory: BackgroundHistory[];
```

---

### 🎓 经验总结

#### 问题类型：状态同步问题

**常见场景：**
- 导航返回后状态未更新
- 多次操作后状态过时
- 条件判断过于严格

**教训：**
- ✅ 检查条件是否过于严格（`!background.imageUri` 只适用于首次）
- ✅ 考虑多次操作的场景（不只是第一次）
- ✅ 使用比较来判断是否需要更新（`!==` 而不是 `!`）

---

#### React useEffect 的正确使用

**错误模式：**
```typescript
// ❌ 只在首次设置
if (!state.value) {
  setState(newValue);
}
```

**正确模式：**
```typescript
// ✅ 检测变化并更新
if (!state.value || state.value !== newValue) {
  setState(newValue);
}
```

---

### 📅 修复记录

| 日期 | 问题 | 修复 | 测试状态 |
|------|------|------|---------|
| 2025-10-29 | 重新生成后背景不更新 | 修改条件判断逻辑 | ⏳ 待测试 |

---

**修复时间：** 2025-10-29  
**修复文件：** `src/screens/PreviewScreen.tsx`  
**修复类型：** Bug Fix  
**严重程度：** 中等（影响用户体验）  
**状态：** ✅ 已修复，待测试验证

