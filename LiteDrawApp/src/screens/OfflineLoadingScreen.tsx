/**
 * 离线加载页面
 * 简化的加载动画，1.5秒后自动跳转到 OfflinePreviewScreen
 * 样式参考 LoadingScreen
 */

import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Animated,
  ActivityIndicator,
} from 'react-native';
import GradientBackground from '../components/GradientBackground';
import PlaybackService from '../services/PlaybackService';

interface OfflineLoadingScreenProps {
  navigation: any;
  route: any;
}

const OfflineLoadingScreen: React.FC<OfflineLoadingScreenProps> = ({
  navigation,
  route,
}) => {
  const [progress, setProgress] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 启动入场动画
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    // 进度条动画
    const totalDuration = 1500; // 1.5 秒
    const intervalTime = 100; // 每 100ms 更新一次
    const totalSteps = totalDuration / intervalTime;
    const increment = 100 / totalSteps;
    
    let currentProgress = 0;
    const interval = setInterval(() => {
      currentProgress += increment;
      
      if (currentProgress >= 100) {
        currentProgress = 100;
        clearInterval(interval);
        
        // 完成后导航到 OfflinePreviewScreen
        setTimeout(() => {
          handleNavigateToPreview();
        }, 300);
      }
      
      setProgress(currentProgress);
      
      // 更新进度条动画
      Animated.timing(progressAnim, {
        toValue: currentProgress,
        duration: intervalTime,
        useNativeDriver: false,
      }).start();
    }, intervalTime);

    return () => clearInterval(interval);
  }, []);

  const handleNavigateToPreview = () => {
    console.log('🎬 [OFFLINE LOADING] Navigating to OfflinePreviewScreen');
    
    try {
      // 从 PlaybackService 获取预览数据
      if (!PlaybackService.hasActiveSession()) {
        console.error('❌ No active playback session');
        navigation.navigate('ChatScreen');
        return;
      }

      const previewData = PlaybackService.getPreviewData();
      
      if (!previewData) {
        console.error('❌ No preview data available');
        navigation.navigate('ChatScreen');
        return;
      }

      // 导航到离线预览页面
      navigation.replace('OfflinePreviewScreen', {
        layers: previewData.layers || [],
        background: previewData.background,
      });
    } catch (error) {
      console.error('❌ Failed to navigate to preview:', error);
      navigation.navigate('ChatScreen');
    }
  };

  return (
    <GradientBackground style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" />

        <View style={styles.content}>
        <Animated.View
          style={[
            styles.loadingContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* 加载图标 */}
          <View style={styles.iconContainer}>
            <ActivityIndicator size="large" color="#7667FA" />
          </View>

          {/* 标题 */}
          <Text style={styles.loadingTitle}>加载中...</Text>
          <Text style={styles.loadingSubtitle}>即将为您呈现精彩内容</Text>

          {/* 进度条 */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <Animated.View
                style={[
                  styles.progressFill,
                  {
                    width: progressAnim.interpolate({
                      inputRange: [0, 100],
                      outputRange: ['0%', '100%'],
                    }),
                  },
                ]}
              />
            </View>
            <Text style={styles.progressText}>
              {Math.round(progress)}%
            </Text>
          </View>
        </Animated.View>

        {/* 装饰元素 */}
        <View style={styles.decorativeContainer}>
          <View style={styles.decorativeCircle1} />
          <View style={styles.decorativeCircle2} />
          <View style={styles.decorativeCircle3} />
        </View>
      </View>
      </SafeAreaView>
    </GradientBackground>
  );
};

// 样式（参考 LoadingScreen）
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  iconContainer: {
    marginBottom: 32,
  },
  loadingTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
    textAlign: 'center',
  },
  loadingSubtitle: {
    fontSize: 15,
    color: '#6B7280',
    marginBottom: 48,
    textAlign: 'center',
  },
  progressContainer: {
    width: '80%',
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 4,
    backgroundColor: '#E5E7EB',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#7667FA',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  decorativeContainer: {
    position: 'absolute',
    bottom: 100,
    left: 0,
    right: 0,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  decorativeCircle1: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#F0ECFF',
    left: '20%',
    top: 20,
    opacity: 0.6,
  },
  decorativeCircle2: {
    position: 'absolute',
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#E0D4FF',
    right: '25%',
    top: 10,
    opacity: 0.4,
  },
  decorativeCircle3: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F8F6FF',
    right: '15%',
    bottom: 20,
    opacity: 0.3,
  },
});

export default OfflineLoadingScreen;

