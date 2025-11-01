# 快速修复指南 - 缓存问题

## 问题原因

Metro bundler 的缓存中还保留着旧版本的模块引用，导致找不到更新后的 `presetSessions` 模块。

## 已执行的修复步骤

✅ 1. 停止了旧的 Metro bundler 进程
✅ 2. 启动了新的 Metro bundler（带 --reset-cache 参数）

## 你需要做的

### 步骤 1: 在 Metro bundler 终端中观察

Metro bundler 正在重新编译所有文件。你应该会看到类似这样的输出：

```
 BUNDLE  ./index.js 

 LOG  Running "LiteDrawApp" with {"rootTag":1}
```

等待编译完成（通常需要 30-60 秒）。

### 步骤 2: 在 Android 设备上重新加载应用

有两种方式：

**方式 A（推荐）**: 
1. 在设备上晃动手机（或在模拟器中按 Ctrl+M / Cmd+M）
2. 选择 "Reload"

**方式 B**:
1. 完全关闭应用
2. 重新打开应用

### 步骤 3: 验证修复

应用启动后，检查：

1. ✅ **控制台没有错误**
   - 应该看到：`✅ Loaded preset session: 我是一个小红书户外运动博主...`
   - 不应该看到：`Cannot find module` 错误

2. ✅ **进入离线模式**
   - 点击右上角切换到离线模式
   - 选择"户外露营"会话

3. ✅ **检查编辑页面**
   - 标题显示"编辑页面"（右上角有小"离线"徽章）
   - 色彩调性区域应该显示：
     - 🎨 调色板（4个色彩方案）
     - 🔆 光线调节滑块（亮度 + 对比度）
     - ✨ 氛围感选择器（3个选项）
   - 底部按钮显示"生成预览"文字

4. ✅ **检查预览页面**
   - 预览图显示在屏幕上半部分
   - 图层列表显示在下方
   - 布局合理，不拥挤

## 如果问题仍然存在

### 方法 1: 完全清除应用数据

**Android**:
```
设置 → 应用 → LiteDraw → 存储 → 清除数据
```

然后重新启动应用。

### 方法 2: 重新安装应用

```bash
# 卸载
adb uninstall com.litedrawapp

# 重新安装
cd android
./gradlew installDebug
```

### 方法 3: 手动清除所有缓存

```bash
# 停止 Metro
pkill -f "node.*react-native"

# 清除项目缓存
rm -rf node_modules/.cache
rm -rf android/app/build
rm -rf android/build

# 清除系统缓存
rm -rf ~/.gradle/caches/
watchman watch-del-all

# 重新启动
npm start -- --reset-cache
```

## 验证新功能

### 调色板（新增）

在色彩调性区域，应该看到 4 个色彩方案卡片：
- 🟠 暖色日落
- 🔵 清新山野
- 🟤 自然大地
- 🟢 活力探险

每个卡片显示 3 个颜色色块。

### 对比度滑块（新增）

光线调节区域应该有 2 个滑块：
- 亮度：-30 到 30
- 对比度：-20 到 20

### 氛围感选择器（新增）

应该有 3 个可多选的标签：
- 温暖光晕
- 薄雾效果
- 黄金时刻

## 调试信息

如果需要检查预设数据是否正确加载，在 React Native Debugger 中运行：

```javascript
// 检查预设会话
const { sessions } = require('./src/store/useSessionStore').useSessionStore.getState();
console.log('Sessions:', sessions.map(s => s.title));

// 检查预设数据结构
const { loadSession } = require('./src/store/useSessionStore').useSessionStore.getState();
const preset = await loadSession('preset_outdoor_camping_002');
console.log('Preset sections:', preset?.steps[1]?.layoutResponse?.layoutConfig?.sections);
```

## 常见问题

### Q: Metro bundler 卡在某个百分比不动

**A**: 等待 2-3 分钟。如果仍然卡住：
```bash
pkill -f "node.*react-native"
npm start -- --reset-cache
```

### Q: 应用启动后立即闪退

**A**: 查看 Metro bundler 的终端输出，可能有编译错误。

### Q: 看到 "红屏错误"

**A**: 截图错误信息，检查是否是其他模块的问题。

---

**创建时间**: 2024-11-01  
**状态**: Metro bundler 正在后台运行  
**下一步**: 等待编译完成后重新加载应用

