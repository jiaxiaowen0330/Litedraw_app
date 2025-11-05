/**
 * 素材集成工具
 * 
 * 将图层计划转换为 media-uploader 的配置
 */

import { LayerGenerationPlan, LayerGenerationTask } from './layerGeneration';
import { 
  DynamicLayoutConfig, 
  MediaUploaderConfig, 
  MediaUploaderSlot 
} from '../types/editLayout';
import { MaterialData } from '../types/material';

/**
 * 将图层计划转换为 media-uploader 的 slots 配置
 * 
 * @param layerPlan - 图层计划
 * @returns MediaUploaderSlot 数组
 */
export function convertLayerPlanToSlots(
  layerPlan: LayerGenerationPlan
): MediaUploaderSlot[] {
  
  if (!layerPlan || !layerPlan.layer_plan) {
    return [];
  }
  
  console.log(`\n🔄 转换图层计划为素材插槽`);
  console.log(`   图层数量: ${layerPlan.layer_plan.length}`);
  
  const slots: MediaUploaderSlot[] = layerPlan.layer_plan
    .filter(task => task.enabled)
    .map((task, index) => {
      const slot: MediaUploaderSlot = {
        id: task.layer_id,
        label: task.layer_name,
        description: task.composition_note || `${getLayerTypeText(task.layer_type)} - ${task.layer_name}`,
        defaultEnabled: true,
        defaultUri: null,
        // 🔥 保存图层计划信息到元数据
        metadata: {
          layerType: task.layer_type,
          prompt: task.prompt,
          order: task.order,
          placement: task.placement,
          generationParams: task.generation_params,
        }
      };
      
      console.log(`   - [${index + 1}] ${task.layer_name} (${task.layer_type})`);
      
      return slot;
    });
  
  console.log(`✅ 转换完成，生成 ${slots.length} 个插槽\n`);
  
  return slots;
}

/**
 * 获取图层类型的中文文本
 */
function getLayerTypeText(layerType: string): string {
  switch (layerType) {
    case 'background':
      return '背景层';
    case 'subject':
      return '主体层';
    case 'decoration':
      return '装饰层';
    default:
      return '图层';
  }
}

/**
 * 将图层计划注入到 layoutConfig 中
 * 
 * 查找 layoutConfig 中的 media-uploader 组件，
 * 将图层计划转换为 slots 并注入
 * 
 * @param layoutConfig - 原始布局配置
 * @param layerPlan - 图层计划
 * @param targetComponentId - 目标组件ID（默认查找第一个 media-uploader）
 * @returns 注入后的布局配置
 */
export function injectLayerPlanToLayout(
  layoutConfig: DynamicLayoutConfig,
  layerPlan: LayerGenerationPlan,
  targetComponentId?: string
): DynamicLayoutConfig {
  
  if (!layerPlan) {
    console.log('⚠️ 没有图层计划，跳过注入');
    return layoutConfig;
  }
  
  console.log(`\n💉 注入图层计划到 layoutConfig`);
  
  // 转换图层计划为 slots
  const slots = convertLayerPlanToSlots(layerPlan);
  
  if (slots.length === 0) {
    console.log('⚠️ 没有可用的插槽，跳过注入');
    return layoutConfig;
  }
  
  // 深拷贝配置
  const newConfig: DynamicLayoutConfig = JSON.parse(JSON.stringify(layoutConfig));
  
  let injected = false;
  
  // 遍历所有 section 和 component
  for (const section of newConfig.sections) {
    for (const component of section.components) {
      // 查找 media-uploader 组件
      if (component.type === 'media-uploader') {
        const mediaUploader = component as MediaUploaderConfig;
        
        // 如果指定了目标ID，只注入到匹配的组件
        if (targetComponentId && mediaUploader.id !== targetComponentId) {
          continue;
        }
        
        // 注入 slots
        mediaUploader.slots = slots;
        
        // 更新标题和描述
        mediaUploader.title = mediaUploader.title || '素材库';
        mediaUploader.description = `管理 ${slots.length} 个图层素材（上传或AI生成）`;
        
        console.log(`✅ 已注入到组件: ${mediaUploader.id}`);
        console.log(`   组件标题: ${mediaUploader.title}`);
        console.log(`   插槽数量: ${slots.length}`);
        
        injected = true;
        
        // 如果没有指定目标ID，只注入第一个
        if (!targetComponentId) {
          break;
        }
      }
    }
    
    if (injected && !targetComponentId) {
      break;
    }
  }
  
  if (!injected) {
    console.warn('⚠️ 未找到 media-uploader 组件，无法注入图层计划');
  }
  
  return newConfig;
}

/**
 * 从 media-uploader 状态中提取素材数据
 * 
 * @param uploaderState - media-uploader 的状态数组
 * @returns MaterialData 数组
 */
export function extractMaterialsFromUploader(
  uploaderState: any[]
): MaterialData[] {
  
  if (!Array.isArray(uploaderState)) {
    return [];
  }
  
  return uploaderState.map(slot => {
    const metadata = slot.metadata || {};
    
    return {
      id: slot.id,
      layerId: slot.id,
      layerType: metadata.layerType || 'subject',
      layerName: slot.label || slot.id,
      source: slot.custom ? 'uploaded' : (slot.uri ? 'generated' : 'placeholder'),
      uri: slot.uri || null,
      prompt: metadata.prompt,
      generationStatus: slot.uri ? 'completed' : 'pending',
      hasTransparentBg: metadata.hasTransparentBg || false,
      enabled: slot.enabled !== false,
      order: metadata.order || 0,
      metadata: {
        ...metadata,
      }
    } as MaterialData;
  });
}

/**
 * 创建素材详情数据
 * 
 * 从 slot 和 metadata 中提取完整的素材信息
 * 
 * @param slotId - 插槽ID
 * @param slotState - 插槽状态
 * @param slotMetadata - 插槽元数据（来自 layoutConfig）
 * @returns MaterialData
 */
export function createMaterialFromSlot(
  slotId: string,
  slotState: any,
  slotMetadata: any
): MaterialData {
  
  return {
    id: slotId,
    layerId: slotId,
    layerType: slotMetadata?.layerType || 'subject',
    layerName: slotState?.label || slotMetadata?.label || slotId,
    source: slotState?.custom ? 'uploaded' : (slotState?.uri ? 'generated' : 'placeholder'),
    uri: slotState?.uri || null,
    prompt: slotMetadata?.prompt,
    generationStatus: slotState?.uri ? 'completed' : 'pending',
    hasTransparentBg: slotMetadata?.hasTransparentBg || false,
    enabled: slotState?.enabled !== false,
    order: slotMetadata?.order || 0,
    metadata: {
      ...slotMetadata,
      ...slotState,
    }
  };
}

