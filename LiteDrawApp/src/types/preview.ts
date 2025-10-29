import { ComponentConfig } from './editLayout';

export interface StableDiffusionPromptPayload {
  positive: string;
  negative: string;
  raw: string;
}

export type PreviewElementType = 'image' | 'text';

export interface PreviewTransform {
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export interface PreviewBinding {
  bindingId: string;
  componentId: string;
  slotId?: string;
  componentType: ComponentConfig['type'];
  label?: string;
  lastSyncedValue: any;
  canvasValue?: any;
  hasUnsyncedChanges: boolean;
  lastChangedAt: number;
  lastCanvasEditAt?: number;
  lastFormSyncAt?: number;
  origin?: 'canvas' | 'form' | 'generation';
  pendingRegenerationPrompt?: boolean;
}

export interface PreviewLayerBase {
  id: string;
  type: PreviewElementType;
  name: string;
  locked: boolean;
  hidden: boolean;
  transform: PreviewTransform;
  opacity: number;
  zIndex: number;
  binding?: PreviewBinding;
  createdAt: number;
  updatedAt: number;
  metadata?: Record<string, any>;
}

export interface PreviewImageLayer extends PreviewLayerBase {
  type: 'image';
  uri: string | null;
  thumbnailUri?: string | null;
  sourceType: 'generated' | 'uploaded' | 'reference' | 'placeholder';
  descriptiveLabel?: string;
}

export interface PreviewTextStyle {
  fontSize: number;
  color: string;
  align: 'left' | 'center' | 'right';
  fontWeight?: 'normal' | 'bold' | string;
  lineHeight?: number;
  letterSpacing?: number;
  fontFamily?: string;
  maxWidth?: number;
}

export interface PreviewTextLayer extends PreviewLayerBase {
  type: 'text';
  text: string;
  style: PreviewTextStyle;
  autoFit: boolean;
}

export type PreviewLayer = PreviewImageLayer | PreviewTextLayer;

export interface PreviewBackgroundSettings {
  mode: 'solid' | 'image';
  color: string;
  imageUri?: string | null;
  fitMode: 'cover' | 'contain' | 'fit-width';
  opacity: number;
  blurRadius: number;
  binding?: PreviewBinding;
  metadata?: {
    fileName?: string;
    width?: number;
    height?: number;
    mimeType?: string;
    source?: 'generated' | 'device' | 'default';
    timestamp?: number;
  };
  crop?: {
    x: number;
    y: number;
    scale: number;
  };
}

export interface PreviewDocumentMeta {
  documentId: string;
  createdAt: number;
  updatedAt: number;
  aspectRatio: string;
  generationCount: number;
}

export type PreviewPerformanceMode = 'full' | 'lite';

export interface LayerChangeLogEntry {
  layerId: string;
  bindingId?: string;
  timestamp: number;
  reason: 'transform' | 'content' | 'visibility' | 'lock' | 'delete' | 'create';
  summary: string;
}

export interface PreviewAutosaveState {
  lastSavedAt?: number;
  saving: boolean;
  error?: string;
}

export interface ExportState {
  status: 'idle' | 'saving' | 'success' | 'error';
  error?: string;
}

export interface PreviewSnapshot {
  layers: PreviewLayer[];
  background: PreviewBackgroundSettings;
  prompts: StableDiffusionPromptPayload;
  generationContext?: Record<string, any>;
  baseImageBase64?: string | null;
  uiStateSnapshot?: Record<string, any>;
  timestamp: number;
}
