import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { RatioSelectorConfig } from '../../../types/editLayout';

interface RatioSelectorProps {
  config: RatioSelectorConfig;
  value?: string;
  onChange: (value: string) => void;
}

const RatioSelector: React.FC<RatioSelectorProps> = ({ config, value, onChange }) => {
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
              <View
                style={[
                  styles.preview,
                  {
                    width: option.width,
                    height: option.height,
                  },
                ]}
              />
              <Text style={[styles.label, selected && styles.labelSelected]}>
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default RatioSelector;

const styles = StyleSheet.create({
  title: {
    fontSize: 15,
    fontWeight: '500',
    color: '#2F2F2F',
    marginBottom: 12,
  },
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  option: {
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
  optionSelected: {
    borderColor: '#7667FA',
    backgroundColor: '#F5F2FF',
  },
  preview: {
    backgroundColor: '#E1E0FF',
    borderRadius: 6,
    marginBottom: 8,
  },
  label: {
    fontSize: 13,
    color: '#3F3F3F',
  },
  labelSelected: {
    color: '#5746D6',
    fontWeight: '600',
  },
});
