import React from 'react';
import { View, StyleSheet } from 'react-native';

interface GradientBackgroundProps {
  children: React.ReactNode;
  style?: any;
}

const GradientBackground: React.FC<GradientBackgroundProps> = ({ children, style }) => {
  return (
    <View style={[styles.container, style]}>
      {/* 多层渐变背景 - 创建平滑的线性渐变效果 */}
      <View style={styles.gradientBase} />
      <View style={styles.gradientLayer1} />
      <View style={styles.gradientLayer2} />
      <View style={styles.gradientLayer3} />
      <View style={styles.gradientLayer4} />
      <View style={styles.gradientLayer5} />
      <View style={styles.gradientLayer6} />
      <View style={styles.gradientLayer7} />
      <View style={styles.gradientLayer8} />
      <View style={styles.gradientLayer9} />
      <View style={styles.gradientLayer10} />
      
      {/* 内容层 */}
      <View style={styles.contentLayer}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  gradientBase: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F1F0FF',
  },
  gradientLayer1: {
    position: 'absolute',
    top: '10%',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F2F1FF',
    opacity: 0.9,
  },
  gradientLayer2: {
    position: 'absolute',
    top: '20%',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F3F2FF',
    opacity: 0.8,
  },
  gradientLayer3: {
    position: 'absolute',
    top: '30%',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F4F3FF',
    opacity: 0.7,
  },
  gradientLayer4: {
    position: 'absolute',
    top: '40%',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F5F4FF',
    opacity: 0.6,
  },
  gradientLayer5: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F6F5FF',
    opacity: 0.5,
  },
  gradientLayer6: {
    position: 'absolute',
    top: '60%',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F7F6FF',
    opacity: 0.4,
  },
  gradientLayer7: {
    position: 'absolute',
    top: '70%',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F9F7FF',
    opacity: 0.3,
  },
  gradientLayer8: {
    position: 'absolute',
    top: '80%',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FBF9F9',
    opacity: 0.2,
  },
  gradientLayer9: {
    position: 'absolute',
    top: '90%',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FCF9F9',
    opacity: 0.1,
  },
  gradientLayer10: {
    position: 'absolute',
    top: '95%',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#FDF8F8',
    opacity: 0.05,
  },
  contentLayer: {
    flex: 1,
    zIndex: 1,
  },
});

export default GradientBackground;