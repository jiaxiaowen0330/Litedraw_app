import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Slider from '@react-native-community/slider';
import { SliderGroupConfig } from '../../../types/editLayout';

interface SliderGroupProps {
  config: SliderGroupConfig;
  value?: Record<string, number>;
  onChange: (value: Record<string, number>) => void;
}

const SliderGroup: React.FC<SliderGroupProps> = ({ config, value = {}, onChange }) => {
  const handleChange = (sliderId: string, sliderValue: number) => {
    onChange({
      ...value,
      [sliderId]: sliderValue,
    });
  };

  return (
    <View>
      {config.title ? <Text style={styles.title}>{config.title}</Text> : null}
      <View style={styles.container}>
        {config.sliders.map(slider => {
          const sliderValue =
            value[slider.id] ??
            slider.defaultValue ??
            slider.min;

          return (
            <View key={slider.id} style={styles.item}>
              <View style={styles.header}>
                <Text style={styles.label}>{slider.label}</Text>
                <Text style={styles.value}>{sliderValue}</Text>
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

export default SliderGroup;

const styles = StyleSheet.create({
  title: {
    fontSize: 15,
    fontWeight: '500',
    color: '#2F2F2F',
    marginBottom: 12,
  },
  container: {},
  item: {
    backgroundColor: '#F8F7FF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  label: {
    fontSize: 14,
    color: '#323232',
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    color: '#7667FA',
    fontWeight: '600',
  },
});
