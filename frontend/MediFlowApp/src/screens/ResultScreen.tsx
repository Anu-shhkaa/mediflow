import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Button } from 'react-native';
import * as Speech from 'expo-speech';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRoute, useNavigation } from '@react-navigation/native';

// Your component code
const ResultScreen = () => {
  // ...state, effects, UI
  return (
    <ScrollView>
      <Text>Result Screen</Text>
    </ScrollView>
  );
};

export default ResultScreen;   // <-- MUST be default export
