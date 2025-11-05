import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import GradientButton from '../GradientButton';

interface BottomToolbarProps {
  onRegenerate: () => void;
  onExport: () => void;
  onToggleLayers: () => void;
  onTogglePrompts: () => void;
  onToggleBackground: () => void;
  disableRegenerate?: boolean;
  hasUnsyncedChanges: boolean;
}

const BottomToolbar: React.FC<BottomToolbarProps> = ({
  onRegenerate,
  onExport,
  onToggleLayers,
  onTogglePrompts,
  onToggleBackground,
  disableRegenerate,
  hasUnsyncedChanges,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.secondaryActions}>
        <TouchableOpacity onPress={onToggleLayers} style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>图层</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onTogglePrompts} style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>提示词</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onToggleBackground} style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>背景</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onExport} style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>导出</Text>
        </TouchableOpacity>
      </View>
      <GradientButton
        onPress={onRegenerate}
        disabled={disableRegenerate}
        style={[styles.primaryButton, hasUnsyncedChanges && styles.primaryButtonWarning]}
      >
        <Text style={styles.primaryButtonText}>
          {hasUnsyncedChanges ? '重新生成（有改动）' : '重新生成'}
        </Text>
      </GradientButton>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingBottom: 28,
    paddingTop: 12,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  secondaryActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  secondaryButton: {
    flex: 1,
    paddingVertical: 10,
    marginHorizontal: 4,
    backgroundColor: '#EFEFFD',
    borderRadius: 14,
    alignItems: 'center',
  },
  secondaryText: {
    fontSize: 13,
    color: '#4F47C8',
  },
  primaryButton: {
    borderRadius: 16,
    paddingVertical: 14,
  },
  primaryButtonWarning: {
    shadowColor: '#F37335',
    shadowOpacity: 0.32,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default BottomToolbar;
