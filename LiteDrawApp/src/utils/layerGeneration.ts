/**
 * 图层生成工具函数
 * 
 * 提供分层生成相关的工具函数，包括：
 * - 坐标系统转换（相对坐标 ↔ 绝对坐标）
 * - 图层对象创建
 * - 画幅比例解析
 */

import { PreviewImageLayer, PreviewTransform } from '../types/preview';

// ============================================================================
// 类型定义
// ============================================================================

/**
 * 图层摆放配置（相对坐标）
 */
export interface LayerPlacement {
  x: number;          // 相对 X 坐标 (0-1)
  y: number;          // 相对 Y 坐标 (0-1)
  scale: number;      // 缩放比例
  opacity: number;    // 透明度 (0-1)
}

/**
 * 图层生成参数
 */
export interface LayerGenerationParams {
  needs_transparent_bg: boolean;  // 是否需要透明背景
  aspect_ratio: string;           // 画幅比例（如 "1:1", "3:4"）
}

/**
 * 图层生成任务（后端返回的图层计划中的单个图层）
 */
export interface LayerGenerationTask {
  layer_id: string;                       // 图层唯一标识
  layer_type: 'background' | 'subject' | 'decoration';  // 图层类型
  layer_name: string;                     // 图层名称（中文）
  prompt: string;                         // 生成提示词（英文）
  order: number;                          // 渲染顺序（z-index）
  enabled: boolean;                       // 是否启用
  placement: LayerPlacement;              // 摆放配置（相对坐标）
  generation_params: LayerGenerationParams;  // 生成参数
  composition_note?: string;              // 构图说明（可选）
}

/**
 * 图层生成计划（后端 /analyze-layer-plan 返回的完整数据）
 */
export interface LayerGenerationPlan {
  layer_plan: LayerGenerationTask[];      // 图层列表
  estimated_layers: number;               // 预计图层数
  estimated_time_seconds: number;         // 预计生成时间（秒）
  suggestions?: {                         // 建议（可选）
    color_harmony?: string;               // 配色建议
    composition?: string;                 // 构图建议
  };
}

// ============================================================================
// 坐标转换函数
// ============================================================================

/**
 * 将相对坐标转换为画布绝对坐标
 * 
 * 相对坐标：0-1 范围，与设备和画幅无关
 * 绝对坐标：像素坐标，用于实际渲染
 * 
 * @param relativeX - 相对 X 坐标 (0-1)
 * @param relativeY - 相对 Y 坐标 (0-1)
 * @param canvasWidth - 画布宽度（像素）
 * @param canvasHeight - 画布高度（像素）
 * @returns 绝对坐标 { x, y }（像素）
 * 
 * @example
 * // 画布 375x500，将居中点 (0.5, 0.5) 转换为像素坐标
 * const pos = relativeToAbsolute(0.5, 0.5, 375, 500);
 * // 返回: { x: 187.5, y: 250 }
 */
export function relativeToAbsolute(
  relativeX: number,
  relativeY: number,
  canvasWidth: number,
  canvasHeight: number
): { x: number; y: number } {
  return {
    x: relativeX * canvasWidth,
    y: relativeY * canvasHeight,
  };
}

/**
 * 将画布绝对坐标转换为相对坐标（逆操作）
 * 
 * 用于将用户拖拽后的像素坐标转回相对坐标保存
 * 
 * @param absoluteX - 绝对 X 坐标（像素）
 * @param absoluteY - 绝对 Y 坐标（像素）
 * @param canvasWidth - 画布宽度（像素）
 * @param canvasHeight - 画布高度（像素）
 * @returns 相对坐标 { x, y } (0-1)
 */
export function absoluteToRelative(
  absoluteX: number,
  absoluteY: number,
  canvasWidth: number,
  canvasHeight: number
): { x: number; y: number } {
  return {
    x: absoluteX / canvasWidth,
    y: absoluteY / canvasHeight,
  };
}

// ============================================================================
// 画幅比例解析
// ============================================================================

/**
 * 解析画幅比例字符串为数值
 * 
 * @param aspectRatio - 画幅比例字符串（如 "3:4", "16:9", "1:1"）
 * @returns 比例值（高/宽）
 * 
 * @example
 * parseAspectRatio("3:4")  // 返回 1.333
 * parseAspectRatio("16:9") // 返回 0.5625
 * parseAspectRatio("1:1")  // 返回 1.0
 */
export function parseAspectRatio(aspectRatio: string): number {
  const parts = aspectRatio.split(':');
  if (parts.length !== 2) {
    console.warn(`无效的画幅比例格式: ${aspectRatio}，使用默认值 3:4`);
    return 4 / 3;
  }
  
  const width = parseFloat(parts[0]);
  const height = parseFloat(parts[1]);
  
  if (isNaN(width) || isNaN(height) || width <= 0 || height <= 0) {
    console.warn(`无效的画幅比例数值: ${aspectRatio}，使用默认值 3:4`);
    return 4 / 3;
  }
  
  return height / width;
}

// ============================================================================
// 图层创建函数
// ============================================================================

/**
 * 根据图层任务配置创建预览图层对象
 * 
 * 这是核心函数：
 * 1. 接收后端返回的图层任务（相对坐标）
 * 2. 转换为前端的预览图层对象（绝对坐标）
 * 3. 自动处理坐标转换和元数据
 * 
 * ⚠️ 注意：当前已禁用AI返回的自动布局坐标
 * 所有图层统一使用默认居中位置(0.5, 0.5)和标准缩放(1.0)
 * 用户可以在预览界面手动调整图层位置
 * 
 * @param task - 图层生成任务（来自后端）
 * @param imageUri - 生成的图片 URI（base64 或 URL）
 * @param canvasWidth - 画布宽度（像素）
 * @param canvasHeight - 画布高度（像素）
 * @returns 预览图层对象（用于 PreviewScreen）
 */
