import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { StableDiffusionPromptPayload } from '../../types/preview';

interface PromptModalProps {
  visible: boolean;
  prompts: StableDiffusionPromptPayload;
  onClose: () => void;
}

const PromptModal: React.FC<PromptModalProps> = ({ visible, prompts, onClose }) => {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop} />
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>生成提示词</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeText}>收起</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollArea} showsVerticalScrollIndicator={false}>
          <View style={styles.promptCard}>
            <Text style={styles.promptLabel}>正向提示词</Text>
            <Text style={styles.promptContent}>{prompts.positive || '暂无正向提示词'}</Text>
          </View>
          <View style={styles.promptCard}>
            <Text style={styles.promptLabel}>负向提示词</Text>
            <Text style={styles.promptContent}>{prompts.negative || '暂无负向提示词'}</Text>
          </View>
          <View style={styles.promptCard}>
            <Text style={styles.promptLabel}>完整输出</Text>
            <Text style={styles.promptContent}>{prompts.raw || '暂无完整输出'}</Text>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  container: {
    marginTop: '20%',
    marginHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 28,
    maxHeight: '70%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#111',
  },
  closeText: {
    fontSize: 15,
    color: '#6A62D2',
  },
  scrollArea: {
    maxHeight: 360,
  },
  promptCard: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#F7F7FB',
    borderRadius: 16,
  },
  promptLabel: {
    fontSize: 13,
    color: '#7A7A8E',
    marginBottom: 6,
  },
  promptContent: {
    fontSize: 14,
    color: '#19192A',
    lineHeight: 20,
  },
});

export default PromptModal;
