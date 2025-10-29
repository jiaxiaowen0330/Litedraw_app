import { ImageSourcePropType } from 'react-native';

export interface DynamicLayoutConfig {
  meta?: {
    summary?: string;
    promptSeed?: string;
    sourcePrompt?: string;
  };
  sections: SectionConfig[];
}

export interface SectionConfig {
  id: string;
  title: string;
  description?: string;
  components: ComponentConfig[];
}

export type ComponentConfig =
  | InfoBlockConfig
  | ChipGroupConfig
  | ColorPaletteConfig
  | SliderGroupConfig
  | RatioSelectorConfig
  | ToggleListConfig
  | TextAreaConfig
  | MediaUploaderConfig;

export interface BaseComponentConfig {
  id: string;
  type: ComponentConfig['type'];
  title?: string;
  helpText?: string;
}

export interface InfoBlockConfig extends BaseComponentConfig {
  type: 'info';
  body: string;
  icon?: string;
}

export interface ChipGroupConfig extends BaseComponentConfig {
  type: 'chip-group';
  multiple?: boolean;
  options: Array<{
    id: string;
    label: string;
    description?: string;
  }>;
  defaultValue?: string[];
}

export interface ColorPaletteConfig extends BaseComponentConfig {
  type: 'color-palette';
  options: Array<{
    id: string;
    label: string;
    description?: string;
    colors: string[];
  }>;
  defaultOptionId?: string;
}

export interface SliderGroupConfig extends BaseComponentConfig {
  type: 'slider-group';
  sliders: Array<{
    id: string;
    label: string;
    min: number;
    max: number;
    step?: number;
    defaultValue?: number;
  }>;
}

export interface RatioSelectorConfig extends BaseComponentConfig {
  type: 'ratio-selector';
  options: Array<{
    id: string;
    label: string;
    width: number;
    height: number;
  }>;
  defaultOptionId?: string;
}

export interface ToggleListConfig extends BaseComponentConfig {
  type: 'toggle-list';
  options: Array<{
    id: string;
    label: string;
    icon?: string;
    description?: string;
    defaultActive?: boolean;
  }>;
}

export interface TextAreaConfig extends BaseComponentConfig {
  type: 'text-area';
  placeholder?: string;
  defaultValue?: string;
  maxLength?: number;
  autoGrow?: boolean;
}

export interface MediaUploaderSlotConfig {
  id: string;
  label: string;
  description?: string;
  placeholderImage?: ImageSourcePropType;
  defaultEnabled?: boolean;
  defaultUri?: string;
  removable?: boolean;
}

export interface MediaUploaderSlotState {
  id: string;
  label: string;
  enabled: boolean;
  uri?: string | null;
  custom?: boolean;
  metadata?: {
    fileName?: string;
    width?: number;
    height?: number;
    mimeType?: string;
    source?: 'device' | 'default' | 'generated';
    timestamp?: number;
  };
}

export interface MediaUploaderConfig extends BaseComponentConfig {
  type: 'media-uploader';
  description?: string;
  allowMultiple?: boolean;
  slots: MediaUploaderSlotConfig[];
  uploadToggleLabel?: string;
  placeholderLabel?: string;
  addButtonLabel?: string;
}
