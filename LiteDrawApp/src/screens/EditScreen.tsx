import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  StyleSheet, 
  SafeAreaView, 
  StatusBar,
  Image,
  TextInput
} from 'react-native';
import Slider from '@react-native-community/slider';
import GradientBackground from '../components/GradientBackground';
import GradientButton from '../components/GradientButton';
import { images } from '../assets/images';

const EditScreen = ({ navigation }: any) => {
  const [selectedColorScheme, setSelectedColorScheme] = useState(0);
  const [activeCards, setActiveCards] = useState({
    subject: true,
    element: true,
    reference: true
  });
  const [styleValues, setStyleValues] = useState({
    realism: 6,
    cinematic: 4,
    futuristic: 4
  });
  const [textConfig, setTextConfig] = useState({
    text: '',
    selectedOptions: ['custom']
  });
  const [selectedRatio, setSelectedRatio] = useState('3:4');

  // 配色方案数据
  const colorSchemes = [
    { id: 0, name: '美拉德色系', colors: ['#F4E4BC', '#E8A87C', '#C27D3A', '#8B4513'] },
    { id: 1, name: '清新色系', colors: ['#7DD3C0', '#52C4A0', '#A8E6CF', '#88B8A3'] },
    { id: 2, name: '温暖色系', colors: ['#F7DC6F', '#F4D03F', '#F8C471', '#F1948A'] },
    { id: 3, name: '夏日清凉感', colors: ['#8E7CC3', '#9B8EC9', '#AEB6D4', '#D6E5F0'] },
  ];


  // 文字配置选项数据
  const textOptions = [
    { id: 'handwriting', label: '手写体', category: 'font' },
    { id: 'bold', label: '黑体', category: 'font' },
    { id: 'custom', label: '自定义', category: 'font' },
    { id: 'lowercase', label: '文字置于左下角', category: 'position' },
    { id: 'center', label: '居中', category: 'position' },
    { id: 'bubble', label: '悬浮气泡', category: 'style' }
  ];

  // 尺寸比例数据
  const ratios = [
    { id: '1:1', label: '1:1', width: 40, height: 40 },
    { id: '3:4', label: '3:4', width: 32, height: 42 },
    { id: '1:2', label: '1:2', width: 24, height: 48 },
    { id: '4:3', label: '4:3', width: 42, height: 32 },
    { id: '2:1', label: '2:1', width: 48, height: 24 }
  ];


  const toggleCard = (cardType: 'subject' | 'element' | 'reference') => {
    setActiveCards(prev => ({
      ...prev,
      [cardType]: !prev[cardType]
    }));
  };

  const handleSliderChange = (key: 'realism' | 'cinematic' | 'futuristic', value: number) => {
    setStyleValues(prev => ({
      ...prev,
      [key]: Math.round(value)
    }));
  };

  const handleTextOptionToggle = (optionId: string, category: string) => {
    setTextConfig(prev => {
      let newSelectedOptions;
      
      // 如果是字体类别，只能选择一个
      if (category === 'font') {
        const filtered = prev.selectedOptions.filter(id => {
          const option = textOptions.find(opt => opt.id === id);
          return option && option.category !== 'font';
        });
        newSelectedOptions = [...filtered, optionId];
      } else {
        // 其他类别可以多选
        if (prev.selectedOptions.includes(optionId)) {
          newSelectedOptions = prev.selectedOptions.filter(id => id !== optionId);
        } else {
          newSelectedOptions = [...prev.selectedOptions, optionId];
        }
      }
      
      return {
        ...prev,
        selectedOptions: newSelectedOptions
      };
    });
  };

  const handleGenerate = () => {
    // 生成逻辑
    console.log('生成图片');
    navigation.navigate('LoadingScreen', { destination: 'PreviewScreen', duration: 3000 });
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
          <Text style={styles.navTitle}>编辑页面</Text>
          <TouchableOpacity>
            <Image source={images.icons.profile} style={styles.profileIcon} />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* 参考图区域 */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>参考图</Text>
          <View style={styles.referenceImageContainer}>
            <TouchableOpacity style={styles.uploadButton}>
              <Image source={images.icons.upload} style={styles.uploadIcon} />
              <Text style={styles.uploadText}>上传参考图</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 构成元素 */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderWithIcon}>
            <Text style={styles.sectionTitle}>构成元素</Text>
            <TouchableOpacity style={styles.sectionResetButton}>
              <Image source={images.icons.reset2} style={styles.resetIcon} />
            </TouchableOpacity>
          </View>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.compositionScrollView}>
            <View style={styles.compositionContainer}>
              {/* 主体卡片 */}
              <View style={[styles.compositionCard, { backgroundColor: activeCards.subject ? '#F3F1FF' : '#F8F9FA' }, !activeCards.subject && styles.compositionCardInactive]}>
                <View style={styles.compositionHeader}>
                  <TouchableOpacity 
                    style={[styles.toggleSwitch, activeCards.subject && styles.toggleActive]}
                    onPress={() => toggleCard('subject')}
                  >
                    <View style={[styles.toggleCircle, activeCards.subject && styles.toggleCircleActive]} />
                    <View style={[styles.toggleDot, activeCards.subject && styles.toggleDotActive]} />
                  </TouchableOpacity>
                  <Text style={styles.compositionTitle}>主体</Text>
                </View>
                <View style={styles.compositionImageContainer}>
                  <Image 
                    source={images.icons.model} 
                    style={styles.compositionImage}
                    resizeMode="contain"
                  />
                </View>
                <View style={styles.compositionActions}>
                  <TouchableOpacity style={styles.compositionActionButton}>
                    <Image source={images.icons.parameter} style={styles.compositionActionIcon} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.compositionActionButton}>
                    <Image source={images.icons.delete} style={styles.compositionActionIcon} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* 元素卡片 */}
              <View style={[styles.compositionCard, { backgroundColor: activeCards.element ? '#F0F8F0' : '#F8F9FA' }, !activeCards.element && styles.compositionCardInactive]}>
                <View style={styles.compositionHeader}>
                  <TouchableOpacity 
                    style={[styles.toggleSwitch, activeCards.element && styles.toggleActive]}
                    onPress={() => toggleCard('element')}
                  >
                    <View style={[styles.toggleCircle, activeCards.element && styles.toggleCircleActive]} />
                    <View style={[styles.toggleDot, activeCards.element && styles.toggleDotActive]} />
                  </TouchableOpacity>
                  <Text style={styles.compositionTitle}>元素</Text>
                </View>
                <View style={styles.compositionImageContainer}>
                  <Image 
                    source={images.icons.bag} 
                    style={styles.compositionImage}
                    resizeMode="contain"
                  />
                </View>
                <View style={styles.compositionActions}>
                  <TouchableOpacity style={styles.compositionActionButton}>
                    <Image source={images.icons.parameter} style={styles.compositionActionIcon} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.compositionActionButton}>
                    <Image source={images.icons.delete} style={styles.compositionActionIcon} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* 参考卡片 */}
              <View style={[styles.compositionCard, { backgroundColor: activeCards.reference ? '#F0F8FF' : '#F8F9FA' }, !activeCards.reference && styles.compositionCardInactive]}>
                <View style={styles.compositionHeader}>
                  <TouchableOpacity 
                    style={[styles.toggleSwitch, activeCards.reference && styles.toggleActive]}
                    onPress={() => toggleCard('reference')}
                  >
                    <View style={[styles.toggleCircle, activeCards.reference && styles.toggleCircleActive]} />
                    <View style={[styles.toggleDot, activeCards.reference && styles.toggleDotActive]} />
                  </TouchableOpacity>
                  <Text style={styles.compositionTitle}>参考</Text>
                </View>
                <View style={styles.compositionImageContainer}>
                  <Image 
                    source={images.icons.background} 
                    style={styles.compositionImage}
                    resizeMode="contain"
                  />
                </View>
                <View style={styles.compositionActions}>
                  <TouchableOpacity style={styles.compositionActionButton}>
                    <Image source={images.icons.parameter} style={styles.compositionActionIcon} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.compositionActionButton}>
                    <Image source={images.icons.delete} style={styles.compositionActionIcon} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ScrollView>
        
        </View>

        {/* 风格化 */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderWithIcon}>
            <Text style={styles.sectionTitle}>风格化</Text>
            <TouchableOpacity style={styles.sectionResetButton}>
              <Image source={images.icons.reset2} style={styles.resetIcon} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.styleControlsContainer}>
            {/* 写实度 */}
            <View style={styles.styleControlItem}>
              <View style={styles.styleControlThumb}>
                <Image source={images.icons.realism} style={styles.styleControlIcon} />
              </View>
              <View style={styles.styleControlContent}>
                <View style={styles.styleControlHeader}>
                  <View style={styles.styleControlLabelContainer}>
                    <Text style={styles.styleControlLabel}>写实度</Text>
                  </View>
                  <Text style={styles.styleControlValue}>{styleValues.realism}</Text>
                </View>
                <Slider
                  style={styles.styleSlider}
                  minimumValue={0}
                  maximumValue={10}
                  value={styleValues.realism}
                  onValueChange={(value) => handleSliderChange('realism', value)}
                  minimumTrackTintColor="#7667FA"
                  maximumTrackTintColor="#E5E7EB"
                  thumbTintColor="#7667FA"
                />
              </View>
            </View>

            {/* 电影质感 */}
            <View style={styles.styleControlItem}>
              <View style={styles.styleControlThumb}>
                <Image source={images.icons.cinematic} style={styles.styleControlIcon} />
              </View>
              <View style={styles.styleControlContent}>
                <View style={styles.styleControlHeader}>
                  <View style={styles.styleControlLabelContainer}>
                    <Text style={styles.styleControlLabel}>电影质感</Text>
                  </View>
                  <Text style={styles.styleControlValue}>{styleValues.cinematic}</Text>
                </View>
                <Slider
                  style={styles.styleSlider}
                  minimumValue={0}
                  maximumValue={10}
                  value={styleValues.cinematic}
                  onValueChange={(value) => handleSliderChange('cinematic', value)}
                  minimumTrackTintColor="#7667FA"
                  maximumTrackTintColor="#E5E7EB"
                  thumbTintColor="#7667FA"
                />
              </View>
            </View>

            {/* 未来感 */}
            <View style={styles.styleControlItem}>
              <View style={styles.styleControlThumb}>
                <Image source={images.icons.future} style={styles.styleControlIcon} />
              </View>
              <View style={styles.styleControlContent}>
                <View style={styles.styleControlHeader}>
                  <View style={styles.styleControlLabelContainer}>
                    <Text style={styles.styleControlLabel}>未来感</Text>
                  </View>
                  <Text style={styles.styleControlValue}>{styleValues.futuristic}</Text>
                </View>
                <Slider
                  style={styles.styleSlider}
                  minimumValue={0}
                  maximumValue={10}
                  value={styleValues.futuristic}
                  onValueChange={(value) => handleSliderChange('futuristic', value)}
                  minimumTrackTintColor="#7667FA"
                  maximumTrackTintColor="#E5E7EB"
                  thumbTintColor="#7667FA"
                />
              </View>
            </View>
          </View>
        </View>

        {/* 文字配置 */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderWithIcon}>
            <Text style={styles.sectionTitle}>文字配置</Text>
            <TouchableOpacity style={styles.sectionResetButton}>
              <Image source={images.icons.reset2} style={styles.resetIcon} />
            </TouchableOpacity>
          </View>
          
          {/* 文本输入框 */}
          <View style={styles.textInputContainer}>
            <TextInput
              style={styles.textInput}
              value={textConfig.text}
              onChangeText={(text) => setTextConfig(prev => ({ ...prev, text }))}
              placeholder="输入文字内容..."
              multiline={true}
              numberOfLines={3}
            />
          </View>

          {/* 字体选项 */}
          <View style={styles.textOptionsContainer}>
            <View style={styles.textOptionRow}>
              {textOptions.filter(opt => opt.category === 'font').map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.textOptionButton, 
                    textConfig.selectedOptions.includes(option.id) && styles.textOptionSelected
                  ]}
                  onPress={() => handleTextOptionToggle(option.id, option.category)}
                >
                  <View style={textConfig.selectedOptions.includes(option.id) ? styles.optionIconSelected : styles.optionIconEmpty} />
                  <Text style={styles.textOptionText}>{option.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* 位置选项 */}
            <View style={styles.textOptionRow}>
              {textOptions.filter(opt => opt.category === 'position').map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.textOptionButton, 
                    textConfig.selectedOptions.includes(option.id) && styles.textOptionSelected
                  ]}
                  onPress={() => handleTextOptionToggle(option.id, option.category)}
                >
                  <View style={textConfig.selectedOptions.includes(option.id) ? styles.optionIconSelected : styles.optionIconEmpty} />
                  <Text style={styles.textOptionText}>{option.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* 样式选项 */}
            <View style={styles.textOptionRow}>
              {textOptions.filter(opt => opt.category === 'style').map((option) => (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.textOptionButton, 
                    textConfig.selectedOptions.includes(option.id) && styles.textOptionSelected
                  ]}
                  onPress={() => handleTextOptionToggle(option.id, option.category)}
                >
                  <View style={textConfig.selectedOptions.includes(option.id) ? styles.optionIconSelected : styles.optionIconEmpty} />
                  <Text style={styles.textOptionText}>{option.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* 尺寸 */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderWithIcon}>
            <Text style={styles.sectionTitle}>尺寸</Text>
            <TouchableOpacity style={styles.sectionResetButton}>
              <Image source={images.icons.reset2} style={styles.resetIcon} />
            </TouchableOpacity>
          </View>
          
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.ratioScrollView}>
            <View style={styles.ratioContainer}>
              {ratios.map((ratio) => (
                <TouchableOpacity
                  key={ratio.id}
                  style={[
                    styles.ratioCard,
                    selectedRatio === ratio.id && styles.ratioCardSelected
                  ]}
                  onPress={() => setSelectedRatio(ratio.id)}
                >
                  {/* 比例图示 */}
                  <View style={styles.ratioPreviewContainer}>
                    <View
                      style={[
                        styles.ratioPreview,
                        {
                          width: ratio.width,
                          height: ratio.height
                        },
                        selectedRatio === ratio.id && styles.ratioPreviewSelected
                      ]}
                    />
                  </View>

                  {/* 比例标签 */}
                  <Text style={[
                    styles.ratioLabel,
                    selectedRatio === ratio.id && styles.ratioLabelSelected
                  ]}>
                    {ratio.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* 配色选择 */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderWithIcon}>
            <Text style={styles.sectionTitle}>配色选择</Text>
            <TouchableOpacity style={styles.sectionResetButton}>
              <Image source={images.icons.reset2} style={styles.resetIcon} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.colorSchemesGrid}>
            {colorSchemes.map((scheme) => (
              <TouchableOpacity
                key={scheme.id}
                style={styles.colorSchemeCard}
                onPress={() => setSelectedColorScheme(scheme.id)}
              >
                {/* 右上角勾选标记 */}
                <View style={styles.checkmarkContainer}>
                  <View style={styles.checkmarkBox}>
                    <View style={[
                      styles.checkmarkBackground,
                      { opacity: selectedColorScheme === scheme.id ? 1 : 0 }
                    ]}>
                      <Text style={styles.checkmark}>✓</Text>
                    </View>
                    <View style={[
                      styles.checkmarkDefault,
                      { opacity: selectedColorScheme === scheme.id ? 0 : 1 }
                    ]} />
                  </View>
                </View>

                {/* 标题 */}
                <Text style={styles.colorSchemeTitle}>{scheme.name}</Text>

                {/* 颜色块水平一行布局 */}
                <View style={styles.colorRow}>
                  {scheme.colors.map((color, colorIndex) => (
                    <View
                      key={colorIndex}
                      style={[styles.colorBox, { backgroundColor: color }]}
                    >
                    </View>
                  ))}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>



        {/* 底部间距 */}
        <View style={styles.bottomPadding} />
        </ScrollView>

        {/* 底部生成按钮 */}
        <View style={styles.bottomButtonContainer}>
          <GradientButton onPress={handleGenerate} style={styles.generateButton}>
            <Text style={styles.generateButtonText}>生成</Text>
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
  scrollView: {
    flex: 1,
  },
  section: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 8
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  sectionHeaderWithIcon: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionResetButton: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  resetIcon: {
    width: 20,
    height: 20,
  },
  referenceImageContainer: {
    marginTop:8,
    height: 120,
    backgroundColor: '#fff',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderStyle: 'solid',
    position: 'relative',
  },
  uploadButton: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  uploadIcon: {
    width: 32,
    height: 32,
    tintColor: '#7667fa',
    marginBottom: 8,
  },
  uploadText: {
    fontSize: 16,
    color: '#7667fa',
    fontWeight: '500',
  },
  colorSchemesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  colorSchemeCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: 8,
  },
  checkmarkContainer: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 1,
  },
  checkmarkBox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    position: 'relative',
  },
  checkmarkBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#7667fa',
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkDefault: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  editIconContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editIconInColor: {
    width: 16,
    height: 16,
    tintColor: '#fff',
  },
  colorSchemeTitle: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    marginBottom: 8,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 4,
  },
  colorBox: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 8,
    position: 'relative',
    overflow: 'hidden',
  },
  bottomPadding: {
    height: 100,
  },
  bottomButtonContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 34,
  },
  generateButton: {
    // GradientButton 组件样式由组件内部处理
  },
  generateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  compositionScrollView: {
    paddingBottom: 5,
  },
  compositionContainer: {
    flexDirection: 'row',
    paddingHorizontal: 4,
    gap: 16,
  },
  compositionCard: {
    width: 140,
    borderRadius: 16,
    padding: 12,
    paddingBottom: 45,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  compositionCardInactive: {
    opacity: 0.6,
  },
  compositionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  toggleSwitch: {
    width: 48,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#D1D5DB',
    marginRight: 8,
    position: 'relative',
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: '#7667FA',
  },
  toggleCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#fff',
    position: 'absolute',
    left: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  toggleCircleActive: {
    left: 28,
  },
  toggleDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#9CA3AF',
    position: 'absolute',
    left: 6,
  },
  toggleDotActive: {
    backgroundColor: '#7667FA',
    left: 30,
  },
  compositionTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  compositionImageContainer: {
    height: 140,
    backgroundColor: '#fff',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  compositionImage: {
    width: '100%',
    height: '100%',
  },
  compositionActions: {
    position: 'absolute',
    right: 8,
    bottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  compositionActionButton: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: -4,
  },
  compositionActionIcon: {
    width: 28,
    height: 28,
    tintColor: '#7667FA',
  },
  statusContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  statusLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  statusItems: {
    flexDirection: 'row',
    gap: 24,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 14,
    color: '#374151',
  },
  styleControlsContainer: {
    gap: 16,
  },
  styleControlItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: '#D4D4D4',
    borderRadius: 12,
    backgroundColor: '#fff',
  },
  styleControlThumb: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  styleControlIcon: {
    width: 48,
    height: 48,
  },
  styleControlContent: {
    flex: 1,
  },
  styleControlHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  styleControlLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  styleControlLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  styleControlArrow: {
    width: 16,
    height: 16,
    tintColor: '#9CA3AF',
  },
  styleControlValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
  },
  styleSlider: {
    width: '100%',
    height: 20,
  },
  textInputContainer: {
    marginBottom: 16,
  },
  textInput: {
    height: 80,
    padding: 16,
    borderWidth: 1,
    borderColor: '#D4D4D4',
    borderRadius: 8,
    backgroundColor: '#fff',
    fontSize: 14,
    color: '#000',
    textAlignVertical: 'top',
  },
  textOptionsContainer: {
    gap: 4,
  },
  textOptionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  textOptionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    height: 36,
    marginBottom: 2,
  },
  textOptionSelected: {
    backgroundColor: '#F0ECFF',
    borderColor: '#7667FA',
  },
  textOptionText: {
    fontSize: 14,
    color: '#000',
    marginLeft: 8,
  },
  optionIconSelected: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'transparent',
    borderWidth: 4,
    borderColor: '#7667FA',
  },
  optionIconEmpty: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  ratioScrollView: {
    paddingBottom: 8,
  },
  ratioContainer: {
    flexDirection: 'row',
    paddingHorizontal: 4,
    gap: 12,
  },
  ratioCard: {
    width: 100,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  ratioCardSelected: {
    backgroundColor: '#F0F8FF',
    borderColor: '#7667FA',
  },
  ratioPreviewContainer: {
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratioPreview: {
    borderWidth: 2,
    borderColor: '#9CA3AF',
    borderRadius: 8,
  },
  ratioPreviewSelected: {
    borderColor: '#7667FA',
  },
  ratioLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    textAlign: 'center',
  },
  ratioLabelSelected: {
    color: '#7667FA',
  },
});

export default EditScreen;