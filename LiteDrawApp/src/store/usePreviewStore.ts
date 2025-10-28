import { create } from 'zustand';
import {
  PreviewBackgroundSettings,
  PreviewBinding,
  PreviewDocumentMeta,
  PreviewLayer,
  PreviewPerformanceMode,
  StableDiffusionPromptPayload,
  LayerChangeLogEntry,
  PreviewAutosaveState,
  ExportState,
  PreviewSnapshot,
} from '../types/preview';
import {
  DynamicLayoutConfig,
  ComponentConfig,
  MediaUploaderConfig,
  MediaUploaderSlotState,
  TextAreaConfig,
} from '../types/editLayout';

const DEFAULT_PROMPTS: StableDiffusionPromptPayload = {
  positive: '',
  negative: '',
  raw: '',
};

const createDefaultBackground = (): PreviewBackgroundSettings => ({
  mode: 'solid',
  color: '#FFFFFF',
  imageUri: null,
  fitMode: 'contain',
  opacity: 1,
  blurRadius: 0,
});

const createBindingKey = (componentId: string, slotId?: string) =>
  slotId ? `${componentId}::${slotId}` : componentId;

interface GenerationContextSnapshot {
  mode: string;
  generatedPrompt?: string;
  uiState: Record<string, any>;
  layoutMeta?: Record<string, any>;
  selectedOptionsFromChat?: Record<string, string[]>;
  chatHistory?: string;
}

type UiSyncSource = 'initial' | 'form' | 'generation';

interface SyncUiStateOptions {
  source?: UiSyncSource;
  timestamp?: number;
}

interface PreviewStoreState {
  initialized: boolean;
  layoutConfig?: DynamicLayoutConfig;
  uiStateSnapshot?: Record<string, any>;
  prompts: StableDiffusionPromptPayload;
  background: PreviewBackgroundSettings;
  layers: PreviewLayer[];
  selectedLayerId?: string;
  bindings: Record<string, PreviewBinding>;
  changeLog: LayerChangeLogEntry[];
  generationContext?: GenerationContextSnapshot;
  performanceMode: PreviewPerformanceMode;
  lowResourceHints: { network?: boolean; performance?: boolean };
  autosave: PreviewAutosaveState;
  exportState: ExportState;
  document?: PreviewDocumentMeta;
  baseImageBase64?: string | null;
  pendingRegenerationNotice: string[];

  setLayoutConfig: (config: DynamicLayoutConfig | undefined) => void;
  syncUiState: (uiState: Record<string, any>, options?: SyncUiStateOptions) => void;
  setGenerationContext: (context: GenerationContextSnapshot | undefined) => void;
  setPrompts: (prompts: StableDiffusionPromptPayload) => void;
  setBaseImage: (imageBase64: string | null) => void;
  selectLayer: (layerId?: string) => void;
  updateLayer: (layerId: string, updater: (layer: PreviewLayer) => PreviewLayer) => void;
  removeLayer: (layerId: string, reason?: string) => void;
  toggleLayerLock: (layerId: string) => void;
  toggleLayerVisibility: (layerId: string) => void;
  updateLayerTransform: (
    layerId: string,
    transform: Partial<PreviewLayer['transform']>,
  ) => void;
  updateLayerContent: (
    layerId: string,
    content: Partial<PreviewLayer>,
    options?: { bindingUpdate?: any },
  ) => void;
  setBackground: (background: Partial<PreviewBackgroundSettings>) => void;
  setPerformanceMode: (mode: PreviewPerformanceMode) => void;
  setLowResourceHints: (hints: Partial<{ network: boolean; performance: boolean }>) => void;
  recordChange: (entry: LayerChangeLogEntry) => void;
  updateBindingFromCanvas: (
    bindingKey: string,
    value: any,
    summary?: string,
    options?: { timestamp?: number },
  ) => void;
  markBindingsSynced: (bindingKeys?: string[] | undefined, options?: { timestamp?: number }) => void;
  markAutosave: (saving: boolean, error?: string) => void;
  markAutosaveComplete: (timestamp: number) => void;
  setExportState: (state: ExportState) => void;
  reset: () => void;
  createSnapshot: () => PreviewSnapshot;
  hydrateFromSnapshot: (snapshot: PreviewSnapshot) => void;
}

