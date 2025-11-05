import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ToggleListConfig } from '../../../types/editLayout';

interface ToggleListProps {
  config: ToggleListConfig;
  value?: string[];
  onChange: (value: string[]) => void;
}

const ToggleList: React.FC<ToggleListProps> = ({ config, value = [], onChange }) => {
  const handleToggle = (optionId: string) => {
    const exists = value.includes(optionId);
    const nextValue = exists
      ? value.filter(id => id !== optionId)
      : [...value, optionId];
    onChange(nextValue);
  };

  return (
    <View>
      {config.title ? <Text style={styles.title}>{config.title}</Text> : null}
      <View style={styles.container}>
        {config.options.map(option => {
          const active = value.includes(option.id);
          return (
            <TouchableOpacity
              key={option.id}
              style={[styles.item, active && styles.itemActive]}
              onPress={() => handleToggle(option.id)}
              activeOpacity={0.85}
            >
              <View style={[styles.indicator, active && styles.indicatorActive]} />
              <View style={styles.textWrapper}>
                <Text style={[styles.label, active && styles.labelActive]}>
                  {option.label}
                </Text>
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

export default ToggleList;

const styles = StyleSheet.create({
  title: {
    fontSize: 15,
    fontWeight: '500',
    color: '#2F2F2F',
    marginBottom: 12,
  },
  container: {},
  item: {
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
  itemActive: {
    borderColor: '#7667FA',
    backgroundColor: '#F5F3FF',
  },
  indicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CDCDE0',
    marginRight: 12,
  },
  indicatorActive: {
    borderColor: '#7667FA',
    backgroundColor: '#7667FA',
  },
  textWrapper: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    color: '#3E3E3E',
  },
  labelActive: {
    color: '#5746D6',
    fontWeight: '600',
  },
  description: {
    marginTop: 4,
    fontSize: 12,
    color: '#6D6D6D',
  },
});
