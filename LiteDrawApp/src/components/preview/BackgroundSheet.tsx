import React, { useState, useEffect } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Slider from '@react-native-community/slider';
import { PreviewBackgroundSettings } from '../../types/preview';

interface BackgroundSheetProps {
  visible: boolean;
  background: PreviewBackgroundSettings;
  onClose: () => void;
  onChange: (nextBackground: Partial<PreviewBackgroundSettings>) => void;
  onReset: () => void;
  onPickImage: () => void;
  onUseGenerated?: () => void;
  canUseGenerated?: boolean;
}

const BackgroundSheet: React.FC<BackgroundSheetProps> = ({
  visible,
  background,
  onClose,
  onChange,
  onReset,
  onPickImage,
  onUseGenerated,
  canUseGenerated = false,
}) => {
  const [opacity, setOpacity] = useState(background.opacity);

  useEffect(() => {
    setOpacity(background.opacity);
  }, [background.opacity, visible]);

  const handleFitMode = (mode: PreviewBackgroundSettings['fitMode']) => {
    onChange({ fitMode: mode });
  };

  const handleConfirmOpacity = (value: number) => {
    setOpacity(value);
    onChange({ opacity: value });
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop} />
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>背景设置</Text>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeText}>完成</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>背景素材</Text>
          <View style={styles.assetRow}>
            <TouchableOpacity style={styles.assetButton} onPress={onPickImage}>
              <Text style={styles.assetButtonText}>从相册选择</Text>
            </TouchableOpacity>
            {canUseGenerated && onUseGenerated ? (
              <TouchableOpacity style={styles.assetButton} onPress={onUseGenerated}>
                <Text style={styles.assetButtonText}>使用生成图片</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>适应模式</Text>
          <View style={styles.modeRow}>
            <TouchableOpacity
              style={[
                styles.modeButton,
                background.fitMode === 'cover' && styles.modeButtonActive,
              ]}
              onPress={() => handleFitMode('cover')}
            >
              <Text
                style={[
                  styles.modeButtonText,
                  background.fitMode === 'cover' && styles.modeButtonTextActive,
                ]}
              >
                充满画布
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.modeButton,
                background.fitMode === 'contain' && styles.modeButtonActive,
              ]}
              onPress={() => handleFitMode('contain')}
            >
              <Text
                style={[
                  styles.modeButtonText,
                  background.fitMode === 'contain' && styles.modeButtonTextActive,
                ]}
              >
                保持比例
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionLabel}>透明度</Text>
          <View style={styles.opacityRow}>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={1}
              step={0.05}
              value={opacity}
              minimumTrackTintColor="#5A45DD"
              maximumTrackTintColor="#D9D4FF"
              onSlidingComplete={handleConfirmOpacity}
            />
            <Text style={styles.opacityValue}>{Math.round(opacity * 100)}%</Text>
          </View>
        </View>

        <TouchableOpacity onPress={onReset} style={styles.resetButton}>
          <Text style={styles.resetText}>恢复默认背景</Text>
        </TouchableOpacity>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 36,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#12121D',
  },
  closeText: {
    fontSize: 15,
    color: '#6A62D2',
  },
  section: {
    marginBottom: 20,
  },
  sectionLabel: {
    fontSize: 14,
    color: '#5F5F6A',
    marginBottom: 12,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  assetRow: {
    flexDirection: 'row',
    gap: 12,
  },
  assetButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#EEECFF',
    alignItems: 'center',
  },
  assetButtonText: {
    fontSize: 13,
    color: '#4C41C3',
  },
  modeButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#F3F3FB',
    alignItems: 'center',
  },
  modeButtonActive: {
    backgroundColor: '#DFDAFF',
  },
  modeButtonText: {
    fontSize: 13,
    color: '#4D4D5D',
  },
  modeButtonTextActive: {
    color: '#3D33C6',
  },
  opacityRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  slider: {
    flex: 1,
  },
  opacityValue: {
    marginLeft: 12,
    fontSize: 13,
    color: '#4A4A55',
  },
  resetButton: {
    marginTop: 8,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: '#FCEEEE',
    alignItems: 'center',
  },
  resetText: {
    color: '#D04C4C',
    fontSize: 14,
  },
});

export default BackgroundSheet;