export function createLayerFromPlan(
  task: LayerGenerationTask,
  imageUri: string,
  canvasWidth: number,
  canvasHeight: number
): PreviewImageLayer {
  // ⚠️ 临时禁用AI返回的坐标，统一使用默认居中位置
  // 原因：需要先优化其他功能，之后再完善自动布局算法
  // 
  // 使用默认坐标替代AI返回的坐标:
  // - 相对坐标: (0.5, 0.5) = 居中
  // - 缩放: 1.0 = 原始大小
  const defaultRelativeX = 0.2;
  const defaultRelativeY = 0.2;
  const defaultScale = 1.0;

  // 转换相对坐标为绝对坐标
  const absolutePos = relativeToAbsolute(
    defaultRelativeX,   // 使用默认值，不使用 task.placement.x
    defaultRelativeY,   // 使用默认值，不使用 task.placement.y
    canvasWidth,
    canvasHeight
  );

  // 创建 transform 对象
  const transform: PreviewTransform = {
    x: absolutePos.x,
    y: absolutePos.y,
    scale: defaultScale,  // 使用默认值，不使用 task.placement.scale
    rotation: 0,  // 默认无旋转
  };

  // 创建图层对象
  const layer: PreviewImageLayer = {
    id: task.layer_id,
    type: 'image',
    name: task.layer_name,
    uri: imageUri,
    sourceType: 'generated',
    locked: false,
    hidden: false,
    transform: transform,
    opacity: 1.0,  // 使用固定透明度，不使用 task.placement.opacity
    zIndex: task.order,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    metadata: {
      // 保存实际使用的相对坐标（当前为默认值）
      // 注意：这里保存的是默认值，不是AI返回的值
      relativePosition: {
        x: defaultRelativeX,  // 保存实际使用的默认值
        y: defaultRelativeY,  // 保存实际使用的默认值
      },
      // 保存AI返回的原始坐标（供将来启用自动布局时参考）
      aiSuggestedPosition: {
        x: task.placement.x,
        y: task.placement.y,
        scale: task.placement.scale,
        opacity: task.placement.opacity,
      },
      // 图层类型
      layerType: task.layer_type,
      // 生成方式
      generatedBy: 'ai',
      generationMethod: 'layered',
      // 构图说明
      compositionNote: task.composition_note,
      // 原始提示词
      originalPrompt: task.prompt,
    },
  };

  return layer;
}

/**
 * 批量创建图层
 * 
 * @param tasks - 图层任务数组
 * @param imageUris - 生成的图片 URI 数组（顺序对应 tasks）
 * @param canvasWidth - 画布宽度（像素）
 * @param canvasHeight - 画布高度（像素）
 * @returns 预览图层数组
 */
export function createLayersFromPlan(
  tasks: LayerGenerationTask[],
  imageUris: string[],
  canvasWidth: number,
  canvasHeight: number
): PreviewImageLayer[] {
  if (tasks.length !== imageUris.length) {
    console.warn(
      `图层任务数量 (${tasks.length}) 与图片数量 (${imageUris.length}) 不匹配`
    );
  }

  const layers: PreviewImageLayer[] = [];

  for (let i = 0; i < Math.min(tasks.length, imageUris.length); i++) {
    const layer = createLayerFromPlan(
      tasks[i],
      imageUris[i],
      canvasWidth,
      canvasHeight
    );
    layers.push(layer);
  }

  return layers;
}

// ============================================================================
// 辅助函数
// ============================================================================

/**
 * 检测两个图层是否重叠
 * 
 * @param layer1 - 图层 1 的相对位置
 * @param layer2 - 图层 2 的相对位置
 * @param threshold - 重叠阈值（默认 0.15）
 * @returns 是否重叠
 */
export function detectLayerOverlap(
  layer1: LayerPlacement,
  layer2: LayerPlacement,
  threshold: number = 0.15
): boolean {
  const dx = Math.abs(layer1.x - layer2.x);
  const dy = Math.abs(layer1.y - layer2.y);

  // 如果水平和垂直距离都小于阈值，认为重叠
  return dx < threshold && dy < threshold;
}

/**
 * 自动调整图层位置以避免重叠（简单版本）
 * 
 * 如果检测到重叠，将后面的图层向右下角微调
 * 
 * @param tasks - 图层任务数组
 * @param threshold - 重叠阈值
 * @returns 调整后的图层任务数组
 */
export function autoAdjustLayerPositions(
  tasks: LayerGenerationTask[],
  threshold: number = 0.15
): LayerGenerationTask[] {
  const adjusted = tasks.map(task => ({ ...task }));

  for (let i = 1; i < adjusted.length; i++) {
    for (let j = 0; j < i; j++) {
      if (detectLayerOverlap(adjusted[i].placement, adjusted[j].placement, threshold)) {
        // 检测到重叠，微调位置
        adjusted[i].placement = {
          ...adjusted[i].placement,
          x: Math.min(adjusted[i].placement.x + 0.1, 0.9),
          y: Math.min(adjusted[i].placement.y + 0.1, 0.9),
        };
        console.warn(
          `图层 ${adjusted[i].layer_name} 与 ${adjusted[j].layer_name} 重叠，已自动调整`
        );
      }
    }
  }

  return adjusted;
}

/**
 * 按渲染顺序排序图层任务
 * 
 * @param tasks - 图层任务数组
 * @returns 排序后的数组（按 order 升序）
 */
export function sortLayersByOrder(tasks: LayerGenerationTask[]): LayerGenerationTask[] {
  return [...tasks].sort((a, b) => a.order - b.order);
}

