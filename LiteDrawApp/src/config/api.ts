/**
 * API 配置文件
 * 统一管理所有后端服务的地址配置
 */

/**
 * 服务器环境配置
 */
const SERVER_CONFIG = {
  LOCAL: 'http://10.162.249.143:5001',   // 本地服务器
  ONLINE: 'http://60.205.2.116:5001',    // 线上服务器
};

/**
 * 当前使用的服务器
 * 修改这里可以快速切换环境
 */
const CURRENT_SERVER: keyof typeof SERVER_CONFIG = 'ONLINE';  // 可选: 'LOCAL' | 'ONLINE'
// const CURRENT_SERVER: keyof typeof SERVER_CONFIG = 'LOCAL';  // 可选: 'LOCAL' | 'ONLINE'

/**
 * 后端服务器基础地址
 * 
 * 使用说明：
 * 1. 要切换到本地服务器，将 CURRENT_SERVER 改为 'LOCAL'
 * 2. 要切换到线上服务器，将 CURRENT_SERVER 改为 'ONLINE'
 * 
 * 开发环境配置说明：
 * - 本地开发: http://localhost:5001
 * - 局域网测试: http://[你的IP地址]:5001 (例如: http://10.162.249.143:5001)
 * - 生产环境: https://your-production-domain.com
 * 
 * 注意：
 * - iOS 模拟器使用 localhost 可以直接访问主机
 * - Android 模拟器需要使用 10.0.2.2 代替 localhost
 * - 真机测试需要使用局域网 IP 地址，确保手机和电脑在同一网络
 */
export const LIVE_SERVER_BASE_URL = SERVER_CONFIG[CURRENT_SERVER];

/**
 * API 端点配置
 */
export const API_ENDPOINTS = {
  // 文本生成相关
  GENERATE_JSON: `${LIVE_SERVER_BASE_URL}/generate-json`,
  GENERATE_TEXT: `${LIVE_SERVER_BASE_URL}/generate-text`,
  GENERATE_LAYOUT: `${LIVE_SERVER_BASE_URL}/generate-layout`,
  
  // 图片生成相关
  GENERATE_IMAGE: `${LIVE_SERVER_BASE_URL}/generate-image`,
  REMOVE_BACKGROUND: `${LIVE_SERVER_BASE_URL}/remove-background`,
  
  // 分层分析
  ANALYZE_LAYER_PLAN: `${LIVE_SERVER_BASE_URL}/analyze-layer-plan`,
  
  // 健康检查
  HEALTH: `${LIVE_SERVER_BASE_URL}/health`,
};

/**
 * API 超时配置（毫秒）
 */
export const API_TIMEOUTS = {
  DEFAULT: 30000,           // 默认 30 秒
  TEXT_GENERATION: 60000,   // 文本生成 60 秒
  IMAGE_GENERATION: 120000, // 图片生成 120 秒
  BACKGROUND_REMOVAL: 60000, // 背景移除 60 秒
  LAYOUT_GENERATION: 90000, // 布局生成 90 秒
};

/**
 * 开发环境检测
 */
export const isDevelopment = __DEV__;

/**
 * 日志配置
 */
export const ENABLE_API_LOGS = isDevelopment;

