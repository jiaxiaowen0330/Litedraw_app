import axios from 'axios';
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StatusBar, 
  StyleSheet, 
  SafeAreaView, 
  Image, 
  ScrollView 
} from 'react-native';
import GradientBackground from '../components/GradientBackground';
import GradientButton from '../components/GradientButton';
import { images } from '../assets/images';

const ChatScreen = ({ navigation }: any) => {
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([
    {
      _id: 2, // User
      text: '我是一个小红书户外运动博主，我想要生成一张户外登山的穿搭封面图，远处是山峰云海，图片上方配有一些文字和商品小插图',
      createdAt: new Date(),
      user: {
        _id: 1,
      },
    },
    {
      _id: 1, // Bot
      text: "作为一名小红书户外运动博主，你想要一张户外登山穿搭封面图，画面主体是你的登山穿搭，背景是远处的山峰云海，图片上方还要添加文字和商品小插图，对吧？为了更精准地呈现你想要的画面，请你从以下选项中选择或告诉我更多细节：",
      createdAt: new Date(),
      user: {
        _id: 2,
        name: 'React Native',
      },
    },
  ].reverse()); // Use .reverse() to keep the newest message at the end in the code, but prepend for the inverted list
  
  const [selectedOptions, setSelectedOptions] = useState({
    mainCharacter: [] as string[],
    background: [] as string[],
    textStyle: [] as string[],
    products: [] as string[]
  });

  const toggleOption = (category: keyof typeof selectedOptions, option: string) => {
    setSelectedOptions(prev => ({
      ...prev,
      [category]: prev[category].includes(option)
        ? prev[category].filter(item => item !== option)
        : [...prev[category], option]
    }));
  };

  const handleSend = async () => {
    if (inputText.trim().length === 0) {
      return;
    }

    const newUserMessage = {
      _id: Math.random(),
      text: inputText,
      createdAt: new Date(),
      user: {
        _id: 1, // User
      },
    };

    // Immediately update the UI with the user's message
    setMessages(previousMessages => [newUserMessage, ...previousMessages]);
    setInputText('');

    try {
      // Replace with your computer's local IP address
      const serverUrl = 'http://10.162.68.236:5001/generate-text'; 
      
      const response = await axios.post(serverUrl, {
        prompt: inputText,
      });

      if (response.data && response.data.text_response) {
        const newBotMessage = {
          _id: Math.random(),
          text: response.data.text_response,
          createdAt: new Date(),
          user: {
            _id: 2, // Bot
            name: 'React Native',
          },
        };
        // Update the UI with the bot's response
        setMessages(previousMessages => [newBotMessage, ...previousMessages]);
      }
    } catch (error) {
      console.error("Error fetching from server:", error);
      const errorBotMessage = {
        _id: Math.random(),
        text: '抱歉，连接服务器失败，请检查后台服务和网络连接。',
        createdAt: new Date(),
        user: {
          _id: 2, // Bot
          name: 'React Native',
        },
      };
      setMessages(previousMessages => [errorBotMessage, ...previousMessages]);
    }
  };

  const handleGenerateEdit = () => {
    navigation.navigate('LoadingScreen', { destination: 'EditScreen', duration: 1000 });
  };

  return (
    <GradientBackground style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="dark-content" backgroundColor="#F1F0FF" />
        
        {/* 导航栏 */}
        <View style={styles.navigationBar}>
          <Image source={images.icons.menu} style={styles.menuIcon} />
          <Text style={styles.navTitle}>新对话</Text>
          <Image source={images.icons.profile} style={styles.profileIcon} />
        </View>

        {/* 聊天内容区域 */}
        <ScrollView 
          style={styles.chatContainer} 
          showsVerticalScrollIndicator={false}
          // inverted // This is important for chat UIs, it starts from the bottom
        >
          {/* 生成编辑界面按钮 - 移到消息流内部 */}
          <GradientButton 
            onPress={handleGenerateEdit}
            style={styles.generateButton}
          >
            <Text style={styles.generateButtonText}>生成编辑界面</Text>
          </GradientButton>

          {/* 动态渲染消息 */}
          {messages.map(message => {
            const isBot = message.user._id === 2;
            // The initial bot message has _id: 1 and contains the form
            const isInitialBotMessageWithForm = isBot && message._id === 1;

            if (isBot) {
              return (
                <View key={message._id} style={styles.messageContainer}>
                  <View style={styles.botMessageContainer}>
                    <View style={styles.botAvatarContainer}>
                      <Image source={images.icons.chatlogo} style={styles.botAvatar} />
                    </View>
                    <View style={styles.botMessageContent}>
                      <Text style={styles.botMessageText}>{message.text}</Text>
                      
                      {/* 只在初始机器人消息下方显示表单 */}
                      {isInitialBotMessageWithForm && (
                        <>
                          {/* 选择选项区域 */}
                          <View style={styles.optionsContainer}>
                            <Text style={styles.optionsTitle}>【画面主体人物】的性别和大致风格？</Text>
                            
                            <View style={styles.optionRow}>
                              <TouchableOpacity 
                                style={[styles.optionButton, selectedOptions.mainCharacter.includes('female') && styles.optionSelected]}
                                onPress={() => toggleOption('mainCharacter', 'female')}
                              >
                                <View style={selectedOptions.mainCharacter.includes('female') ? styles.optionIconSelected : styles.optionIconEmpty} />
                                <Text style={styles.optionText}>女性登山者，时尚活力风</Text>
                              </TouchableOpacity>
                            </View>
                            
                            <View style={styles.optionRow}>
                              <TouchableOpacity 
                                style={[styles.optionButton, selectedOptions.mainCharacter.includes('male') && styles.optionSelected]}
                                onPress={() => toggleOption('mainCharacter', 'male')}
                              >
                                <View style={selectedOptions.mainCharacter.includes('male') ? styles.optionIconSelected : styles.optionIconEmpty} />
                                <Text style={styles.optionText}>男性登山者，专业硬朗风</Text>
                              </TouchableOpacity>
                            </View>
                            
                            <View style={styles.optionRow}>
                              <TouchableOpacity 
                                style={[styles.optionButton, selectedOptions.mainCharacter.includes('couple') && styles.optionSelected, styles.fullWidth]}
                                onPress={() => toggleOption('mainCharacter', 'couple')}
                              >
                                <View style={selectedOptions.mainCharacter.includes('couple') ? styles.optionIconSelected : styles.optionIconEmpty} />
                                <Text style={styles.optionText}>情侣/两人登山，休闲运动风</Text>
                              </TouchableOpacity>
                            </View>
                          </View>

                          {/* 重新生成按钮 */}
                          <TouchableOpacity style={styles.regenerateButton}>
                            <Image source={images.icons.reset} style={styles.regenerateIcon} />
                            <Image source={images.icons.more} style={styles.regenerateIcon} />
                          </TouchableOpacity>

                          {/* 背景选择 */}
                          <View style={styles.colorSection}>
                            <Text style={styles.colorTitle}>【背景山峰云海】的氛围是？</Text>
                            <TouchableOpacity 
                              style={[styles.colorOption, selectedOptions.background.includes('sunrise') && styles.colorSelected]}
                              onPress={() => toggleOption('background', 'sunrise')}
                            >
                              <View style={selectedOptions.background.includes('sunrise') ? styles.colorIconSelected : styles.colorIconEmpty} />
                              <Text style={styles.colorText}>日出/日落，色彩绚丽</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                              style={[styles.colorOption, selectedOptions.background.includes('cloudy') && styles.colorSelected]}
                              onPress={() => toggleOption('background', 'cloudy')}
                            >
                              <View style={selectedOptions.background.includes('cloudy') ? styles.colorIconSelected : styles.colorIconEmpty} />
                              <Text style={styles.colorText}>云雾缭绕，仙气飘渺</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                              style={[styles.colorOption, selectedOptions.background.includes('clear') && styles.colorSelected]}
                              onPress={() => toggleOption('background', 'clear')}
                            >
                              <View style={selectedOptions.background.includes('clear') ? styles.colorIconSelected : styles.colorIconEmpty} />
                              <Text style={styles.colorText}>晴空万里，视野开阔</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                              style={[styles.colorOption, selectedOptions.background.includes('snow') && styles.colorSelected]}
                              onPress={() => toggleOption('background', 'snow')}
                            >
                              <View style={selectedOptions.background.includes('snow') ? styles.colorIconSelected : styles.colorIconEmpty} />
                              <Text style={styles.colorText}>雪山覆盖，壮丽巍峨</Text>
                            </TouchableOpacity>
                          </View>

                          {/* 重新生成按钮 */}
                          <TouchableOpacity style={styles.regenerateButton}>
                            <Image source={images.icons.reset} style={styles.regenerateIcon} />
                            <Image source={images.icons.more} style={styles.regenerateIcon} />
                          </TouchableOpacity>

                          {/* 文字风格选择 */}
                          <View style={styles.styleSection}>
                            <Text style={styles.styleTitle}>【图片上方文字】的大致内容和风格？</Text>
                            <TouchableOpacity 
                              style={[styles.styleOption, selectedOptions.textStyle.includes('bold') && styles.styleSelected]}
                              onPress={() => toggleOption('textStyle', 'bold')}
                            >
                              <View style={selectedOptions.textStyle.includes('bold') ? styles.styleIconSelected : styles.styleIconEmpty} />
                              <Text style={styles.styleText}>标题醒目，突出主题</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                              style={[styles.styleOption, selectedOptions.textStyle.includes('minimal') && styles.styleSelected]}
                              onPress={() => toggleOption('textStyle', 'minimal')}
                            >
                              <View style={selectedOptions.textStyle.includes('minimal') ? styles.styleIconSelected : styles.styleIconEmpty} />
                              <Text style={styles.styleText}>简约时尚的辅助性文字</Text>
                            </TouchableOpacity>
                          </View>

                          {/* 重新生成按钮 */}
                          <TouchableOpacity style={styles.regenerateButton}>
                            <Image source={images.icons.reset} style={styles.regenerateIcon} />
                            <Image source={images.icons.more} style={styles.regenerateIcon} />
                          </TouchableOpacity>

                          {/* 商品选择 */}
                          <View style={styles.styleSection}>
                            <Text style={styles.styleTitle}>【商品小插图】想要展示哪些类型的商品？</Text>
                            
                            <View style={styles.optionRow}>
                              <TouchableOpacity 
                                style={[styles.optionButton, selectedOptions.products.includes('backpack') && styles.optionSelected]}
                                onPress={() => toggleOption('products', 'backpack')}
                              >
                                <View style={selectedOptions.products.includes('backpack') ? styles.optionIconSelected : styles.optionIconEmpty} />
                                <Text style={styles.optionText}>登山包</Text>
                              </TouchableOpacity>
                              <TouchableOpacity 
                                style={[styles.optionButton, selectedOptions.products.includes('shoes') && styles.optionSelected]}
                                onPress={() => toggleOption('products', 'shoes')}
                              >
                                <View style={selectedOptions.products.includes('shoes') ? styles.optionIconSelected : styles.optionIconEmpty} />
                                <Text style={styles.optionText}>登山鞋</Text>
                              </TouchableOpacity>
                            </View>
                            
                            <View style={styles.optionRow}>
                              <TouchableOpacity 
                                style={[styles.optionButton, selectedOptions.products.includes('jacket') && styles.optionSelected]}
                                onPress={() => toggleOption('products', 'jacket')}
                              >
                                <View style={selectedOptions.products.includes('jacket') ? styles.optionIconSelected : styles.optionIconEmpty} />
                                <Text style={styles.optionText}>冲锋衣/外套</Text>
                              </TouchableOpacity>
                              <TouchableOpacity 
                                style={[styles.optionButton, selectedOptions.products.includes('hat') && styles.optionSelected]}
                                onPress={() => toggleOption('products', 'hat')}
                              >
                                <View style={selectedOptions.products.includes('hat') ? styles.optionIconSelected : styles.optionIconEmpty} />
                                <Text style={styles.optionText}>帽子/头巾</Text>
                              </TouchableOpacity>
                            </View>
                            
                            <View style={styles.optionRow}>
                              <TouchableOpacity 
                                style={[styles.optionButton, selectedOptions.products.includes('sunglasses') && styles.optionSelected]}
                                onPress={() => toggleOption('products', 'sunglasses')}
                              >
                                <View style={selectedOptions.products.includes('sunglasses') ? styles.optionIconSelected : styles.optionIconEmpty} />
                                <Text style={styles.optionText}>墨镜</Text>
                              </TouchableOpacity>
                              <TouchableOpacity 
                                style={[styles.optionButton, selectedOptions.products.includes('bottle') && styles.optionSelected]}
                                onPress={() => toggleOption('products', 'bottle')}
                              >
                                <View style={selectedOptions.products.includes('bottle') ? styles.optionIconSelected : styles.optionIconEmpty} />
                                <Text style={styles.optionText}>水壶</Text>
                              </TouchableOpacity>
                            </View>
                          </View>

                          {/* 重新生成按钮 */}
                          <TouchableOpacity style={styles.regenerateButton}>
                            <Image source={images.icons.reset} style={styles.regenerateIcon} />
                            <Image source={images.icons.more} style={styles.regenerateIcon} />
                          </TouchableOpacity>
                        </>
                      )}
                    </View>
                  </View>
                </View>
              );
            } else {
              // User message
              return (
                <View key={message._id} style={styles.messageContainer}>
                  <View style={styles.userMessage}>
                    <Text style={styles.userMessageText}>{message.text}</Text>
                  </View>
                </View>
              );
            }
          })}
        </ScrollView>

        {/* 底部输入区域 */}
        <View style={styles.bottomInputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.textInput}
              placeholder="请输入你想生成的内容"
              value={inputText}
              onChangeText={setInputText}
              multiline={true}
              onSubmitEditing={handleSend} // Send on keyboard submit
            />
            <TouchableOpacity style={styles.addButton} onPress={handleSend}>
              <Image source={images.icons.send} style={styles.addButtonIcon} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.voiceButton}>
              <Image source={images.icons.voice} style={styles.voiceIcon} />
            </TouchableOpacity>
          </View>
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
  menuIcon: {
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
  chatContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  messageContainer: {
    marginVertical: 8,
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 18,
    maxWidth: '80%',
  },
  userMessageText: {
    color: '#fff',
    fontSize: 14,
    lineHeight: 20,
  },
  botMessageContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 16,
  },
  botAvatarContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  botAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  botMessageContent: {
    flex: 1,
  },
  botMessageText: {
    color: '#000',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  optionsContainer: {
    marginBottom: 10,
  },
  optionsTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000',
    marginBottom: 12,
  },
  optionRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    height: 36,
  },
  optionSelected: {
    backgroundColor: '#F0ECFF',
    borderColor: '#7667FA',
  },
  fullWidth: {
    flex: 1,
    marginRight: 0,
  },
  optionIcon: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#7667FA',
    marginRight: 8,
  },
  optionIconSelected: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'transparent',
    borderWidth: 4,
    borderColor: '#7667FA',
    marginRight: 8,
  },
  optionIconEmpty: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 8,
  },
  optionText: {
    fontSize: 14,
    color: '#000',
  },
  regenerateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  regenerateIcon: {
    width: 25,
    height: 25,
    marginRight: 4,
  },
  regenerateText: {
    fontSize: 14,
    color: '#666',
  },
  colorSection: {
    marginBottom: 10,
  },
  colorTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000',
    marginBottom: 12,
  },
  colorOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    height: 36,
  },
  colorSelected: {
    backgroundColor: '#F0ECFF',
    borderColor: '#7667FA',
  },
  colorIcon: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#7667FA',
    marginRight: 12,
  },
  colorIconSelected: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'transparent',
    borderWidth: 4,
    borderColor: '#7667FA',
    marginRight: 12,
  },
  colorIconEmpty: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 12,
  },
  colorText: {
    fontSize: 14,
    color: '#000',
  },
  styleSection: {
    marginBottom: 10,
  },
  styleTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000',
    marginBottom: 12,
  },
  styleOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    height: 36,
  },
  styleSelected: {
    backgroundColor: '#F0ECFF',
    borderColor: '#7667FA',
  },
  styleIcon: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#7667FA',
    marginRight: 12,
  },
  styleIconSelected: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'transparent',
    borderWidth: 4,
    borderColor: '#7667FA',
    marginRight: 12,
  },
  styleIconEmpty: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 12,
  },
  styleText: {
    fontSize: 14,
    color: '#000',
  },
  generateButton: {
    marginTop: 8,
  },
  generateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomInputContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    color: '#848484',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: '#848484',
    minHeight: 20,
    maxHeight: 100,
    marginRight: 8,
  },
  addButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  addButtonText: {
    fontSize: 20,
    color: '#666',
  },
  addButtonIcon: {
    width: 25,
    height: 25,
  },
  voiceButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  voiceIcon: {
    width: 25,
    height: 25,
  },
});

export default ChatScreen;