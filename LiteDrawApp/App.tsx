/**
 * LiteDraw App
 * 
 * @format
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './src/screens/HomeScreen';
import LoadingScreen from './src/screens/LoadingScreen';
import ChatScreen from './src/screens/ChatScreen';
import EditScreen from './src/screens/EditScreen';
import PreviewScreen from './src/screens/PreviewScreen';
import { AppConfigProvider } from './src/context/AppConfigContext';

const Stack = createStackNavigator();

function App() {
  return (
    <AppConfigProvider defaultDemoMode={true}>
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
        </Stack.Navigator>
      </NavigationContainer>
    </AppConfigProvider>
  );
}

export default App;
