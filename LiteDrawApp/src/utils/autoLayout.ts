/**
 * 自动布局工具
 * 
 * 负责计算图层在画布上的位置布局
 * 
 * 📍 当前实现：默认布局（左上角叠放）
 * 🔮 未来扩展：智能自动布局、AI建议布局
 */

import { MaterialData, MaterialsCollectionData } from '../types/material';
import { LayerGenerationTask } from './layerGeneration';

/**
 * 图层布局配置
 */
export interface LayerLayoutConfig {
  canvasWidth: number;      // 画布宽度（像素）
  canvasHeight: number;     // 画布高度（像素）
  aspectRatio: string;      // 画幅比例（如 "3:4"）
}

/**
 * 图层布局结果
 */
export interface LayerLayoutResult {
  layerId: string;          // 图层ID
  position: {
    x: number;              // 绝对坐标 X（像素）
    y: number;              // 绝对坐标 Y（像素）
  };
  scale: number;            // 缩放比例
  zIndex: number;           // 渲染层级
}

/**
 * 布局策略类型
 */
export type LayoutStrategy = 
  | 'default'               // 默认布局（左上角叠放）✅ 已实现
  | 'auto'                  // 智能自动布局 🔮 待实现
  | 'ai-suggested'          // AI建议布局 🔮 待实现
  | 'manual';               // 手动布局 🔮 待实现

/**
 * 自动布局主接口
 * 
 * 根据素材数据和布局策略，计算每个图层在画布上的位置
 * 
 * @param materials - 素材数据数组
 * @param layerPlan - 图层计划（包含AI建议的位置）
 * @param config - 画布配置
 * @param strategy - 布局策略（默认为 'default'）
 * @returns 布局结果数组
 * 
 * @example
 * const layouts = autoLayoutLayers(materials, layerPlan, {
 *   canvasWidth: 375,
 *   canvasHeight: 500,
 *   aspectRatio: '3:4'
 * }, 'default');
 */
export function autoLayoutLayers(
  materials: MaterialsCollectionData[],
  layerPlan: LayerGenerationTask[],
  config: LayerLayoutConfig,
  strategy: LayoutStrategy = 'default'
): LayerLayoutResult[] {
  
  console.log(`\n📐 开始自动布局，策略: ${strategy}`);
  console.log(`画布尺寸: ${config.canvasWidth}x${config.canvasHeight}`);
  console.log(`素材数量: ${materials.length}`);
  
  switch (strategy) {
    case 'default':
      return defaultLayout(materials, config);
    
    case 'auto':
      // TODO: 实现智能自动布局算法
      // 考虑因素：
      // - 素材大小
      // - 图层类型
      // - 避免重叠
      // - 视觉平衡
      console.warn('⚠️ 智能自动布局暂未实现，使用默认布局');
      return defaultLayout(materials, config);
    
    case 'ai-suggested':
      // TODO: 使用AI返回的布局建议
      // 从 layerPlan 中提取 placement 信息
      console.warn('⚠️ AI建议布局暂未实现，使用默认布局');
      return aiSuggestedLayout(materials, layerPlan, config);
    
    case 'manual':
      // 手动布局：使用素材中保存的位置
      return manualLayout(materials, config);
    
    default:
      console.warn(`⚠️ 未知的布局策略: ${strategy}，使用默认布局`);
      return defaultLayout(materials, config);
  }
}

/**
 * 默认布局策略：依次放置在左上角
 * 
 * 📍 当前实现：所有图层默认叠放在左上角 (0.2, 0.2)
 * 
 * 🔮 未来可优化为：
 * - 根据图层类型分散布局
 * - 根据画幅比例调整位置
 * - 添加轻微的位置偏移避免完全重叠
 * 
 * @param materials - 素材数据数组
 * @param config - 画布配置
 * @returns 布局结果数组
 */
