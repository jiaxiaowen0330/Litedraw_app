/**
 * 调试预设会话的工具
 * 用于开发环境中检查和重新加载预设数据
 */

import { useSessionStore } from '../store/useSessionStore';
import { reloadPresetSessions } from './presetSessionLoader';

/**
 * 强制重新加载预设会话
 * 会先删除现有预设，然后重新加载
 */
export async function forceReloadPresets() {
  console.log('🔄 [DEBUG] Forcing preset reload...');
  
  try {
    // 删除旧的预设
    const sessionStore = useSessionStore.getState();
    const oldPreset = await sessionStore.loadSession('preset_outdoor_camping_001');
    
    if (oldPreset) {
      console.log('🗑️ [DEBUG] Deleting old preset...');
      await sessionStore.deleteSession('preset_outdoor_camping_001');
    }
    
    // 重新加载
    await reloadPresetSessions();
    
    // 验证新数据
    const newPreset = await sessionStore.loadSession('preset_outdoor_camping_001');
    
    if (newPreset) {
      console.log('✅ [DEBUG] Preset reloaded successfully');
      console.log('📊 [DEBUG] Preset data:', {
        sessionId: newPreset.sessionId,
        title: newPreset.title,
        stepsCount: newPreset.steps.length,
        isFavorite: newPreset.isFavorite,
      });
      
      // 检查 layoutConfig
      const editStep = newPreset.steps.find(s => s.stepType === 'edit');
      if (editStep && editStep.stepType === 'edit') {
        const sections = editStep.layoutResponse.layoutConfig?.sections || 
                        editStep.layoutResponse.layout_config?.sections;
        
        if (sections) {
          console.log('📋 [DEBUG] Sections:');
          sections.forEach((section: any, index: number) => {
            console.log(`  ${index + 1}. ${section.title} (id: ${section.id || 'MISSING ID ⚠️'})`);
          });
        }
      }
    } else {
      console.error('❌ [DEBUG] Failed to reload preset');
    }
  } catch (error) {
    console.error('❌ [DEBUG] Error reloading preset:', error);
  }
}

/**
 * 检查当前预设数据的完整性
 */
export async function validatePresetData() {
  console.log('🔍 [DEBUG] Validating preset data...');
  
  try {
    const sessionStore = useSessionStore.getState();
    const preset = await sessionStore.loadSession('preset_outdoor_camping_001');
    
    if (!preset) {
      console.warn('⚠️ [DEBUG] Preset not found');
      return false;
    }
    
    const issues: string[] = [];
    
    // 检查基本字段
    if (!preset.sessionId) issues.push('Missing sessionId');
    if (!preset.title) issues.push('Missing title');
    if (!preset.steps || preset.steps.length === 0) issues.push('No steps');
    
    // 检查 edit step 的 layoutConfig
    const editStep = preset.steps.find(s => s.stepType === 'edit');
    if (editStep && editStep.stepType === 'edit') {
      const layoutConfig = editStep.layoutResponse.layoutConfig || 
                          editStep.layoutResponse.layout_config;
      
      if (!layoutConfig) {
        issues.push('Missing layoutConfig');
      } else {
        const sections = layoutConfig.sections;
        if (!sections || sections.length === 0) {
          issues.push('No sections in layoutConfig');
        } else {
          sections.forEach((section: any, index: number) => {
            if (!section.id) {
              issues.push(`Section ${index} (${section.title}) missing id`);
            }
            if (!section.components || section.components.length === 0) {
              issues.push(`Section ${index} has no components`);
            }
          });
        }
      }
    }
    
    if (issues.length > 0) {
      console.error('❌ [DEBUG] Validation failed:');
      issues.forEach(issue => console.error(`  - ${issue}`));
      return false;
    } else {
      console.log('✅ [DEBUG] Preset data is valid');
      return true;
    }
  } catch (error) {
    console.error('❌ [DEBUG] Error validating preset:', error);
    return false;
  }
}

/**
 * 在开发环境中暴露到全局对象，便于在控制台调用
 */
if (__DEV__) {
  (global as any).debugPresets = {
    forceReload: forceReloadPresets,
    validate: validatePresetData,
  };
  
  console.log('🛠️ [DEBUG] Debug tools available:');
  console.log('  - global.debugPresets.forceReload()');
  console.log('  - global.debugPresets.validate()');
}

