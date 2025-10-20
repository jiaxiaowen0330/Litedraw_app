import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ChipGroupConfig } from '../../../types/editLayout';

interface ChipGroupProps {
  config: ChipGroupConfig;
  value?: string[];
  onChange: (value: string[]) => void;
}

const ChipGroup: React.FC<ChipGroupProps> = ({ config, value = [], onChange }) => {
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
      {config.title ? <Text style={styles.title}>{config.title}</Text> : null}
      <View style={styles.group}>
        {config.options.map(option => {
          const selected = value.includes(option.id);
          return (
            <TouchableOpacity
              key={option.id}
              style={[styles.chip, selected && styles.chipSelected]}
              onPress={() => handlePress(option.id)}
              activeOpacity={0.85}
            >
              <Text style={[styles.label, selected && styles.labelSelected]}>
                {option.label}
              </Text>
              {option.description ? (
                <Text style={styles.description}>{option.description}</Text>
              ) : null}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

export default ChipGroup;

const styles = StyleSheet.create({
  title: {
    fontSize: 15,
    fontWeight: '500',
    color: '#2F2F2F',
    marginBottom: 12,
  },
  group: {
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
  label: {
    fontSize: 14,
    color: '#3E3E3E',
  },
  labelSelected: {
    color: '#5746D6',
    fontWeight: '600',
  },
  description: {
    marginTop: 4,
    fontSize: 12,
    color: '#777',
  },
});
