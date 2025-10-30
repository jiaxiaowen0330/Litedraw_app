/**
 * 素材管理类型定义
 * 
 * 用于 EditScreen 中的素材卡片管理
 */

import { LayerGenerationTask } from '../utils/layerGeneration';

/**
 * 素材来源类型
 */
export type MaterialSource = 
  | 'placeholder'   // 占位符（未生成）
  | 'uploaded'      // 用户上传
  | 'generated'     // AI生成
  | 'reference';    // 参考素材

/**
 * 素材生成状态
 */
export type MaterialGenerationStatus = 
  | 'pending'       // 待生成
  | 'generating'    // 生成中
  | 'completed'     // 已完成
  | 'failed'        // 生成失败
  | 'cancelled';    // 已取消

/**
 * 素材数据
 * 
 * 每个素材对应一个图层，包含素材的完整信息
 */
export interface MaterialData {
  // ===== 基本信息 =====
  id: string;                               // 素材ID (对应图层ID)
  layerId: string;                          // 关联的图层ID
  layerType: 'background' | 'subject' | 'decoration';  // 图层类型
  layerName: string;                        // 图层名称（如"骑士"）
  
  // ===== 素材内容 =====
  source: MaterialSource;                   // 素材来源
  uri: string | null;                       // 图片URI
  thumbnailUri?: string | null;             // 缩略图URI（可选）
  
  // ===== 生成信息 =====
  prompt?: string;                          // AI生成提示词
  generationStatus?: MaterialGenerationStatus;  // 生成状态
  generationError?: string;                 // 生成错误信息
  
  // ===== 背景处理 =====
  hasTransparentBg: boolean;                // 是否已抠图
  originalUri?: string;                     // 抠图前的原图
  
  // ===== 布局信息 =====
  enabled: boolean;                         // 是否启用
  order: number;                            // 渲染顺序（对应zIndex）
  
  // ===== 元数据 =====
  metadata?: {
    // 图片信息
    width?: number;
    height?: number;
    fileSize?: number;
    fileName?: string;
    
    // 时间戳
    uploadedAt?: number;
    generatedAt?: number;
    
    // 位置信息（用于手动布局）
    position?: {
      x: number;                            // 绝对坐标 X
      y: number;                            // 绝对坐标 Y
    };
    scale?: number;                         // 缩放比例
    rotation?: number;                      // 旋转角度
  };
}

/**
 * 素材卡片配置
 * 
 * 用于 MaterialCard 组件的 props
 */
export interface MaterialCardConfig {
  // 核心数据
  layerPlan: LayerGenerationTask;           // 图层计划（包含AI建议）
  material: MaterialData;                   // 素材数据
  
  // 功能开关
  canUpload: boolean;                       // 是否可上传
  canGenerate: boolean;                     // 是否可AI生成
  canRemoveBackground: boolean;             // 是否可抠图
  
  // 回调函数
  onUpload: (materialId: string, uri: string) => void;
  onGenerate: (materialId: string) => void;
  onRemoveBackground: (materialId: string) => void;
  onToggleEnabled: (materialId: string) => void;
  onDelete: (materialId: string) => void;
}

/**
 * 素材收集结果
 * 
 * 用于传递给 LoadingScreen 的数据结构
 */
export interface MaterialsCollectionData {
  layerId: string;                          // 图层ID
  uri: string | null;                       // 素材URI
  enabled: boolean;                         // 是否启用
  source: MaterialSource;                   // 素材来源
  hasTransparentBg: boolean;                // 是否已抠图
  layerName: string;                        // 图层名称
  layerType: 'background' | 'subject' | 'decoration';
  order: number;                            // 渲染顺序
}

/**
 * 辅助函数：将 MaterialData 转换为 MaterialsCollectionData
 */
export function materialToCollectionData(material: MaterialData): MaterialsCollectionData {
  return {
    layerId: material.layerId,
    uri: material.uri,
    enabled: material.enabled,
    source: material.source,
    hasTransparentBg: material.hasTransparentBg,
    layerName: material.layerName,
    layerType: material.layerType,
    order: material.order,
  };
}

/**
 * 辅助函数：检查素材是否已完成
 */
export function isMaterialCompleted(material: MaterialData): boolean {
  return material.generationStatus === 'completed' && material.uri !== null;
}

/**
 * 辅助函数：检查素材是否可以生成
 */
export function canGenerateMaterial(material: MaterialData): boolean {
  return (
    material.prompt !== undefined &&
    material.prompt.length > 0 &&
    (material.generationStatus === 'pending' || 
     material.generationStatus === 'failed' ||
     material.generationStatus === undefined)
  );
}

/**
 * 辅助函数：检查素材是否可以抠图
 */
export function canRemoveBackgroundFromMaterial(material: MaterialData): boolean {
  return (
    material.uri !== null &&
    !material.hasTransparentBg &&
    material.layerType !== 'background'  // 背景层不需要抠图
  );
}