const defaultState: Omit<
  PreviewStoreState,
  | 'setLayoutConfig'
  | 'syncUiState'
  | 'setGenerationContext'
  | 'setPrompts'
  | 'setBaseImage'
  | 'selectLayer'
  | 'updateLayer'
  | 'removeLayer'
  | 'toggleLayerLock'
  | 'toggleLayerVisibility'
  | 'updateLayerTransform'
  | 'updateLayerContent'
  | 'setBackground'
  | 'setPerformanceMode'
  | 'setLowResourceHints'
  | 'recordChange'
  | 'updateBindingFromCanvas'
  | 'markBindingsSynced'
  | 'markAutosave'
  | 'markAutosaveComplete'
  | 'setExportState'
  | 'reset'
  | 'createSnapshot'
  | 'hydrateFromSnapshot'
> = {
  initialized: false,
  layoutConfig: undefined,
  uiStateSnapshot: undefined,
  prompts: DEFAULT_PROMPTS,
  background: createDefaultBackground(),
  layers: [],
  selectedLayerId: undefined,
  bindings: {},
  changeLog: [],
  generationContext: undefined,
  performanceMode: 'full',
  lowResourceHints: {},
  autosave: { saving: false },
  exportState: { status: 'idle' },
  document: undefined,
  baseImageBase64: undefined,
  pendingRegenerationNotice: [],
};

const cloneLayer = (layer: PreviewLayer): PreviewLayer => JSON.parse(JSON.stringify(layer));

const ensureBindingLayer = (
  layers: PreviewLayer[],
  binding: PreviewBinding,
  component: ComponentConfig,
  slotState?: MediaUploaderSlotState,
  timestamp?: number,
): PreviewLayer[] => {
  const ts = timestamp ?? Date.now();
  const bindingId = binding.bindingId;
  const existingIndex = layers.findIndex(item => item.binding?.bindingId === bindingId);

  if (component.type === 'text-area') {
    const textValue = (binding.canvasValue ?? binding.lastSyncedValue ?? '') as string;
    const defaultLayer = {
      id: existingIndex === -1 ? `text-${bindingId}-${ts}` : layers[existingIndex].id,
      type: 'text' as const,
      name: binding.label ?? '文本',
      text: textValue,
      style: {
        fontSize: 18,
        color: '#1F1F1F',
        align: 'center' as const,
        fontWeight: 'bold' as const,
      },
      autoFit: true,
      locked: false,
      hidden: false,
      opacity: 1,
      zIndex: existingIndex === -1 ? layers.length + 1 : layers[existingIndex].zIndex,
      transform: {
        x: 0,
        y: 0,
        scale: 1,
        rotation: 0,
      },
      createdAt: existingIndex === -1 ? ts : layers[existingIndex].createdAt,
      updatedAt: ts,
      binding,
      metadata: { section: component.id },
    };

    if (existingIndex === -1) {
      return [...layers, defaultLayer];
    }

    const existingLayer = layers[existingIndex];
    const updatedLayer = {
      ...existingLayer,
      ...defaultLayer,
      text: textValue,
      binding,
      updatedAt: ts,
    };

    const newLayers = [...layers];
    newLayers[existingIndex] = updatedLayer;
    return newLayers;
  }

  if (component.type === 'media-uploader') {
    const imageValue = (binding.canvasValue ?? binding.lastSyncedValue) as MediaUploaderSlotState | undefined;
    const descriptiveLabel =
      imageValue?.label ??
      slotState?.label ??
      binding.label ??
      (slotState ? `${component.title || component.id}-${slotState.id}` : binding.bindingId);

    const defaultLayer = {
      id: existingIndex === -1 ? `image-${bindingId}-${ts}` : layers[existingIndex].id,
      type: 'image' as const,
      name: descriptiveLabel,
      uri: imageValue?.uri ?? null,
      thumbnailUri: imageValue?.uri ?? null,
      sourceType: imageValue?.custom ? 'uploaded' : 'reference',
      locked: !(imageValue?.enabled ?? true) ? true : false,
      hidden: !(imageValue?.enabled ?? true),
      opacity: 1,
      zIndex: existingIndex === -1 ? layers.length + 1 : layers[existingIndex].zIndex,
      transform: {
        x: 0,
        y: 0,
        scale: 1,
        rotation: 0,
      },
      createdAt: existingIndex === -1 ? ts : layers[existingIndex].createdAt,
      updatedAt: ts,
      binding,
      metadata: {
        slotId: imageValue?.id ?? slotState?.id,
        custom: imageValue?.custom ?? false,
      },
    };

    if (existingIndex === -1) {
      return [...layers, defaultLayer];
    }

    const existingLayer = layers[existingIndex];
    const updatedLayer = {
      ...existingLayer,
      ...defaultLayer,
      uri: imageValue?.uri ?? existingLayer.uri ?? null,
      hidden: !(imageValue?.enabled ?? true),
      binding,
      updatedAt: ts,
    };

    const newLayers = [...layers];
    newLayers[existingIndex] = updatedLayer;
    return newLayers;
  }

  return layers;
};

