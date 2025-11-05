#!/bin/bash

# 快速修复预设会话问题的脚本

echo "🔧 LiteDraw 预设会话修复脚本"
echo "================================"
echo ""

# 检查是否在正确的目录
if [ ! -f "package.json" ]; then
    echo "❌ 错误: 请在项目根目录运行此脚本"
    exit 1
fi

echo "📋 修复步骤:"
echo ""

# Step 1: 清除缓存
echo "1️⃣ 清除缓存..."
rm -rf /tmp/metro-* 2>/dev/null
rm -rf /tmp/haste-map-* 2>/dev/null
echo "   ✅ Metro 缓存已清除"

# Step 2: 重建 node_modules (可选)
read -p "2️⃣ 是否重建 node_modules? (会花费一些时间) [y/N]: " rebuild
if [[ $rebuild =~ ^[Yy]$ ]]; then
    echo "   正在重建..."
    rm -rf node_modules
    npm install
    echo "   ✅ node_modules 已重建"
else
    echo "   ⏭️  跳过重建"
fi

# Step 3: 验证预设文件
echo ""
echo "3️⃣ 验证预设数据文件..."
if [ ! -f "src/demo/presetSessions.ts" ]; then
    echo "   ❌ 预设文件不存在"
    exit 1
fi

# 检查 sections 是否有 id
if grep -q "id: 'composition-section'" src/demo/presetSessions.ts; then
    echo "   ✅ sections 包含正确的 id"
else
    echo "   ⚠️  警告: sections 可能缺少 id"
fi

# Step 4: 验证图片文件
echo ""
echo "4️⃣ 验证预设图片..."
missing_images=0

images=("camping-background.png" "camping-tent.png" "camping-text.png" "hiker-backpack.png")
for img in "${images[@]}"; do
    if [ -f "src/assets/images/examples/$img" ]; then
        echo "   ✅ $img"
    else
        echo "   ❌ $img 缺失"
        missing_images=$((missing_images + 1))
    fi
done

if [ $missing_images -gt 0 ]; then
    echo ""
    echo "   ⚠️  有 $missing_images 个图片文件缺失"
    echo "   请参考 PRESET_IMAGES_SETUP.md 放置图片"
fi

# Step 5: 启动应用
echo ""
echo "5️⃣ 准备启动应用..."
echo "   请按照以下步骤操作:"
echo ""
echo "   A. 清除应用数据:"
echo "      - Android: 设置 -> 应用 -> LiteDraw -> 清除数据"
echo "      - iOS: 删除应用重新安装"
echo ""
echo "   B. 启动应用:"
echo "      npm start -- --reset-cache"
echo ""
echo "   C. 在 React Native Debugger 中验证:"
echo "      await global.debugPresets.validate()"
echo ""

read -p "是否现在启动应用? [y/N]: " start_app
if [[ $start_app =~ ^[Yy]$ ]]; then
    echo ""
    echo "🚀 启动应用..."
    npm start -- --reset-cache
else
    echo ""
    echo "✅ 修复完成！请手动启动应用并清除应用数据"
fi

echo ""
echo "================================"
echo "📚 相关文档:"
echo "   - TROUBLESHOOTING_EDITSCREEN.md"
echo "   - BUGFIX_EDITSCREEN_RENDER.md"
echo "   - PRESET_IMAGES_SETUP.md"

