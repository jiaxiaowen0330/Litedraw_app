import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  Alert,
} from 'react-native';
import Slider from '@react-native-community/slider';
import {
  ChipGroupConfig,
  ColorPaletteConfig,
  ComponentConfig,
  DynamicLayoutConfig,
  InfoBlockConfig,
  MediaUploaderConfig,
  RatioSelectorConfig,
  SliderGroupConfig,
  TextAreaConfig,
  ToggleListConfig,
} from '../../types/editLayout';

interface DynamicRendererProps {
  config: DynamicLayoutConfig;
  state: Record<string, any>;
  onStateChange: (componentId: string, value: any) => void;
}

const DynamicRenderer: React.FC<DynamicRendererProps> = ({
  config,
  state,
  onStateChange,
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
) => {
  switch (component.type) {
    case 'info':
      return renderInfoBlock(component);
    case 'chip-group':
      return renderChipGroup(component, value || [], onChange);
    case 'color-palette':
      return renderColorPalette(component, value, onChange);
    case 'slider-group':
      return renderSliderGroup(component, value || {}, onChange);
    case 'ratio-selector':
      return renderRatioSelector(component, value, onChange);
    case 'toggle-list':
      return renderToggleList(component, value || [], onChange);
    case 'text-area':
      return renderTextArea(component, value ?? '', onChange);
    case 'media-uploader':
      return renderMediaUploader(component);
    default:
      return null;
  }
};

const renderInfoBlock = (config: InfoBlockConfig) => (
  <View style={styles.infoBlock}>
    {config.title ? <Text style={styles.componentTitle}>{config.title}</Text> : null}
    <Text style={styles.infoText}>{config.body}</Text>
  </View>
);

const renderChipGroup = (
  config: ChipGroupConfig,
  value: string[],
  onChange: (value: string[]) => void,
) => {
  const isMultiple = config.multiple ?? false;

  const handlePress = (optionId: string) => {
    if (isMultiple) {
      const exists = value.includes(optionId);
      const nextValue = exists
        ? value.filter(id => id !== optionId)
        : [...value, optionId];
      onChange(nextValue);
      return;
    }

    const nextValue = value.includes(optionId) ? [] : [optionId];
    onChange(nextValue);
  };

  return (
    <View>
      {config.title ? <Text style={styles.componentTitle}>{config.title}</Text> : null}
      <View style={styles.chipGroup}>
        {config.options.map(option => {
          const selected = value.includes(option.id);
          return (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.chip,
                selected && styles.chipSelected,
              ]}
              onPress={() => handlePress(option.id)}
              activeOpacity={0.85}
            >
              <Text style={[styles.chipLabel, selected && styles.chipLabelSelected]}>
                {option.label}
              </Text>
              {option.description ? (
                <Text style={styles.chipDescription}>{option.description}</Text>
              ) : null}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const renderColorPalette = (
  config: ColorPaletteConfig,
  value: string | undefined,
  onChange: (value: string) => void,
) => {
  const active = value ?? config.defaultOptionId ?? config.options?.[0]?.id;

  return (
    <View>
      {config.title ? <Text style={styles.componentTitle}>{config.title}</Text> : null}
      <View style={styles.paletteContainer}>
        {config.options.map(option => {
          const selected = option.id === active;
          return (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.paletteOption,
                selected && styles.paletteOptionSelected,
              ]}
              onPress={() => onChange(option.id)}
              activeOpacity={0.85}
            >
              <View style={styles.paletteColorRow}>
                {option.colors.map((color, idx) => (
                  <View
                    key={`${option.id}-${idx}`}
                    style={[styles.paletteSwatch, { backgroundColor: color }]}
                  />
                ))}
              </View>
              <View style={styles.paletteLabelRow}>
                <Text style={styles.paletteLabel}>{option.label}</Text>
                {option.description ? (
                  <Text style={styles.paletteDescription}>{option.description}</Text>
                ) : null}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const renderSliderGroup = (
  config: SliderGroupConfig,
  value: Record<string, number>,
  onChange: (value: Record<string, number>) => void,
) => {
  const handleChange = (sliderId: string, sliderValue: number) => {
    onChange({
      ...value,
      [sliderId]: sliderValue,
    });
  };

  return (
    <View>
      {config.title ? <Text style={styles.componentTitle}>{config.title}</Text> : null}
      <View style={styles.sliderGroup}>
        {config.sliders.map(slider => {
          const sliderValue =
            value[slider.id] ??
            slider.defaultValue ??
            slider.min;

          return (
            <View key={slider.id} style={styles.sliderItem}>
              <View style={styles.sliderHeader}>
                <Text style={styles.sliderLabel}>{slider.label}</Text>
                <Text style={styles.sliderValue}>{sliderValue}</Text>
              </View>
              <Slider
                value={sliderValue}
                minimumValue={slider.min}
                maximumValue={slider.max}
                step={slider.step ?? 1}
                onValueChange={val => handleChange(slider.id, Math.round(val))}
                minimumTrackTintColor="#7667FA"
                maximumTrackTintColor="#D9D5FF"
                thumbTintColor="#7667FA"
              />
            </View>
          );
        })}
      </View>
    </View>
  );
};

const renderRatioSelector = (
  config: RatioSelectorConfig,
  value: string | undefined,
  onChange: (value: string) => void,
) => {
  const active = value ?? config.defaultOptionId ?? config.options?.[0]?.id;

  return (
    <View>
      {config.title ? <Text style={styles.componentTitle}>{config.title}</Text> : null}
      <View style={styles.ratioContainer}>
        {config.options.map(option => {
          const selected = option.id === active;
          return (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.ratioOption,
                selected && styles.ratioOptionSelected,
              ]}
              onPress={() => onChange(option.id)}
              activeOpacity={0.85}
            >
              <View
                style={[
                  styles.ratioPreview,
                  {
                    width: option.width,
                    height: option.height,
                  },
                ]}
              />
              <Text style={[styles.ratioLabel, selected && styles.ratioLabelSelected]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const renderToggleList = (
  config: ToggleListConfig,
  value: string[],
  onChange: (value: string[]) => void,
) => {
  const handleToggle = (optionId: string) => {
    const exists = value.includes(optionId);
    const nextValue = exists
      ? value.filter(id => id !== optionId)
      : [...value, optionId];
    onChange(nextValue);
  };

  return (
    <View>
      {config.title ? <Text style={styles.componentTitle}>{config.title}</Text> : null}
      <View style={styles.toggleList}>
        {config.options.map(option => {
          const active = value.includes(option.id);
          return (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.toggleItem,
                active && styles.toggleItemActive,
              ]}
              onPress={() => handleToggle(option.id)}
              activeOpacity={0.85}
            >
              <View style={[styles.toggleIndicator, active && styles.toggleIndicatorActive]} />
              <View style={styles.toggleTextWrapper}>
                <Text style={[styles.toggleLabel, active && styles.toggleLabelActive]}>
                  {option.label}
                </Text>
                {option.description ? (
                  <Text style={styles.toggleDescription}>{option.description}</Text>
                ) : null}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const renderTextArea = (
  config: TextAreaConfig,
  value: string,
  onChange: (value: string) => void,
) => {
  return (
    <View>
      {config.title ? <Text style={styles.componentTitle}>{config.title}</Text> : null}
      <TextInput
        style={[
          styles.textArea,
          config.autoGrow && styles.textAreaAutoGrow,
        ]}
        placeholder={config.placeholder}
        placeholderTextColor="#A0A0A0"
        value={value}
        onChangeText={text => {
          if (config.maxLength && text.length > config.maxLength) {
            onChange(text.slice(0, config.maxLength));
          } else {
            onChange(text);
          }
        }}
        multiline
        textAlignVertical="top"
      />
      {config.helpText ? (
        <Text style={styles.textAreaHelp}>{config.helpText}</Text>
      ) : null}
    </View>
  );
};

const renderMediaUploader = (config: MediaUploaderConfig) => {
  const handleUpload = () => {
    Alert.alert('功能开发中', '素材上传功能将与服务器联调后开放。');
  };

  return (
    <View>
      {config.title ? <Text style={styles.componentTitle}>{config.title}</Text> : null}
      {config.description ? (
        <Text style={styles.mediaDescription}>{config.description}</Text>
      ) : null}
      <TouchableOpacity style={styles.uploadButton} onPress={handleUpload} activeOpacity={0.85}>
        <Text style={styles.uploadButtonText}>
          {config.allowMultiple ? '上传多个参考素材' : '上传参考素材'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {},
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 24,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F1F1F',
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 13,
    color: '#5B5B5B',
    lineHeight: 18,
  },
  componentContainer: {
    marginBottom: 20,
  },
  componentTitle: {
    fontSize: 15,
    fontWeight: '500',
    color: '#2F2F2F',
    marginBottom: 12,
  },
  infoBlock: {
    backgroundColor: '#F5F2FF',
    borderRadius: 12,
    padding: 12,
  },
  infoText: {
    fontSize: 13,
    color: '#4A3E83',
    lineHeight: 18,
  },
  chipGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -5,
  },
  chip: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#D7D7D7',
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginHorizontal: 5,
    marginBottom: 10,
  },
  chipSelected: {
    backgroundColor: '#F0ECFF',
    borderColor: '#7667FA',
  },
  chipLabel: {
    fontSize: 14,
    color: '#3E3E3E',
  },
  chipLabelSelected: {
    color: '#5746D6',
    fontWeight: '600',
  },
  chipDescription: {
    marginTop: 4,
    fontSize: 12,
    color: '#777',
  },
  paletteContainer: {},
  paletteOption: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E6E6E6',
    padding: 12,
    backgroundColor: '#FAFAFF',
    marginBottom: 12,
  },
  paletteOptionSelected: {
    borderColor: '#7667FA',
    backgroundColor: '#F3F1FF',
  },
  paletteColorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  paletteSwatch: {
    flex: 1,
    height: 36,
    borderRadius: 8,
    marginHorizontal: 2,
  },
  paletteLabelRow: {
    gap: 4,
  } as any,
  paletteLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2F2F2F',
  },
  paletteDescription: {
    fontSize: 12,
    color: '#6B6B6B',
    lineHeight: 17,
  },
  sliderGroup: {},
  sliderItem: {
    backgroundColor: '#F8F7FF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  sliderLabel: {
    fontSize: 14,
    color: '#323232',
    fontWeight: '500',
  },
  sliderValue: {
    fontSize: 14,
    color: '#7667FA',
    fontWeight: '600',
  },
  ratioContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  ratioOption: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 6,
    marginBottom: 12,
  },
  ratioOptionSelected: {
    borderColor: '#7667FA',
    backgroundColor: '#F5F2FF',
  },
  ratioPreview: {
    backgroundColor: '#E1E0FF',
    borderRadius: 6,
    marginBottom: 8,
  },
  ratioLabel: {
    fontSize: 13,
    color: '#3F3F3F',
  },
  ratioLabelSelected: {
    color: '#5746D6',
    fontWeight: '600',
  },
  toggleList: {},
  toggleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E1E1E1',
    paddingVertical: 12,
    paddingHorizontal: 14,
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
  },
  toggleItemActive: {
    borderColor: '#7667FA',
    backgroundColor: '#F5F3FF',
  },
  toggleIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CDCDE0',
    marginRight: 12,
  },
  toggleIndicatorActive: {
    borderColor: '#7667FA',
    backgroundColor: '#7667FA',
  },
  toggleTextWrapper: {
    flex: 1,
  },
  toggleLabel: {
    fontSize: 14,
    color: '#3E3E3E',
  },
  toggleLabelActive: {
    color: '#5746D6',
    fontWeight: '600',
  },
  toggleDescription: {
    marginTop: 4,
    fontSize: 12,
    color: '#6D6D6D',
  },
  textArea: {
    backgroundColor: '#F8F8FB',
    borderRadius: 12,
    padding: 12,
    minHeight: 84,
    fontSize: 14,
    color: '#2F2F2F',
  },
  textAreaAutoGrow: {
    minHeight: 120,
  },
  textAreaHelp: {
    marginTop: 6,
    fontSize: 12,
    color: '#757575',
  },
  mediaDescription: {
    fontSize: 12,
    color: '#6B6B6B',
    marginBottom: 12,
  },
  uploadButton: {
    borderRadius: 12,
    backgroundColor: '#ECE9FF',
    paddingVertical: 14,
    alignItems: 'center',
  },
  uploadButtonText: {
    fontSize: 14,
    color: '#5746D6',
    fontWeight: '600',
  },
});
