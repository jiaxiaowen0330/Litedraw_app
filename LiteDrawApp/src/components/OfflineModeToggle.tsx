import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useAppConfig } from '../context/AppConfigContext';

interface OfflineModeToggleProps {
  style?: any;
}

/**
 * 离线模式开关组件
 * 显示当前模式状态，点击切换
 */
const OfflineModeToggle: React.FC<OfflineModeToggleProps> = ({ style }) => {
  const { offlineMode, setOfflineMode } = useAppConfig();

  const handleToggle = () => {
    setOfflineMode(!offlineMode);
    console.log(`🔄 Switched to ${!offlineMode ? 'OFFLINE' : 'ONLINE'} mode`);
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        offlineMode ? styles.containerOffline : styles.containerOnline,
        style,
      ]}
      onPress={handleToggle}
      activeOpacity={0.7}
    >
      <View style={[
        styles.indicator,
        offlineMode ? styles.indicatorOffline : styles.indicatorOnline,
      ]} />
      <Text style={[
        styles.text,
        offlineMode ? styles.textOffline : styles.textOnline,
      ]}>
        {offlineMode ? '离线' : '在线'}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  containerOnline: {
    backgroundColor: '#E8F5F0',
    borderColor: '#4CAF50',
  },
  containerOffline: {
    backgroundColor: '#FFF4E6',
    borderColor: '#FF9800',
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  indicatorOnline: {
    backgroundColor: '#4CAF50',
  },
  indicatorOffline: {
    backgroundColor: '#FF9800',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
  textOnline: {
    color: '#2E7D52',
  },
  textOffline: {
    color: '#E65100',
  },
});

export default OfflineModeToggle;

