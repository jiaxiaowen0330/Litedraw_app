import React from 'react';
import { View, Text } from 'react-native';
import { ComponentConfig, DynamicLayoutConfig } from '../../types/editLayout';
import { dynamicRendererStyles as styles } from './DynamicRenderer.styles';
import InfoBlock from './components/InfoBlock';
import ChipGroup from './components/ChipGroup';
import ColorPalette from './components/ColorPalette';
import SliderGroup from './components/SliderGroup';
import RatioSelector from './components/RatioSelector';
import ToggleList from './components/ToggleList';
import TextArea from './components/TextArea';
import MediaUploader from './components/MediaUploader';

interface DynamicRendererProps {
  config: DynamicLayoutConfig;
  state: Record<string, any>;
  onStateChange: (componentId: string, value: any) => void;
  onSlotClick?: (slotId: string, componentId: string) => void;  // 点击插槽回调
  onGenerateAll?: (componentId: string) => void;  // 🔥 一键生成回调
  generatingMaterialIds?: Set<string>;  // 🔥 正在生成的素材ID集合
}

const DynamicRenderer: React.FC<DynamicRendererProps> = ({
  config,
  state,
  onStateChange,
  onSlotClick,
  onGenerateAll,
  generatingMaterialIds,
}) => {
  return (
    <View style={styles.wrapper}>
      {config.sections.map(section => (
        <View key={section.id} style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {section.description ? (
              <Text style={styles.sectionDescription}>{section.description}</Text>
            ) : null}
          </View>

          {section.components.map(component => (
            <View key={component.id} style={styles.componentContainer}>
              {renderComponent(
                component,
                state[component.id],
                value => onStateChange(component.id, value),
                onSlotClick,
                onGenerateAll,  // 🔥 传递一键生成回调
                generatingMaterialIds,  // 🔥 传递生成状态
              )}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
};

export default DynamicRenderer;

const renderComponent = (
  component: ComponentConfig,
  value: any,
  onChange: (value: any) => void,
  onSlotClick?: (slotId: string, componentId: string) => void,
  onGenerateAll?: (componentId: string) => void,
  generatingMaterialIds?: Set<string>,
) => {
  switch (component.type) {
    case 'info':
      return <InfoBlock config={component} />;
    case 'chip-group':
      return (
        <ChipGroup
          config={component}
          value={value ?? []}
          onChange={onChange}
        />
      );
    case 'color-palette':
      return (
        <ColorPalette
          config={component}
          value={value}
          onChange={onChange}
        />
      );
    case 'slider-group':
      return (
        <SliderGroup
          config={component}
          value={value ?? {}}
          onChange={onChange}
        />
      );
    case 'ratio-selector':
      return (
        <RatioSelector
          config={component}
          value={value}
          onChange={onChange}
        />
      );
    case 'toggle-list':
      return (
        <ToggleList
          config={component}
          value={value ?? []}
          onChange={onChange}
        />
      );
    case 'text-area':
      return (
        <TextArea
          config={component}
          value={value ?? ''}
          onChange={onChange}
        />
      );
    case 'media-uploader':
      return (
        <MediaUploader
          config={component}
          value={value ?? []}
          onChange={onChange}
          onSlotClick={onSlotClick ? (slotId) => onSlotClick(slotId, component.id) : undefined}
          onGenerateAll={onGenerateAll ? () => onGenerateAll(component.id) : undefined}
          generatingMaterialIds={generatingMaterialIds}  // 🔥 传递生成状态
        />
      );
    default:
      return null;
  }
};
