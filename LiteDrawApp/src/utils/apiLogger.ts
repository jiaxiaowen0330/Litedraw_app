/**
 * API 调用日志工具
 * 用于在开发环境中记录所有后端接口的调用和响应
 */

/**
 * 记录 API 请求
 * @param endpoint - 接口端点名称（如 'generate-image'）
 * @param url - 完整的请求 URL
 * @param params - 请求参数（可选）
 */
export const logApiRequest = (endpoint: string, url: string, params?: any) => {
  console.log(`\n🌐 [API请求] ${endpoint}`);
  console.log(`   URL: ${url}`);
  if (params) {
    // 只打印参数的关键信息，避免打印过长的 base64 数据
    const sanitizedParams = sanitizeParams(params);
    console.log(`   参数:`, JSON.stringify(sanitizedParams, null, 2));
  }
  console.log(`   时间: ${new Date().toLocaleTimeString()}`);
};

/**
 * 记录 API 响应成功
 * @param endpoint - 接口端点名称
 * @param status - HTTP 状态码
 * @param data - 响应数据（可选）
 */
export const logApiResponse = (endpoint: string, status: number, data?: any) => {
  console.log(`\n✅ [API响应] ${endpoint}`);
  console.log(`   状态码: ${status}`);
  if (data) {
    const sanitizedData = sanitizeResponseData(data);
    console.log(`   响应:`, JSON.stringify(sanitizedData, null, 2));
  }
  console.log(`   时间: ${new Date().toLocaleTimeString()}`);
};

/**
 * 记录 API 响应失败
 * @param endpoint - 接口端点名称
 * @param error - 错误信息
 */
export const logApiError = (endpoint: string, error: any) => {
  console.log(`\n❌ [API错误] ${endpoint}`);
  if (error.response) {
    console.log(`   状态码: ${error.response.status}`);
    console.log(`   错误信息:`, error.response.data?.error || error.response.statusText);
  } else if (error.request) {
    console.log(`   错误: 请求已发送但未收到响应`);
  } else {
    console.log(`   错误: ${error.message}`);
  }
  console.log(`   时间: ${new Date().toLocaleTimeString()}`);
};

/**
 * 清理参数，避免打印过长的 base64 数据
 */
const sanitizeParams = (params: any): any => {
  if (!params || typeof params !== 'object') {
    return params;
  }

  const sanitized: any = {};
  for (const key in params) {
    const value = params[key];
    
    // 如果是 base64 字符串，只显示前50个字符
    if (typeof value === 'string' && (
      value.startsWith('data:image') || 
      value.length > 500
    )) {
      sanitized[key] = `${value.substring(0, 50)}... (长度: ${value.length})`;
    } else if (Array.isArray(value)) {
      sanitized[key] = `Array(${value.length})`;
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeParams(value);
    } else {
      sanitized[key] = value;
    }
  }
  
  return sanitized;
};

/**
 * 清理响应数据，避免打印过长的 base64 数据
 */
const sanitizeResponseData = (data: any): any => {
  if (!data || typeof data !== 'object') {
    return data;
  }

  const sanitized: any = {};
  for (const key in data) {
    const value = data[key];
    
    // 特殊处理 image_base64 字段
    if (key === 'image_base64' && typeof value === 'string') {
      sanitized[key] = `${value.substring(0, 50)}... (长度: ${value.length})`;
    } else if (typeof value === 'string' && value.startsWith('data:image')) {
      sanitized[key] = `${value.substring(0, 50)}... (长度: ${value.length})`;
    } else if (Array.isArray(value)) {
      sanitized[key] = `Array(${value.length})`;
    } else if (typeof value === 'object' && value !== null) {
      sanitized[key] = sanitizeResponseData(value);
    } else {
      sanitized[key] = value;
    }
  }
  
  return sanitized;
};


