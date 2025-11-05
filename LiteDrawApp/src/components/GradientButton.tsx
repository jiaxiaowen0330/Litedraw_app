import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { useResponsiveLayout } from '../hooks/useResponsiveLayout';

interface GradientButtonProps {
  onPress: () => void;
  children: React.ReactNode;
  style?: any;
  disabled?: boolean;
}

const GradientButton: React.FC<GradientButtonProps> = ({
  onPress,
  children,
  style,
  disabled = false,
}) => {
  const { isTablet } = useResponsiveLayout();

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[styles.button, style, disabled && styles.buttonDisabled]}
      activeOpacity={disabled ? 1 : undefined}
    >
      <View style={[
        styles.container,
        isTablet && styles.containerTablet,
      ]}>
        <Svg height="100%" width="100%" style={styles.svg}>
          <Defs>
            <LinearGradient id="gradient" x1="20%" y1="20%" x2="100%" y2="90%">
              <Stop offset="3.75%" stopColor="#D6B6F6" />
              <Stop offset="100%" stopColor="#5DA3FF" />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill="url(#gradient)" rx="18" ry="18" />
        </Svg>
        <View style={styles.content}>
          {children}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: 18,
    overflow: 'hidden',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  container: {
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  svg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 18,
  },
  content: {
    zIndex: 1,
    paddingVertical: 8,
  },
  // 🔥 平板专用样式
  containerTablet: {
    height: 56,
  },
});

export default GradientButton;
