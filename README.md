# 轻绘 AI (LiteDraw App)

**中文 | [English](#litedraw-ai-overview-in-english)**

> LiteDraw AI is an AI-powered mobile drawing assistant built with React Native. It combines conversational image generation, dynamic control panels, and offline demo assets to help creators quickly experiment with AI-generated visuals on Android and iOS.

[![React Native](https://img.shields.io/badge/React%20Native-0.80.1-blue.svg)](https://reactnative.dev/)
[![React](https://img.shields.io/badge/React-19.1.0-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0.4-blue.svg)](https://www.typescriptlang.org/)
[![NativeWind](https://img.shields.io/badge/NativeWind-4.1.23-green.svg)](https://nativewind.dev/)

一款基于 AI 的智能绘图应用，当前主要包含基于 React Native 的「轻绘 AI」移动端 App（`LiteDrawApp`），用于从对话生成图像、预览和管理创作素材。

---

## 📱 项目简介（中文）

轻绘 AI 是一个 AIGC（AI 生成内容）创作辅助系统，结合 LLM 对话式交互与可视化参数控制，将复杂的提示词工程转化为直观操作，降低 AI 绘图的使用门槛。

### 移动端核心特性（LiteDrawApp）

- 🗣️ 对话式创作：通过自然语言描述创作意图
- 🎛️ 动态控制面板：根据意图自动生成可视化参数控制 UI
- 🔄 快速迭代：通过参数微调快速优化生成结果
- 💾 离线模式：支持本地 Demo 素材与离线预览（详见 `OFFLINE_MODE_*.md`）
- 📱 跨平台支持：Android 手机和平板（iOS 理论支持）

## 🛠️ 技术栈概览（中文）

- React Native `0.80.1`
- React `19.1.0`
- TypeScript `5.0.4`
- NativeWind / Tailwind CSS
- Zustand - 轻量级状态管理
- React Navigation - 多 Tab / Stack 导航
- Axios - HTTP 客户端
- React Native Gifted Chat - 对话界面

> 代码位于 `LiteDrawApp/` 目录，主要源码在 `LiteDrawApp/src` 下：
> - `screens/`：页面
> - `components/`：通用组件
> - `store/`：状态管理
> - `services/`：网络 / AI 服务
> - `demo/`：离线 Demo 相关资源与脚本

## 🚀 本仓库结构（中文）

```
.
├── LiteDrawApp/               # React Native 移动端 App
│   ├── src/                   # 业务源码（screens/components/store/services 等）
│   ├── scripts/               # Demo/离线模式相关脚本
│   ├── android/               # Android 原生工程
│   ├── ios/                   # iOS 原生工程
│   └── package.json
├── PRD.md                     # 产品需求文档
├── 实现流程.md                   # 实现流程说明
├── 项目计划书分析与改进建议.md       # 项目规划分析与改进建议
└── README.md                  # 本文档
```

## 📦 环境要求（中文）

- Node.js `>= 18`
- 已配置 React Native 开发环境（Android SDK / Xcode 等）
- npm 或 yarn

## 🧭 LiteDrawApp 使用指南（中文）

### 1. 安装依赖

```bash
git clone <repository-url>
cd LiteDraw-App

cd LiteDrawApp
npm install
# 或
yarn install
```

### 2. 原生依赖（可选，用于 iOS）

```bash
cd ios
pod install
cd ..
```

### 3. 启动开发

```bash
# 启动 Metro
npm start
# 或 yarn start

# 启动 Android
npm run android
# 或 yarn android

# 启动 iOS（如已配置 Xcode 环境）
npm run ios
# 或 yarn ios
```

### 4. 常用脚本

- `npm start` / `yarn start`：启动 Metro Bundler
- `npm run android` / `yarn android`：运行 Android
- `npm run ios` / `yarn ios`：运行 iOS
- `npm run lint`：ESLint 代码检查
- `npm test`：Jest 测试
- `npm run setup-demo`：创建占位资源并更新 Demo 配置（离线模式相关）

离线模式、预置素材、测试流程等详见：

- `LiteDrawApp/OFFLINE_MODE_USER_GUIDE.md`
- `LiteDrawApp/OFFLINE_MODE_TEST_GUIDE.md`
- `LiteDrawApp/OFFLINE_MODE_IMPLEMENTATION_SUMMARY.md`
- `LiteDrawApp/PRESET_FIX_*` / `LiteDrawApp/QUICK_FIX_*` 等文档

## 📄 许可证与使用规则（中文）

- `LiteDrawApp`  
  - 协议：**非商业源代码许可（Custom Non‑Commercial Source License）**  
  - 你可以：在遵守许可条款前提下，用于学习、研究、个人或团队的非商业项目，并在此基础上进行二次开发和修改。  
  - 你需要：在公开衍生作品时，保留本项目的版权声明，并标注基于 LiteDrawApp 开发。  
  - 你不能：在未经授权的情况下，将 LiteDrawApp 或其衍生作品用于任何形式的商业用途（包括但不限于收费应用、SaaS 服务、广告变现、作为商用产品的一部分等）。  
  - 商业授权：如需商业化使用（包括在公司项目中集成、对外提供服务、上架应用市场等），请事先与作者取得书面授权。  
  - 专利声明：作者保留与本项目相关的所有专利权利。本许可不视为对任何现有或未来专利的默示授权；如需在商业场景中使用，授权时将一并约定专利相关条款。

## 👥 作者与贡献（中文）

- **Shu** —— 主要开发者、架构规划  
  - GitHub：<https://github.com/shuming9886>  
  - Email：`820039646@qq.com`

- **Jerrian Wang** —— 产品设计、核心功能实现  
  - GitHub：<https://github.com/JerrrrryW>  
  - Email：`jerrywrh@qq.com`  
  - LinkedIn：<https://www.linkedin.com/in/jerrian-wang-7b0275317/>

- **XW Jia** —— UX 设计与用户研究  
  - Email：`1109712130@qq.com`

如有合作或问题，欢迎通过上述 GitHub 或邮箱联系。

---

## LiteDraw AI Overview (in English)

[Back to Chinese](#轻绘-ai-litedraw-app)

LiteDraw AI is an AI-powered image generation assistant. The project currently focuses on the React Native mobile app (`LiteDrawApp`), which turns natural language prompts into images and helps users preview and organize creative assets.

### Core Features (Mobile)

- Conversational creation with natural language prompts  
- Dynamically generated control panels based on user intent  
- Fast iteration via parameter tweaking  
- Offline demo mode with local assets (see `OFFLINE_MODE_*.md`)  
- Android phone & tablet support (iOS support in theory)

## Tech Stack (English)

- React Native `0.80.1`  
- React `19.1.0`  
- TypeScript `5.0.4`  
- NativeWind / Tailwind CSS  
- Zustand for state management  
- React Navigation (Tab / Stack)  
- Axios HTTP client  
- React Native Gifted Chat for chat UI

> Source code lives in the `LiteDrawApp/` directory, mainly under `LiteDrawApp/src`:
> - `screens/`: screens  
> - `components/`: shared UI components  
> - `store/`: state management  
> - `services/`: network / AI services  
> - `demo/`: offline demo assets & scripts  

## Repository Structure (English)

```
.
├── LiteDrawApp/               # React Native mobile app
│   ├── src/                   # business logic & UI
│   ├── scripts/               # demo / offline scripts
│   ├── android/               # Android project
│   ├── ios/                   # iOS project
│   └── package.json
├── PRD.md                     # product requirements
├── 实现流程.md                   # implementation notes (Chinese)
├── 项目计划书分析与改进建议.md       # project planning analysis & suggestions (Chinese)
└── README.md                  # this document
```

## Getting Started (English)

```bash
git clone <repository-url>
cd LiteDraw-App

cd LiteDrawApp
npm install
# or
yarn install
```

For iOS native dependencies:

```bash
cd ios
pod install
cd ..
```

Run the app in development:

```bash
# Start Metro
npm start
# or yarn start

# Android
npm run android
# or yarn android

# iOS (if Xcode toolchain is ready)
npm run ios
# or yarn ios
```

Common scripts:

- `npm start` / `yarn start`: start Metro bundler  
- `npm run android` / `yarn android`: run Android  
- `npm run ios` / `yarn ios`: run iOS  
- `npm run lint`: ESLint checks  
- `npm test`: run Jest tests  
- `npm run setup-demo`: prepare demo placeholders and configs (offline mode)  

For details about offline mode and presets, see:

- `LiteDrawApp/OFFLINE_MODE_USER_GUIDE.md`  
- `LiteDrawApp/OFFLINE_MODE_TEST_GUIDE.md`  
- `LiteDrawApp/OFFLINE_MODE_IMPLEMENTATION_SUMMARY.md`  
- `LiteDrawApp/PRESET_FIX_*` / `LiteDrawApp/QUICK_FIX_*`  

## License & Usage (English)

- `LiteDrawApp`  
  - License: **Custom Non‑Commercial Source License**  
  - You MAY: use the source code for learning, research, and non‑commercial projects (personal or team), and create derivative works.  
  - You MUST: keep the original copyright notice and clearly state that your work is based on LiteDrawApp when you publish derivatives.  
  - You MAY NOT: use LiteDrawApp or its derivatives for any commercial purpose (including but not limited to paid apps, SaaS services, ad‑supported products, or integration into commercial offerings) without prior written permission from the authors.  
  - Commercial use: for any commercial usage (integration into company projects, public services, app store releases, etc.), please obtain an explicit written license from the authors in advance.  
  - Patents: the authors reserve all patent rights related to this project. This license does not grant any patent rights by implication; patent-related terms, if needed, will be covered in separate commercial agreements.

## Authors & Contributors (English)

- **Shu** — core developer & architecture  
  - GitHub: <https://github.com/shuming9886>  
  - Email: `820039646@qq.com`

- **Jerrian Wang** — product design & core features  
  - GitHub: <https://github.com/JerrrrryW>  
  - Email: `jerrywrh@qq.com`  
  - LinkedIn: <https://www.linkedin.com/in/jerrian-wang-7b0275317/>  

- **XW Jia** — UX design & user research  
  - Email: `1109712130@qq.com`

For collaboration or commercial licensing inquiries, please reach out via GitHub or email.
