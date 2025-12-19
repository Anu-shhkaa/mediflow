import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Import screens - create these files next
import SplashScreen from './src/screens/SplashScreen';
import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import ScanScreen from './src/screens/ScanScreen';
import MedicationsScreen from './src/screens/MedicationsScreen';
import VoiceAssistantScreen from './src/screens/VoiceAssistantScreen';

// Create stack navigator
const Stack = createStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator initialRouteName="Splash">
          <Stack.Screen 
            name="Splash" 
            component={SplashScreen} 
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="Login" 
            component={LoginScreen} 
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="Home" 
            component={HomeScreen} 
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="Scan" 
            component={ScanScreen}
            options={{ title: 'Scan Prescription' }}
          />
          <Stack.Screen 
            name="Medications" 
            component={MedicationsScreen}
            options={{ title: 'My Medications' }}
          />
          <Stack.Screen 
            name="VoiceAssistant" 
            component={VoiceAssistantScreen}
            options={{ title: 'Voice Assistant' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}