function defaultLayout(
  materials: MaterialsCollectionData[],
  config: LayerLayoutConfig
): LayerLayoutResult[] {
  
  const DEFAULT_X = 0.2;      // 相对位置 X (20%)
  const DEFAULT_Y = 0.2;      // 相对位置 Y (20%)
  const DEFAULT_SCALE = 1.0;  // 默认缩放
  
  const results = materials.map((material, index) => {
    const result: LayerLayoutResult = {
      layerId: material.layerId,
      position: {
        // 转换相对坐标为绝对坐标
        x: DEFAULT_X * config.canvasWidth,
        y: DEFAULT_Y * config.canvasHeight,
      },
      scale: DEFAULT_SCALE,
      zIndex: material.order,
    };
    
    console.log(`  - ${material.layerName}: (${result.position.x.toFixed(0)}, ${result.position.y.toFixed(0)}), z=${result.zIndex}`);
    
    return result;
  });
  
  console.log(`✅ 默认布局完成，共 ${results.length} 个图层`);
  
  return results;
}

/**
 * 手动布局策略：使用素材中保存的位置信息
 * 
 * 用于恢复用户手动调整过的布局
 * 
 * @param materials - 素材数据数组
 * @param config - 画布配置
 * @returns 布局结果数组
 */
function manualLayout(
  materials: MaterialsCollectionData[],
  config: LayerLayoutConfig
): LayerLayoutResult[] {
  
  console.log('📌 使用手动布局');
  
  return materials.map(material => ({
    layerId: material.layerId,
    position: {
      x: 0.2 * config.canvasWidth,  // TODO: 从 material.metadata 读取
      y: 0.2 * config.canvasHeight,
    },
    scale: 1.0,  // TODO: 从 material.metadata 读取
    zIndex: material.order,
  }));
}

/**
 * AI建议布局策略：使用后端返回的布局建议
 * 
 * 从图层计划中提取AI返回的 placement 信息
 * 
 * 🔮 未来实现：
 * - 解析 layerPlan 中的 placement 字段
 * - 验证位置是否合理
 * - 如果位置不合理，回退到默认布局
 * 
 * @param materials - 素材数据数组
 * @param layerPlan - 图层计划
 * @param config - 画布配置
 * @returns 布局结果数组
 */
function aiSuggestedLayout(
  materials: MaterialsCollectionData[],
  layerPlan: LayerGenerationTask[],
  config: LayerLayoutConfig
): LayerLayoutResult[] {
  
  console.log('🤖 尝试使用AI建议布局');
  
  const results = materials.map(material => {
    // 查找对应的图层计划
    const task = layerPlan.find(t => t.layer_id === material.layerId);
    
    if (task && task.placement) {
      // 使用AI建议的相对坐标
      const aiX = task.placement.x;
      const aiY = task.placement.y;
      
      // 验证坐标是否在合理范围内 (0-1)
      if (aiX >= 0 && aiX <= 1 && aiY >= 0 && aiY <= 1) {
        console.log(`  - ${material.layerName}: 使用AI建议位置 (${aiX}, ${aiY})`);
        
        return {
          layerId: material.layerId,
          position: {
            x: aiX * config.canvasWidth,
            y: aiY * config.canvasHeight,
          },
          scale: task.placement.scale || 1.0,
          zIndex: material.order,
        };
      } else {
        console.warn(`  - ${material.layerName}: AI建议位置超出范围，使用默认位置`);
      }
    }
    
    // 回退到默认位置
    return {
      layerId: material.layerId,
      position: {
        x: 0.2 * config.canvasWidth,
        y: 0.2 * config.canvasHeight,
      },
      scale: 1.0,
      zIndex: material.order,
    };
  });
  
  console.log(`✅ AI建议布局完成（部分可能使用默认位置）`);
  
  return results;
}

/**
 * 🔮 未来扩展：智能自动布局算法
 * 
 * 设计思路：
 * 1. 分析图层类型和素材尺寸
 * 2. 计算最佳布局方案
 * 3. 避免图层重叠
 * 4. 保持视觉平衡
 * 
 * 算法参考：
 * - 力导向布局算法 (D3.js force simulation)
 * - 黄金分割布局 (1.618 比例)
 * - 三分法构图 (Rule of thirds)
 * - 网格布局系统
 * 
 * @param materials - 素材数据数组
 * @param layerPlan - 图层计划
 * @param config - 画布配置
 * @returns 布局结果数组
 */
