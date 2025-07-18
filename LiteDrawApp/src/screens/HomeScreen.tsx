import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StatusBar, StyleSheet, SafeAreaView, Image } from 'react-native';
import GradientBackground from '../components/GradientBackground';
import { images } from '../assets/images';

const HomeScreen = ({ navigation }: any) => {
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

        {/* 主要内容区域 */}
        <View style={styles.mainContent}>
          
          {/* Logo 区域 - 居中显示 */}
          <View style={styles.logoContainer}>
            <Image 
              source={images.icons.logo} 
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>

          {/* 输入框区域 - 底部固定 */}
          <View style={styles.inputContainer}>
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.textInput}
                placeholder="输入你的创作想法..."
                multiline={true}
                defaultValue=""
                textAlignVertical="top"
              />
              
              <TouchableOpacity 
                style={styles.sendButton} 
                activeOpacity={0.8}
                onPress={() => navigation.navigate('LoadingScreen')}
              >
                <Image source={images.icons.send} style={styles.sendIcon} />
              </TouchableOpacity>
            </View>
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
  mainContent: {
    flex: 1,
  },
  logoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  logoImage: {
    width: 200,
    height: 120,
  },
  inputContainer: {
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  inputWrapper: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    paddingRight: 8,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'flex-end',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  textInput: {
    flex: 1,
    fontSize: 14,
    color: '#000',
    lineHeight: 20,
    minHeight: 60,
    maxHeight: 120,
    marginRight: 8,
    textAlignVertical: 'top',
  },
  sendButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-end',
    marginBottom: 4,
    marginRight: 4,
  },
  sendIcon: {
    width: 32,
    height: 32,
  },
});

export default HomeScreen;