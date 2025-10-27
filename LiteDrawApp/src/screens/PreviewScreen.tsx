import React, { useMemo, useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  SafeAreaView, 
  StatusBar,
  Dimensions,
  Image,
  ScrollView,
} from 'react-native';
import GradientBackground from '../components/GradientBackground';
import GradientButton from '../components/GradientButton';
import { images } from '../assets/images';

const { width, height } = Dimensions.get('window');

interface StableDiffusionPromptPayload {
  positive: string;
  negative: string;
  raw: string;
}

const normalizePromptPayload = (value: unknown): StableDiffusionPromptPayload => {
  if (!value) {
    return { positive: '', negative: '', raw: '' };
  }

  if (typeof value === 'string') {
    return { positive: value, negative: '', raw: value };
  }

  if (typeof value === 'object') {
    const payload = value as Partial<StableDiffusionPromptPayload>;
    return {
      positive: payload.positive ?? payload.raw ?? '',
      negative: payload.negative ?? '',
      raw: payload.raw ?? payload.positive ?? '',
    };
  }

  return { positive: '', negative: '', raw: '' };
};

const PreviewScreen = ({ navigation, route }: any) => {
  const params = route?.params ?? {};
  const promptData: StableDiffusionPromptPayload = useMemo(
    () => normalizePromptPayload(params.stableDiffusionPrompt),
    [params.stableDiffusionPrompt],
  );
  const [showPositivePrompt, setShowPositivePrompt] = useState(true);
  const [showNegativePrompt, setShowNegativePrompt] = useState(false);
  const [showRawPrompt, setShowRawPrompt] = useState(false);
  const hasGeneratedImage = Boolean(params.imageBase64);
  const imageSource = useMemo(
    () =>
      hasGeneratedImage
        ? { uri: `data:image/png;base64,${params.imageBase64}` }
        : images.examples.previewImage,
    [hasGeneratedImage, params.imageBase64],
  );
  const promptAvailable = Boolean(promptData.positive || promptData.raw);
  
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
    navigation.goBack();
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

        <View style={styles.mainContent}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.imageSection}>
              <View style={styles.generatedImage}>
                <Image
                  source={imageSource}
                  style={styles.mainImage}
                  resizeMode="contain"
                />
              </View>
              {!hasGeneratedImage ? (
                <Text style={styles.placeholderHint}>
                  当前展示为示例图片，完成配置后即可生成专属效果图。
                </Text>
              ) : null}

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

            {promptAvailable ? (
              <View style={styles.promptSection}>
                <Text style={styles.sectionHeading}>生成提示词</Text>

                <View style={styles.promptCard}>
                  <TouchableOpacity
                    onPress={() => setShowPositivePrompt(prev => !prev)}
                    style={styles.promptHeader}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.promptTitle}>正向提示词</Text>
                    <Text style={styles.promptToggle}>
                      {showPositivePrompt ? '收起' : '展开'}
                    </Text>
                  </TouchableOpacity>
                  {showPositivePrompt ? (
                    <Text style={styles.promptBody}>
                      {promptData.positive || '暂无正向提示词'}
                    </Text>
                  ) : null}
                </View>

                {promptData.negative ? (
                  <View style={styles.promptCard}>
                    <TouchableOpacity
                      onPress={() => setShowNegativePrompt(prev => !prev)}
                      style={styles.promptHeader}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.promptTitle}>负向提示词</Text>
                      <Text style={styles.promptToggle}>
                        {showNegativePrompt ? '收起' : '展开'}
                      </Text>
                    </TouchableOpacity>
                    {showNegativePrompt ? (
                      <Text style={styles.promptBody}>{promptData.negative}</Text>
                    ) : null}
                  </View>
                ) : null}

                {promptData.raw && promptData.raw !== promptData.positive ? (
                  <View style={styles.promptCard}>
                    <TouchableOpacity
                      onPress={() => setShowRawPrompt(prev => !prev)}
                      style={styles.promptHeader}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.promptTitle}>完整生成输出</Text>
                      <Text style={styles.promptToggle}>
                        {showRawPrompt ? '收起' : '展开'}
                      </Text>
                    </TouchableOpacity>
                    {showRawPrompt ? (
                      <Text style={styles.promptBody}>{promptData.raw}</Text>
                    ) : null}
                  </View>
                ) : null}
              </View>
            ) : null}
          </ScrollView>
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
    paddingBottom: 16,
  },
  scrollContent: {
    paddingBottom: 32,
  },
  imageSection: {
    alignItems: 'center',
    marginTop: 20,
  },
  generatedImage: {
    width: width - 32,
    height: height * 0.5,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#F1F1F5',
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  placeholderHint: {
    marginTop: 12,
    textAlign: 'center',
    fontSize: 13,
    color: '#666',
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
  promptSection: {
    marginTop: 32,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 12,
  },
  promptCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ECECEC',
  },
  promptHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  promptTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111',
  },
  promptToggle: {
    fontSize: 12,
    color: '#6F6F6F',
  },
  promptBody: {
    fontSize: 13,
    color: '#333',
    lineHeight: 20,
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