function intelligentLayout(
  materials: MaterialsCollectionData[],
  layerPlan: LayerGenerationTask[],
  config: LayerLayoutConfig
): LayerLayoutResult[] {
  
  // TODO: 实现智能布局算法
  
  // 伪代码示例：
  // 1. 按图层类型分组
  //    - 背景层：全屏覆盖
  //    - 主体层：居中或黄金分割点
  //    - 装饰层：角落或边缘
  
  // 2. 检测碰撞并调整位置
  //    - 使用包围盒检测重叠
  //    - 自动偏移避免遮挡
  
  // 3. 应用美学规则
  //    - 三分法构图
  //    - 对称性平衡
  //    - 视觉引导线
  
  console.warn('智能布局算法尚未实现');
  return defaultLayout(materials, config);
}

// ============================================================================
// 辅助函数
// ============================================================================

/**
 * 检测两个图层是否重叠
 * 
 * @param layer1 - 图层1的布局结果
 * @param layer2 - 图层2的布局结果
 * @param threshold - 重叠阈值（像素）
 * @returns 是否重叠
 */
export function detectOverlap(
  layer1: LayerLayoutResult,
  layer2: LayerLayoutResult,
  threshold: number = 50
): boolean {
  const dx = Math.abs(layer1.position.x - layer2.position.x);
  const dy = Math.abs(layer1.position.y - layer2.position.y);
  
  return dx < threshold && dy < threshold;
}

/**
 * 自动调整重叠图层的位置
 * 
 * 如果检测到重叠，将后面的图层向右下角微调
 * 
 * @param layouts - 布局结果数组
 * @param config - 画布配置
 * @returns 调整后的布局结果数组
 */
export function adjustOverlappingLayers(
  layouts: LayerLayoutResult[],
  config: LayerLayoutConfig
): LayerLayoutResult[] {
  
  const adjusted = [...layouts];
  const OFFSET = 30;  // 偏移像素
  
  for (let i = 1; i < adjusted.length; i++) {
    for (let j = 0; j < i; j++) {
      if (detectOverlap(adjusted[i], adjusted[j])) {
        console.log(`⚠️ 检测到图层重叠: ${adjusted[i].layerId} 与 ${adjusted[j].layerId}`);
        
        // 向右下偏移
        adjusted[i] = {
          ...adjusted[i],
          position: {
            x: Math.min(adjusted[i].position.x + OFFSET, config.canvasWidth - 100),
            y: Math.min(adjusted[i].position.y + OFFSET, config.canvasHeight - 100),
          }
        };
        
        console.log(`  → 已调整位置: (${adjusted[i].position.x}, ${adjusted[i].position.y})`);
      }
    }
  }
  
  return adjusted;
}

/**
 * 🔮 未来扩展：计算包围盒
 * 
 * 用于更精确的碰撞检测
 */
export function calculateBoundingBox(
  layout: LayerLayoutResult,
  imageWidth: number,
  imageHeight: number
): { x: number; y: number; width: number; height: number } {
  
  // TODO: 考虑缩放和旋转
  const scaledWidth = imageWidth * layout.scale;
  const scaledHeight = imageHeight * layout.scale;
  
  return {
    x: layout.position.x - scaledWidth / 2,
    y: layout.position.y - scaledHeight / 2,
    width: scaledWidth,
    height: scaledHeight,
  };
}

/**
 * 🔮 未来扩展：应用黄金分割比例
 * 
 * 将图层放置在黄金分割点上
 */
export function applyGoldenRatio(
  config: LayerLayoutConfig,
  position: 'left' | 'right' | 'top' | 'bottom'
): { x: number; y: number } {
  
  const GOLDEN_RATIO = 0.618;
  
  switch (position) {
    case 'left':
      return {
        x: config.canvasWidth * (1 - GOLDEN_RATIO),
        y: config.canvasHeight * 0.5,
      };
    case 'right':
      return {
        x: config.canvasWidth * GOLDEN_RATIO,
        y: config.canvasHeight * 0.5,
      };
    case 'top':
      return {
        x: config.canvasWidth * 0.5,
        y: config.canvasHeight * (1 - GOLDEN_RATIO),
      };
    case 'bottom':
      return {
        x: config.canvasWidth * 0.5,
        y: config.canvasHeight * GOLDEN_RATIO,
      };
  }
}

