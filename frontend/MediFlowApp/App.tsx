import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { PaperProvider } from 'react-native-paper';
import { AuthProvider } from './src/services/auth/auth.context';
import { theme } from './src/config/theme';
import { navigationRef } from './src/config/navigation';


// Import all screens
import SplashScreen from './src/screens/SplashScreen'; // Added this
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import MedicationsScreen from './src/screens/MedicationsScreen';
import MedicationDetailsScreen from './src/screens/MedicationDetailsScreen';
import ScanPrescriptionScreen from './src/screens/ScanPrescriptionScreen';
import VoiceAssistantScreen from './src/screens/VoiceAssistantScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import ForgotPasswordScreen from './src/screens/ForgotPasswordScreen';
import ResetPasswordScreen from './src/screens/ResetPasswordScreen';
import ResultScreen from './src/screens/ResultScreen';       // <-- Add this
import HistoryScreen from './src/screens/HistoryScreen'; 

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <AuthProvider>
      <PaperProvider theme={theme}>
        <NavigationContainer ref={navigationRef}>
          <StatusBar style="auto" />
          <Stack.Navigator
            initialRouteName="Splash"  // Changed from "Login" to "Splash"
            screenOptions={{
              headerShown: false,
            }}
          >
            {/* Splash Screen - First screen to show */}
            <Stack.Screen 
              name="Splash" 
              component={SplashScreen}
            />
            
            {/* Auth Screens */}
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
            
            {/* Main App Screens */}
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Medications" component={MedicationsScreen} />
            <Stack.Screen 
              name="MedicationDetails" 
              component={MedicationDetailsScreen}
              options={{ headerShown: true, title: 'Medication Details' }}
            />
            <Stack.Screen
              name="ScanPrescription"
              component={ScanPrescriptionScreen}
              options={{ headerShown: true, title: 'Scan Prescription' }}
            />
            <Stack.Screen
              name="Result"
              component={ResultScreen}
              options={{ headerShown: true, title: 'Analysis Result' }}
            />
            <Stack.Screen
              name="History"
              component={HistoryScreen}
              options={{ headerShown: true, title: 'History' }}
            />
            <Stack.Screen
              name="VoiceAssistant"
              component={VoiceAssistantScreen}
              options={{ headerShown: true, title: 'Voice Assistant' }}
            />
            <Stack.Screen 
              name="Settings" 
              component={SettingsScreen}
              options={{ headerShown: true, title: 'Settings' }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </PaperProvider>
    </AuthProvider>
  );
}