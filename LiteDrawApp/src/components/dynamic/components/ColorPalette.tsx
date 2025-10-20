import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ColorPaletteConfig } from '../../../types/editLayout';

interface ColorPaletteProps {
  config: ColorPaletteConfig;
  value?: string;
  onChange: (value: string) => void;
}

const ColorPalette: React.FC<ColorPaletteProps> = ({ config, value, onChange }) => {
  const active = value ?? config.defaultOptionId ?? config.options?.[0]?.id;

  return (
    <View>
      {config.title ? <Text style={styles.title}>{config.title}</Text> : null}
      <View style={styles.container}>
        {config.options.map(option => {
          const selected = option.id === active;
          return (
            <TouchableOpacity
              key={option.id}
              style={[styles.option, selected && styles.optionSelected]}
              onPress={() => onChange(option.id)}
              activeOpacity={0.85}
            >
              <View style={styles.colorRow}>
                {option.colors.map((color, idx) => (
                  <View
                    key={`${option.id}-${idx}`}
                    style={[styles.swatch, { backgroundColor: color }]}
                  />
                ))}
              </View>
              <View style={styles.labelRow}>
                <Text style={styles.label}>{option.label}</Text>
                {option.description ? (
                  <Text style={styles.description}>{option.description}</Text>
                ) : null}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default ColorPalette;

const styles = StyleSheet.create({
  title: {
    fontSize: 15,
    fontWeight: '500',
    color: '#2F2F2F',
    marginBottom: 12,
  },
  container: {},
  option: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E6E6E6',
    padding: 12,
    backgroundColor: '#FAFAFF',
    marginBottom: 12,
  },
  optionSelected: {
    borderColor: '#7667FA',
    backgroundColor: '#F3F1FF',
  },
  colorRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  swatch: {
    flex: 1,
    height: 36,
    borderRadius: 8,
    marginHorizontal: 2,
  },
  labelRow: {
    gap: 4,
  } as any,
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2F2F2F',
  },
  description: {
    fontSize: 12,
    color: '#6B6B6B',
    lineHeight: 17,
  },
});
