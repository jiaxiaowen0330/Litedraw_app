# ⚡ 立即使用 SiliconFlow - 5 分钟快速开始

## 🎯 三步启动

### 步骤 1：获取 API Key（2 分钟）

1. **访问官网**  
   打开浏览器，访问 https://siliconflow.cn/

2. **注册账户**  
   - 点击"免费试用"或"注册"
   - 使用手机号注册（更快）或邮箱注册

3. **获取 API Key**  
   - 登录后进入"控制台"
   - 找到"API 密钥"
   - 点击"创建密钥"
   - **复制** API Key（格式：`sk-...`）

💡 **新用户通常有免费额度可以直接使用！**

---

### 步骤 2：配置并启动（2 分钟）

打开终端，运行以下命令：

```bash
# 1. 设置 API Key（用你刚才复制的替换）
export SILICONFLOW_API_KEY='sk-你刚才复制的APIKey'

# 2. 启动服务器
./aigc_server/start-siliconflow.sh
```

**看到这样的输出就是成功了：**
```
==================================================
🚀 SiliconFlow AIGC 服务器启动
==================================================
 * Running on http://0.0.0.0:5001
```

---

### 步骤 3：测试（1 分钟）

**在另一个终端窗口**运行测试：

```bash
./aigc_server/test-server.sh
```

**看到 4 个 ✔ 就是全部成功了：**
```
✔ generate-text 通过
✔ generate-json 通过
✔ generate-layout 通过
✔ generate-image 通过
```

---

## 🎉 完成！

现在你可以：

1. **在 App 中使用**  
   - 打开你的 LiteDraw App
   - 进入 EditScreen
   - 点击"生成预览"
   - ✅ 应该能成功生成图片了！

2. **查看详细配置**  
   - 阅读 `SiliconFlow配置指南.md` 了解更多

---

## 🔧 如果遇到问题

### 问题：启动时提示"环境变量未设置"

```bash
# 检查是否已设置
echo $SILICONFLOW_API_KEY

# 如果为空，重新设置
export SILICONFLOW_API_KEY='sk-your-key'
```

### 问题：测试失败（401 错误）

**原因：** API Key 无效

**解决：**
1. 回到 SiliconFlow 控制台
2. 确认 API Key 是否正确复制
3. 检查账户是否有余额
4. 重新设置并启动

### 问题：图片生成失败

**可能原因：**
- 账户余额不足
- 网络连接问题

**解决：**
```bash
# 1. 登录 https://siliconflow.cn/ 检查余额
# 2. 检查网络连接
curl https://api.siliconflow.cn/

# 3. 查看服务器日志，找到具体错误
```

---

## 💡 提示

### 保存配置（推荐）

为了不用每次都输入环境变量，创建一个配置文件：

```bash
# 创建配置文件
cat > ~/siliconflow_config.sh << 'EOF'
#!/bin/bash
export SILICONFLOW_API_KEY='sk-your-key-here'
export SILICONFLOW_IMAGE_MODEL='Kwai-Kolors/Kolors'
export SILICONFLOW_IMAGE_SIZE='1024x1024'
EOF

# 使用时加载配置
source ~/siliconflow_config.sh
./aigc_server/start-siliconflow.sh
```

### 自动启动脚本

创建一个一键启动脚本：

```bash
cat > ~/start_litedraw_server.sh << 'EOF'
#!/bin/bash
cd /Users/jerrywang/Code/LiteDraw-App/LiteDrawApp
export SILICONFLOW_API_KEY='sk-your-key-here'
./aigc_server/start-siliconflow.sh
EOF

chmod +x ~/start_litedraw_server.sh

# 以后只需运行
~/start_litedraw_server.sh
```

---

## 🆚 为什么选择 SiliconFlow？

相比 OpenRouter/OpenAI：

✅ **国内访问快** - 不需要翻墙  
✅ **价格便宜** - 费用是国外的 1/5  
✅ **中文支持好** - 使用中文提示词效果更好  
✅ **稳定可靠** - 专业的国内 AI 服务商  
✅ **配置简单** - 5 分钟就能用  

---

## 📞 需要帮助？

- 📖 查看 `SiliconFlow配置指南.md` 了解详细配置
- 📖 查看 `故障排查.md` 解决常见问题
- 🌐 访问 https://docs.siliconflow.cn/ 查看官方文档

---

**准备好了吗？现在就开始吧！** 🚀

```bash
export SILICONFLOW_API_KEY='sk-your-key'
./aigc_server/start-siliconflow.sh
```

