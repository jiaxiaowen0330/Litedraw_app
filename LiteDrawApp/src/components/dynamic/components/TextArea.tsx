import React from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { TextAreaConfig } from '../../../types/editLayout';

interface TextAreaProps {
  config: TextAreaConfig;
  value?: string;
  onChange: (value: string) => void;
}

const TextArea: React.FC<TextAreaProps> = ({ config, value = '', onChange }) => {
  const handleChange = (text: string) => {
    if (config.maxLength && text.length > config.maxLength) {
      onChange(text.slice(0, config.maxLength));
      return;
    }
    onChange(text);
  };

  return (
    <View>
      {config.title ? <Text style={styles.title}>{config.title}</Text> : null}
      <TextInput
        style={[styles.textArea, config.autoGrow && styles.textAreaAutoGrow]}
        placeholder={config.placeholder}
        placeholderTextColor="#A0A0A0"
        value={value}
        onChangeText={handleChange}
        multiline
        textAlignVertical="top"
      />
      {config.helpText ? <Text style={styles.help}>{config.helpText}</Text> : null}
    </View>
  );
};

export default TextArea;

const styles = StyleSheet.create({
  title: {
    fontSize: 15,
    fontWeight: '500',
    color: '#2F2F2F',
    marginBottom: 12,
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
  help: {
    marginTop: 6,
    fontSize: 12,
    color: '#757575',
  },
});
