/**
 * 预设会话加载工具
 * 在应用启动时将预设会话加载到 SessionStore
 */

import { Image } from 'react-native';
import { PRESET_SESSIONS } from '../demo/presetSessions';
import { useSessionStore } from '../store/useSessionStore';
import { images } from '../assets/images';
import { SessionRecord } from '../types/session';

/**
 * 将本地图片资源转换为 base64 URI
 */
async function resolveImageToDataUri(source: any): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      // 获取图片的实际路径
      const resolvedSource = Image.resolveAssetSource(source);
      
      if (!resolvedSource) {
        reject(new Error('Failed to resolve image source'));
        return;
      }

      // 对于本地图片，直接使用 uri
      // 注意：在实际应用中，如果需要 base64，需要使用额外的库如 react-native-fs
      // 这里简化处理，直接使用 resolvedSource.uri
      resolve(resolvedSource.uri);
    } catch (error) {
      console.error('Error resolving image:', error);
      reject(error);
    }
  });
}

/**
 * 预设素材 URI 映射
 */
const PRESET_URI_MAP: Record<string, any> = {
  'camping-background': images.presets.campingBackground,
  'camping-tent': images.presets.campingTent,
  'hiker-backpack': images.presets.hikerBackpack,
  'camping-text': images.presets.campingText,
};

/**
 * 处理会话中的图片 URI，将预设标识转换为实际资源
 */
async function processSessionUris(session: SessionRecord): Promise<SessionRecord> {
  const processedSession = { ...session };
  
  try {
    // 处理缩略图
    if (processedSession.thumbnailUri && PRESET_URI_MAP[processedSession.thumbnailUri]) {
      processedSession.thumbnailUri = await resolveImageToDataUri(
        PRESET_URI_MAP[processedSession.thumbnailUri]
      );
    }

    // 处理每个步骤中的图片 URI
    for (const step of processedSession.steps) {
      if (step.stepType === 'loading') {
        // 处理素材数据
        for (const material of step.materialsData) {
          if (material.uri && PRESET_URI_MAP[material.uri]) {
            material.uri = await resolveImageToDataUri(
              PRESET_URI_MAP[material.uri]
            );
          }
        }
      } else if (step.stepType === 'preview') {
        // 处理图层 URI
        for (const layer of step.layers) {
          if (layer.uri && PRESET_URI_MAP[layer.uri]) {
            layer.uri = await resolveImageToDataUri(
              PRESET_URI_MAP[layer.uri]
            );
          }
        }
        
        // 处理背景 URI
        if (step.background.imageUri && PRESET_URI_MAP[step.background.imageUri]) {
          step.background.imageUri = await resolveImageToDataUri(
            PRESET_URI_MAP[step.background.imageUri]
          );
        }
        
        // 处理预览图 URI
        if (step.previewImageUri && PRESET_URI_MAP[step.previewImageUri]) {
          step.previewImageUri = await resolveImageToDataUri(
            PRESET_URI_MAP[step.previewImageUri]
          );
        }
      }
    }
  } catch (error) {
    console.error('Error processing session URIs:', error);
  }

  return processedSession;
}

/**
 * 初始化预设会话
 * 检查是否已有预设会话，如果没有则加载
 */
export async function initializePresetSessions(): Promise<void> {
  try {
    const sessionStore = useSessionStore.getState();
    
    // 初始化 SessionStore（如果尚未初始化）
    if (!sessionStore.isInitialized) {
      await sessionStore.initialize();
    }

    // 检查是否已有预设会话（检查新版本 ID）
    const existingSessions = sessionStore.sessions;
    const CURRENT_PRESET_IDS = PRESET_SESSIONS.map(s => s.sessionId);
    const hasAllCurrentPresets = CURRENT_PRESET_IDS.every(id =>
      existingSessions.some(s => s.sessionId === id)
    );

    if (hasAllCurrentPresets) {
      console.log('✅ Preset sessions already loaded (current version)');
      return;
    }
    
    // 清除旧版本的预设会话
    const oldPresetIds = ['preset_outdoor_camping_001']; // 旧版本 ID 列表
    for (const oldId of oldPresetIds) {
      const oldSession = existingSessions.find(s => s.sessionId === oldId);
      if (oldSession) {
        console.log(`🗑️ Removing old preset session: ${oldId}`);
        await sessionStore.deleteSession(oldId);
      }
    }

    console.log('📦 Loading preset sessions...');
    
    // 处理并保存每个预设会话
    for (const presetSession of PRESET_SESSIONS) {
      const processedSession = await processSessionUris(presetSession);
      await sessionStore.saveSession(processedSession);
      console.log(`✅ Loaded preset session: ${processedSession.title}`);
    }

    console.log(`🎉 Successfully loaded ${PRESET_SESSIONS.length} preset session(s)`);
  } catch (error) {
    console.error('❌ Failed to initialize preset sessions:', error);
  }
}

/**
 * 清除所有预设会话
 * 用于开发和测试
 */
export async function clearPresetSessions(): Promise<void> {
  try {
    const sessionStore = useSessionStore.getState();
    
    for (const presetSession of PRESET_SESSIONS) {
      await sessionStore.deleteSession(presetSession.sessionId);
    }
    
    console.log('🗑️ Cleared all preset sessions');
  } catch (error) {
    console.error('❌ Failed to clear preset sessions:', error);
  }
}

/**
 * 重新加载预设会话
 * 先清除后加载
 */
export async function reloadPresetSessions(): Promise<void> {
  await clearPresetSessions();
  await initializePresetSessions();
}

