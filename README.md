# 轻绘AI (LiteDraw AI)

[![React Native](https://img.shields.io/badge/React%20Native-0.80.1-blue.svg)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0.4-blue.svg)](https://www.typescriptlang.org/)
[![NativeWind](https://img.shields.io/badge/NativeWind-4.1.23-green.svg)](https://nativewind.dev/)

一款基于AI的智能绘图应用，通过自然语言对话和可视化参数调整，让任何人都能轻松创作出精美的AI图像作品。

## 📱 项目简介

轻绘AI是一个AIGC（AI生成内容）创作辅助系统，旨在通过引入大型语言模型（LLM）赋能的人机交互新范式，将复杂的提示词工程转变为直观的图形化操作。该项目极大降低了AIGC的创作门槛，为广大用户提供一个简单、高效、富有创造力的图像生成工具。

### 核心特性

- 🗣️ **对话式创作**: 用自然语言描述您的创作想法
- 🎨 **动态UI生成**: 根据意图自动生成专属可视化控制面板
- 🔄 **快速迭代**: 通过参数微调快速优化生成结果
- 📱 **跨平台支持**: 适配Android手机和平板设备

### 核心流程

1. **对话启动** - 用自然语言描述创作想法
2. **意图澄清** - 系统通过选项卡片引导明确需求
3. **动态控制界面** - 自动生成可视化参数控制面板
4. **图像生成与预览** - AI生成图像并实时预览
5. **快速迭代优化** - 通过参数微调持续改进

## 🛠️ 技术栈

### 前端技术
- **React Native** - 跨平台移动应用框架
- **TypeScript** - 类型安全的JavaScript超集
- **NativeWind** - Tailwind CSS for React Native
- **Zustand** - 轻量级状态管理
- **React Navigation** - 导航管理
- **Axios** - HTTP客户端
- **React Native Gifted Chat** - 聊天界面组件

### 后端技术
- **Python** + **FastAPI** - 高性能API服务
- **OpenRouter** - LLM服务调用
- **Replicate** - 图像生成API

## 🚀 快速开始

### 环境要求

- Node.js >= 18
- React Native development environment
- Android SDK (for Android development)
- Xcode (for iOS development, optional)

### 安装步骤

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd LiteDraw-app
   ```

2. **安装依赖**
   ```bash
   cd LiteDrawApp
   npm install
   # 或者使用 yarn
   yarn install
   ```

3. **iOS依赖安装** (如果需要iOS开发)
   ```bash
   cd ios
   pod install
   cd ..
   ```

4. **启动Metro服务**
   ```bash
   npm start
   # 或者
   yarn start
   ```

5. **运行应用**
   
   **Android:**
   ```bash
   npm run android
   # 或者
   yarn android
   ```
   
   **iOS:**
   ```bash
   npm run ios
   # 或者
   yarn ios
   ```

## 📂 项目结构

```
LiteDrawApp/
├── src/
│   ├── assets/          # 资源文件
│   │   └── images/      # 图片资源
│   ├── components/      # 可复用组件
│   ├── screens/         # 页面组件
│   └── ...
├── android/             # Android原生代码
├── ios/                 # iOS原生代码
├── package.json         # 项目配置
└── README.md           # 项目说明
```

## 🔧 开发指南

### 可用脚本

- `npm start` - 启动Metro bundler
- `npm run android` - 运行Android版本
- `npm run ios` - 运行iOS版本
- `npm run lint` - 代码风格检查
- `npm test` - 运行测试

### 代码规范

项目使用ESLint进行代码规范检查，请在提交代码前运行：

```bash
npm run lint
```

## 📄 许可证

本项目采用私有许可证。

## 👥 作者

**Yunfeng Shu** - 项目创建者和主要开发者

- GitHub: [@shuming9886](https://github.com/shuming9886)
- Email: yunfeng.shu@foxmail.com

---

*让AI绘图变得简单而有趣！* 🎨✨