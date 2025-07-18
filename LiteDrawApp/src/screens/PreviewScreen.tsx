import React from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  SafeAreaView, 
  StatusBar,
  Dimensions,
  Image
} from 'react-native';
import GradientBackground from '../components/GradientBackground';
import GradientButton from '../components/GradientButton';
import { images } from '../assets/images';

const { width, height } = Dimensions.get('window');

const PreviewScreen = ({ navigation }: any) => {
  
  const handleKuangxuan = () => {
    console.log('框选物体');
  };

  const handleTuodong = () => {
    console.log('拖动位置');
  };

  const handleLayers = () => {
    console.log('图层');
  };

  const handleEdit = () => {
    console.log('修改文字');
  };

  const handleRegenerate = () => {
    console.log('重新生成');
  };

  return (
    <GradientBackground style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#F1F0FF" />
        
        {/* 导航栏 */}
        <View style={styles.navigationBar}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Image source={images.icons.back} style={styles.backIcon} />
          </TouchableOpacity>
          <Text style={styles.navTitle}>预览页面</Text>
          <TouchableOpacity>
            <Image source={images.icons.profile} style={styles.profileIcon} />
          </TouchableOpacity>
        </View>

        {/* 主要内容区域 */}
        <View style={styles.mainContent}>
        
        {/* 生成的图片展示区域 */}
        <View style={styles.imageContainer}>
          <View style={styles.imageWithActions}>
            <View style={styles.generatedImage}>
              <Image 
                source={images.examples.previewImage} 
                style={styles.mainImage}
                resizeMode="contain"
              />
            </View>
            
            {/* 底部功能按钮 - 紧贴图片下方靠右 */}
            <View style={styles.bottomActions}>
              <TouchableOpacity onPress={handleKuangxuan}>
                <Image source={images.icons.kuangxuan} style={styles.actionIcon} />
              </TouchableOpacity>
              
              <TouchableOpacity onPress={handleTuodong}>
                <Image source={images.icons.tuodong} style={styles.actionIcon} />
              </TouchableOpacity>
              
              <TouchableOpacity onPress={handleLayers}>
                <Image source={images.icons.layer} style={styles.actionIcon} />
              </TouchableOpacity>
              
              <TouchableOpacity onPress={handleEdit}>
                <Image source={images.icons.edit} style={styles.actionIcon} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        </View>

        {/* 底部重新生成按钮 */}
        <View style={styles.bottomButtonContainer}>
          <GradientButton onPress={handleRegenerate} style={styles.regenerateButton}>
            <View style={styles.buttonContent}>
              <Image source={images.icons.regenerate} style={styles.regenerateIcon} />
              <Text style={styles.regenerateButtonText}>重新生成</Text>
            </View>
          </GradientButton>
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  navigationBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 20,
  },
  backIcon: {
    width: 24,
    height: 24,
    tintColor: '#000',
  },
  navTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
  },
  profileIcon: {
    width: 24,
    height: 24,
    tintColor: '#000',
    opacity: 0.6,
  },
  mainContent: {
    flex: 1,
    paddingHorizontal: 16,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  generatedImage: {
    width: width - 32,
    height: height * 0.5,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  imageWithActions: {
    alignItems: 'center',
  },
  bottomActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    width: width - 32,
    paddingTop: 8,
    paddingRight: 0,
    gap: 16,
  },
  actionIcon: {
    width: 32,
    height: 32,
  },
  bottomButtonContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 34,
  },
  regenerateButton: {
    // GradientButton 组件样式由组件内部处理
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  regenerateIcon: {
    width: 20,
    height: 20,
    tintColor: '#fff',
    marginRight: 8,
  },
  regenerateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default PreviewScreen;