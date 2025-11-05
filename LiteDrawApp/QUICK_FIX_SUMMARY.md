# 预设数据修复总结

## 🔧 已修复的关键问题

### 1. API 响应字段名不匹配

**问题**: 预设数据使用了错误的字段名
- ❌ 使用: `layoutConfig` (前端驼峰格式)
- ✅ 修正: `layout_config` (后端下划线格式)

**影响**: 导致 ChatScreen 无法正确读取布局配置

**修复文件**:
- `src/demo/presetSessions.ts` (Line 70)
- `src/utils/presetSessionLoader.ts` (Line 65, 添加兼容性支持)

### 2. Form 数据结构冗余

**问题**: 包含不必要的 `json_object` 字段
```javascript
// ❌ 之前
response: {
  text_response: "...",
  form: [...],
  json_object: {  // 冗余
    text_response: "...",
    form: [...]
  }
}

// ✅ 现在
response: {
  text_response: "...",
  form: [...]
}
```

**修复文件**:
- `src/demo/presetSessions.ts` (Lines 30-46)

## 📋 修改清单

### 修改的文件
1. ✅ `src/demo/presetSessions.ts`
   - 移除 `json_object` 冗余字段
   - `layoutConfig` → `layout_config`

2. ✅ `src/utils/presetSessionLoader.ts`
   - 添加 `layout_config` 和 `layoutConfig` 的兼容性支持
   - 确保能处理两种格式

### 新建的文件
1. 📄 `scripts/capture-api-responses.js` - API 响应捕获脚本
2. 📄 `scripts/README.md` - 脚本使用说明
3. 📄 `PRESET_DATA_VALIDATION.md` - 数据验证指南
4. 📄 `QUICK_FIX_SUMMARY.md` - 本文件

## 🧪 测试步骤

### 必须执行：清除缓存

由于修改了预设数据结构，**必须清除旧缓存**：

```javascript
// 在 React Native 调试控制台运行
global.clearPresetSession()
```

然后重启应用。

### 验证修复

1. **启动应用** → 查看控制台日志
   - ✅ 应该看到: `✅ Loaded preset session: 我是一个小红书户外运动博主...`
   - ❌ 如果看到错误，检查控制台详细信息

2. **进入离线模式** → 点击右上角切换按钮
   - ✅ 应该看到建议泡泡
   - ❌ 如果没有，运行 `global.clearPresetSession()` 重试

3. **选择预设会话** → 点击建议泡泡
   - ✅ 表单应该正常显示，选项已预选

4. **提交到编辑界面** → 检查所有组件
   - ✅ 画面构图卡片：显示"画布比例"和"构图风格"
   - ✅ 色彩调性卡片：显示"主色调"和"明度"滑块
   - ✅ 图层素材卡片：显示4张图片

5. **生成预览** → 点击"生成预览"
   - ✅ 1.5-2秒后进入预览界面
   - ✅ 显示完整的合成图片
   - ✅ 右上角有"回放模式"标识

## ⚡ 快速排查

### 问题: "layoutConfig is undefined"

```bash
# 检查字段名
grep -n "layoutConfig" src/demo/presetSessions.ts
# 应该在 layoutResponse 中使用 layout_config

# 检查兼容代码
grep -n "layout_config.*layoutConfig" src/screens/ChatScreen.tsx
# 应该在第433行看到兼容处理
```

### 问题: 组件不显示

```bash
# 检查组件类型
grep -n '"type":' src/demo/presetSessions.ts | grep single-choice
# 应该看到 single-choice 类型

# 检查 SingleChoice 组件是否注册
grep -n "SingleChoice" src/components/dynamic/DynamicRenderer.tsx
# 应该看到 import 和 case 'single-choice'
```

### 问题: 图片不显示

```bash
# 检查图片文件
ls -la src/assets/images/examples/camping-*.png
ls -la src/assets/images/examples/hiker-*.png

# 检查 defaultUri
grep -n "defaultUri" src/demo/presetSessions.ts
# 应该看到4个 defaultUri

# 清除缓存并重启
# 在调试控制台: global.clearPresetSession()
```

## 🎯 成功标准

全部通过 = 修复成功：

- [x] 应用启动无错误
- [x] 预设会话成功加载
- [x] 离线模式可切换
- [x] 建议泡泡显示
- [x] 表单页面正常
- [x] 编辑界面所有组件显示
- [x] 4张图片正确显示
- [x] 无 React 警告/错误
- [x] 生成预览成功
- [x] 预览界面正确显示

## 🔍 深入调试（可选）

如果上述测试仍然失败，可以：

### 选项 1: 使用 API 捕获脚本

```bash
# 1. 启动后端
cd aigc_server
python aigc-siliconflow-server.py

# 2. 运行捕获脚本
cd ..
node scripts/capture-api-responses.js

# 3. 对比数据
cat scripts/captured-responses/preset-template.json
```

### 选项 2: 手动检查数据

```javascript
// 在调试控制台
const { useSessionStore } = require('./src/store/useSessionStore');
const preset = useSessionStore.getState().sessions.find(
  s => s.sessionId === 'preset_outdoor_camping_001'
);

// 检查 layoutResponse
console.log('Layout config:', preset?.steps[1]?.layoutResponse?.layout_config);

// 检查 sections
console.log('Sections:', preset?.steps[1]?.layoutResponse?.layout_config?.sections);
```

## 📞 还有问题？

如果以上步骤都尝试了还有问题，提供以下信息：

1. **控制台错误日志** (完整的错误堆栈)
2. **预设会话加载日志** (启动时的日志)
3. **具体哪个步骤失败** (表单/编辑/预览)
4. **是否清除了缓存** (`global.clearPresetSession()`)
5. **图片文件是否存在** (`ls src/assets/images/examples/`)

---

**预计修复时间**: 2-5 分钟（清除缓存 + 重启）

**下一步**: 查看 `TEST_OFFLINE_MODE.md` 进行完整测试