const removeLayersForComponent = (
  layers: PreviewLayer[],
  componentId: string,
  slotPredicate?: (binding: PreviewBinding) => boolean,
): PreviewLayer[] =>
  layers.filter(layer => {
    const binding = layer.binding;
    if (!binding) {
      return true;
    }
    if (binding.componentId !== componentId) {
      return true;
    }
    if (slotPredicate && !slotPredicate(binding)) {
      return true;
    }
    return false;
  });

export const usePreviewStore = create<PreviewStoreState>((set, get) => ({
  ...defaultState,

  setLayoutConfig: config => {
    set(state => {
      if (!config) {
        return {
          ...state,
          layoutConfig: undefined,
        };
      }

      return {
        ...state,
        layoutConfig: config,
        initialized: true,
      };
    });
  },

  syncUiState: (uiState, options) => {
    const source: UiSyncSource = options?.source ?? 'initial';
    const timestamp = options?.timestamp ?? Date.now();
    const { layoutConfig, bindings } = get();
    if (!layoutConfig) {
      return;
    }

    const nextBindings: Record<string, PreviewBinding> = { ...bindings };
    let nextLayers = get().layers.map(cloneLayer);
    const handledBindingIds = new Set<string>();

    const upsertBinding = (
      bindingKey: string,
      base: PreviewBinding,
      component: ComponentConfig,
      slotState?: MediaUploaderSlotState,
    ) => {
      const previous = nextBindings[bindingKey];
      const hasCanvasOverride = previous?.canvasValue !== undefined;
      const valueChanged = previous?.lastSyncedValue !== base.lastSyncedValue;

      const binding: PreviewBinding = {
        bindingId: bindingKey,
        componentId: base.componentId,
        componentType: component.type,
        slotId: base.slotId,
        label: base.label,
        lastSyncedValue: base.lastSyncedValue,
        canvasValue:
          source === 'form' || source === 'initial' || !hasCanvasOverride || valueChanged
            ? base.lastSyncedValue
            : previous?.canvasValue,
        hasUnsyncedChanges:
          source === 'form'
            ? false
            : previous?.hasUnsyncedChanges ?? false,
        lastChangedAt: timestamp,
        lastCanvasEditAt: previous?.lastCanvasEditAt,
        lastFormSyncAt: source === 'form' || source === 'initial' ? timestamp : previous?.lastFormSyncAt,
        origin: source,
        pendingRegenerationPrompt: false,
      };

      nextBindings[bindingKey] = binding;
      handledBindingIds.add(bindingKey);
      nextLayers = ensureBindingLayer(nextLayers, binding, component, slotState, timestamp);
    };

    layoutConfig.sections.forEach(section => {
      section.components.forEach(component => {
        switch (component.type) {
          case 'text-area': {
            const value = (uiState?.[component.id] ?? '') as string;
            const bindingKey = createBindingKey(component.id);
            upsertBinding(
              bindingKey,
              {
                bindingId: bindingKey,
                componentId: component.id,
                componentType: component.type,
                label: (component as TextAreaConfig).title ?? component.id,
                lastSyncedValue: value,
                hasUnsyncedChanges: false,
                lastChangedAt: timestamp,
              } as PreviewBinding,
              component,
            );
            break;
          }
          case 'media-uploader': {
            const uploaderConfig = component as MediaUploaderConfig;
            const slotsState = Array.isArray(uiState?.[component.id])
              ? ((uiState[component.id] ?? []) as MediaUploaderSlotState[])
              : [];
            const slotIdSet = new Set<string>();

            slotsState.forEach(slotState => {
              const slotId = slotState.id;
              slotIdSet.add(slotId);
              const bindingKey = createBindingKey(component.id, slotId);
              const slotConfig =
                uploaderConfig.slots?.find(item => item.id === slotId) ?? undefined;
              upsertBinding(
                bindingKey,
                {
                  bindingId: bindingKey,
                  componentId: component.id,
                  componentType: component.type,
                  slotId,
                  label: slotState.label ?? slotConfig?.label ?? slotId,
                  lastSyncedValue: slotState,
                  hasUnsyncedChanges: false,
                  lastChangedAt: timestamp,
                } as PreviewBinding,
                component,
                slotState,
              );
            });

            Object.keys(nextBindings).forEach(existingKey => {
              const binding = nextBindings[existingKey];
              if (binding?.componentId !== component.id) {
                return;
              }
              const slotKey = binding.slotId;
              if (!slotKey) {
                return;
              }
              if (!slotIdSet.has(slotKey)) {
                delete nextBindings[existingKey];
                nextLayers = removeLayersForComponent(
                  nextLayers,
                  component.id,
                  currentBinding => currentBinding.bindingId === existingKey,
                );
              }
            });
            break;
          }
          default:
            break;
        }
      });
    });

    Object.keys(nextBindings).forEach(key => {
      if (!handledBindingIds.has(key)) {
        nextBindings[key] = {
          ...nextBindings[key],
          pendingRegenerationPrompt: nextBindings[key].pendingRegenerationPrompt ?? false,
        };
      }
    });

    set(state => ({
      ...state,
      bindings: nextBindings,
      layers: nextLayers,
      uiStateSnapshot: uiState,
    }));
  },

  setGenerationContext: context => {
    set(state => ({
      ...state,
      generationContext: context,
    }));
  },

  setPrompts: prompts => {
    set(state => ({
      ...state,
      prompts,
    }));
  },

  setBaseImage: imageBase64 => {
    set(state => ({
      ...state,
      baseImageBase64: imageBase64,
    }));
  },

  selectLayer: layerId => {
    set(state => ({
      ...state,
      selectedLayerId: layerId,
    }));
  },

  updateLayer: (layerId, updater) => {
    set(state => {
      const index = state.layers.findIndex(layer => layer.id === layerId);
      if (index === -1) {
        return state;
      }
      const updatedLayer = updater(state.layers[index]);
      const nextLayers = [...state.layers];
      nextLayers[index] = {
        ...updatedLayer,
        updatedAt: Date.now(),
      };
      return {
        ...state,
        layers: nextLayers,
      };
    });
  },

  removeLayer: (layerId, reason) => {
    set(state => {
      const layer = state.layers.find(item => item.id === layerId);
      if (!layer) {
        return state;
      }

      const nextLayers = state.layers.filter(item => item.id !== layerId);
      const nextBindings = { ...state.bindings };

      if (layer.binding) {
        const binding = nextBindings[layer.binding.bindingId];
        if (binding) {
          nextBindings[layer.binding.bindingId] = {
            ...binding,
            canvasValue: undefined,
            hasUnsyncedChanges: true,
            lastCanvasEditAt: Date.now(),
            origin: 'canvas',
            pendingRegenerationPrompt: true,
          };
        }
      }

      const nextChangeLog: LayerChangeLogEntry[] = [
        ...state.changeLog,
        {
          layerId,
          bindingId: layer.binding?.bindingId,
          timestamp: Date.now(),
          reason: 'delete',
          summary: reason ?? '删除图层',
        },
      ];

      return {
        ...state,
        layers: nextLayers,
        bindings: nextBindings,
        changeLog: nextChangeLog,
        selectedLayerId: state.selectedLayerId === layerId ? undefined : state.selectedLayerId,
      };
    });
  },

  toggleLayerLock: layerId => {
    set(state => {
      const index = state.layers.findIndex(layer => layer.id === layerId);
      if (index === -1) {
        return state;
      }

      const nextLayers = [...state.layers];
      const layer = { ...nextLayers[index] };
      layer.locked = !layer.locked;
      layer.updatedAt = Date.now();
      nextLayers[index] = layer;

      return {
        ...state,
        layers: nextLayers,
      };
    });
  },

  toggleLayerVisibility: layerId => {
    set(state => {
      const index = state.layers.findIndex(layer => layer.id === layerId);
      if (index === -1) {
        return state;
      }

      const nextLayers = [...state.layers];
      const layer = { ...nextLayers[index] };
      layer.hidden = !layer.hidden;
      layer.updatedAt = Date.now();
      nextLayers[index] = layer;

      if (layer.binding) {
        const binding = state.bindings[layer.binding.bindingId];
        if (binding) {
          const nextBindings = {
            ...state.bindings,
            [layer.binding.bindingId]: {
              ...binding,
              canvasValue: {
                ...(binding.canvasValue ?? binding.lastSyncedValue ?? {}),
                enabled: !layer.hidden,
              },
              hasUnsyncedChanges: true,
              lastCanvasEditAt: Date.now(),
              pendingRegenerationPrompt: true,
              origin: 'canvas',
            },
          };
          return {
            ...state,
            layers: nextLayers,
            bindings: nextBindings,
          };
        }
      }

      return {
        ...state,
        layers: nextLayers,
      };
    });
  },

  updateLayerTransform: (layerId, transform) => {
    set(state => {
      const index = state.layers.findIndex(layer => layer.id === layerId);
      if (index === -1) {
        return state;
      }

      const nextLayers = [...state.layers];
      const layer = { ...nextLayers[index] };
      layer.transform = {
        ...layer.transform,
        ...transform,
      };
      layer.updatedAt = Date.now();
      nextLayers[index] = layer;

      return {
        ...state,
        layers: nextLayers,
        changeLog: [
          ...state.changeLog,
          {
            layerId,
            bindingId: layer.binding?.bindingId,
            timestamp: Date.now(),
            reason: 'transform',
            summary: '调整图层位置或缩放',
          },
        ],
      };
    });
  },

  updateLayerContent: (layerId, content, options) => {
    set(state => {
      const index = state.layers.findIndex(layer => layer.id === layerId);
      if (index === -1) {
        return state;
      }

      const nextLayers = [...state.layers];
      const layer = { ...nextLayers[index], ...content };
      const timestamp = Date.now();
      layer.updatedAt = timestamp;
      nextLayers[index] = layer;

      if (layer.binding) {
        const binding = state.bindings[layer.binding.bindingId];
        if (binding) {
          const nextBindings = {
            ...state.bindings,
            [layer.binding.bindingId]: {
              ...binding,
              canvasValue:
                content.type === 'text' || (layer as any).text !== undefined
                  ? (layer as any).text
                  : content.type === 'image' || (layer as any).uri !== undefined
                  ? {
                      ...(binding.canvasValue ?? binding.lastSyncedValue ?? {}),
                      uri: (layer as any).uri,
                    }
                  : options?.bindingUpdate ?? binding.canvasValue,
              hasUnsyncedChanges: true,
              lastCanvasEditAt: Date.now(),
              pendingRegenerationPrompt: true,
              origin: 'canvas',
            },
          };

          return {
            ...state,
            layers: nextLayers,
            bindings: nextBindings,
            changeLog: [
              ...state.changeLog,
              {
                layerId,
                bindingId: layer.binding?.bindingId,
                timestamp,
                reason: 'content',
                summary: layer.type === 'text' ? '编辑文本内容' : '替换图像素材',
              },
            ],
          };
        }
      }

      return {
        ...state,
        layers: nextLayers,
        changeLog: [
          ...state.changeLog,
          {
            layerId,
            bindingId: layer.binding?.bindingId,
            timestamp,
            reason: 'content',
            summary: layer.type === 'text' ? '编辑文本内容' : '替换图像素材',
          },
        ],
      };
    });
  },

  setBackground: background => {
    set(state => ({
      ...state,
      background: {
        ...state.background,
        ...background,
      },
    }));
  },

  setPerformanceMode: mode => {
    set(state => ({
      ...state,
      performanceMode: mode,
    }));
  },

  setLowResourceHints: hints => {
    set(state => ({
      ...state,
      lowResourceHints: {
        ...state.lowResourceHints,
        ...hints,
      },
    }));
  },

  recordChange: entry => {
    set(state => ({
      ...state,
      changeLog: [...state.changeLog, entry],
    }));
  },

  updateBindingFromCanvas: (bindingKey, value, summary, options) => {
    set(state => {
      const binding = state.bindings[bindingKey];
      if (!binding) {
        return state;
      }

      const timestamp = options?.timestamp ?? Date.now();
      const nextBindings = {
        ...state.bindings,
        [bindingKey]: {
          ...binding,
          canvasValue: value,
          hasUnsyncedChanges: true,
          lastCanvasEditAt: timestamp,
          lastChangedAt: timestamp,
          origin: 'canvas',
          pendingRegenerationPrompt: true,
        },
      };

      const nextChangeLog =
        summary && summary.length > 0
          ? [
              ...state.changeLog,
              {
                layerId: bindingKey,
                bindingId: bindingKey,
                timestamp,
                reason: 'content',
                summary,
              } as LayerChangeLogEntry,
            ]
          : state.changeLog;

      return {
        ...state,
        bindings: nextBindings,
        changeLog: nextChangeLog,
      };
    });
  },

  markBindingsSynced: (bindingKeys, options) => {
    set(state => {
      const timestamp = options?.timestamp ?? Date.now();
      const keysToUpdate = bindingKeys ?? Object.keys(state.bindings);
      const nextBindings = { ...state.bindings };
      keysToUpdate.forEach(key => {
        const binding = nextBindings[key];
        if (!binding) {
          return;
        }
        nextBindings[key] = {
          ...binding,
          hasUnsyncedChanges: false,
          pendingRegenerationPrompt: false,
          lastChangedAt: timestamp,
          lastFormSyncAt: timestamp,
          lastSyncedValue: binding.canvasValue ?? binding.lastSyncedValue,
        };
      });

      return {
        ...state,
        bindings: nextBindings,
      };
    });
  },

  markAutosave: (saving, error) => {
    set(state => ({
      ...state,
      autosave: {
        ...state.autosave,
        saving,
        error,
      },
    }));
  },

  markAutosaveComplete: timestamp => {
    set(state => ({
      ...state,
      autosave: {
        ...state.autosave,
        saving: false,
        error: undefined,
        lastSavedAt: timestamp,
      },
    }));
  },

  setExportState: exportState => {
    set(state => ({
      ...state,
      exportState,
    }));
  },

  reset: () => {
    set(() => ({
      ...defaultState,
    }));
  },

  createSnapshot: () => {
    const state = get();
    return {
      layers: state.layers.map(cloneLayer),
      background: JSON.parse(JSON.stringify(state.background)),
      prompts: { ...state.prompts },
      generationContext: state.generationContext
        ? { ...state.generationContext }
        : undefined,
      baseImageBase64: state.baseImageBase64,
      uiStateSnapshot: state.uiStateSnapshot
        ? JSON.parse(JSON.stringify(state.uiStateSnapshot))
        : undefined,
      timestamp: Date.now(),
    };
  },

  hydrateFromSnapshot: snapshot => {
    set(state => ({
      ...state,
      layers: snapshot.layers
        ? snapshot.layers.map(cloneLayer)
        : [],
      background: snapshot.background
        ? JSON.parse(JSON.stringify(snapshot.background))
        : createDefaultBackground(),
      prompts: snapshot.prompts ? { ...snapshot.prompts } : DEFAULT_PROMPTS,
      generationContext: snapshot.generationContext,
      baseImageBase64: snapshot.baseImageBase64 ?? null,
      uiStateSnapshot: snapshot.uiStateSnapshot ?? state.uiStateSnapshot,
    }));

    if (snapshot.uiStateSnapshot) {
      get().syncUiState(snapshot.uiStateSnapshot, { source: 'generation', timestamp: snapshot.timestamp });
      get().markBindingsSynced(undefined, { timestamp: snapshot.timestamp });
    }
  },
}));

export const previewStoreSelectors = {
  getBindingValue: (componentId: string, slotId?: string) => {
    const key = createBindingKey(componentId, slotId);
    const { bindings } = usePreviewStore.getState();
    const binding = bindings[key];
    if (!binding) {
      return undefined;
    }
    return binding.canvasValue ?? binding.lastSyncedValue;
  },
  hasUnsyncedBindings: () => {
    const { bindings } = usePreviewStore.getState();
    return Object.values(bindings).some(binding => binding.hasUnsyncedChanges);
  },
  getUnsyncedBindingSummaries: () => {
    const { bindings } = usePreviewStore.getState();
    return Object.values(bindings)
      .filter(binding => binding.hasUnsyncedChanges)
      .map(binding => binding.label ?? binding.bindingId);
  },
};
