/**
 * LiteDraw App
 * 
 * @format
 */

import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './src/screens/HomeScreen';
import LoadingScreen from './src/screens/LoadingScreen';
import ChatScreen from './src/screens/ChatScreen';
import EditScreen from './src/screens/EditScreen';
import PreviewScreen from './src/screens/PreviewScreen';
import OfflineEditScreen from './src/screens/OfflineEditScreen';
import OfflineLoadingScreen from './src/screens/OfflineLoadingScreen';
import OfflinePreviewScreen from './src/screens/OfflinePreviewScreen';
import { AppConfigProvider } from './src/context/AppConfigContext';
import { initializePresetSessions } from './src/utils/presetSessionLoader';
import './src/utils/debugPresets';  // 导入调试工具（仅在 __DEV__ 模式下生效）

const Stack = createStackNavigator();

function App() {
  // 初始化预设会话
  useEffect(() => {
    const initPresets = async () => {
      try {
        await initializePresetSessions();
      } catch (error) {
        console.error('Failed to initialize preset sessions:', error);
      }
    };

    initPresets();
  }, []);

  return (
    <AppConfigProvider>
      <NavigationContainer>
        <Stack.Navigator 
          initialRouteName="ChatScreen"
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="HomeScreen" component={HomeScreen} />
          <Stack.Screen name="LoadingScreen" component={LoadingScreen} />
          <Stack.Screen name="ChatScreen" component={ChatScreen} />
          <Stack.Screen name="EditScreen" component={EditScreen} />
          <Stack.Screen name="PreviewScreen" component={PreviewScreen} />
          <Stack.Screen name="OfflineEditScreen" component={OfflineEditScreen} />
          <Stack.Screen name="OfflineLoadingScreen" component={OfflineLoadingScreen} />
          <Stack.Screen name="OfflinePreviewScreen" component={OfflinePreviewScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </AppConfigProvider>
  );
}

export default App;
