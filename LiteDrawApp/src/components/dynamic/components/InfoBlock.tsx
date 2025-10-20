import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { InfoBlockConfig } from '../../../types/editLayout';

interface InfoBlockProps {
  config: InfoBlockConfig;
}

const InfoBlock: React.FC<InfoBlockProps> = ({ config }) => {
  return (
    <View style={styles.container}>
      {config.title ? <Text style={styles.title}>{config.title}</Text> : null}
      <Text style={styles.body}>{config.body}</Text>
    </View>
  );
};

export default InfoBlock;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#F5F2FF',
    borderRadius: 12,
    padding: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: '500',
    color: '#2F2F2F',
    marginBottom: 12,
  },
  body: {
    fontSize: 13,
    color: '#4A3E83',
    lineHeight: 18,
  },
});
