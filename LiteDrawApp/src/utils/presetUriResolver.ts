/**
 * 预设 URI 解析工具
 * 将预设数据中的短标识符映射到实际的图片资源
 */

import { images } from '../assets/images';
import { Image } from 'react-native';

// 预设 URI 映射表
const PRESET_URI_MAP: Record<string, any> = {
  'camping-background': images.presets.campingBackground,
  'camping-tent': images.presets.campingTent,
  'hiker-backpack': images.presets.hikerBackpack,
  'camping-text': images.presets.campingText,
};

/**
 * 解析预设 URI
 * @param uri - 可能是短标识符或完整 URI
 * @returns 解析后的完整 URI
 */
export const resolvePresetUri = (uri: string | number): string => {
  // 如果是数字类型（require 的结果），直接解析
  if (typeof uri === 'number') {
    const resolved = Image.resolveAssetSource(uri);
    return resolved.uri;
  }
  
  // 如果是短标识符，映射到实际资源
  if (typeof uri === 'string' && PRESET_URI_MAP[uri]) {
    const resolved = Image.resolveAssetSource(PRESET_URI_MAP[uri]);
    return resolved.uri;
  }
  
  // 如果已经是完整 URI，直接返回
  return uri;
};

/**
 * 检查是否是预设 URI
 * @param uri - URI 字符串
 * @returns 是否是预设 URI
 */
export const isPresetUri = (uri: string): boolean => {
  return uri in PRESET_URI_MAP;
};

/**
 * 批量解析 URI 列表
 * @param uris - URI 列表
 * @returns 解析后的 URI 列表
 */
export const resolvePresetUris = (uris: (string | number)[]): string[] => {
  return uris.map(resolvePresetUri);
};

