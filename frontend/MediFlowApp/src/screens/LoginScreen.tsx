import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const LoginScreen = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>🏥</Text>
        <Text style={styles.title}>MediFlow</Text>
        <Text style={styles.subtitle}>Login to Continue</Text>
      </View>
      
      <View style={styles.form}>
        <TouchableOpacity 
          style={styles.demoButton}
          onPress={() => {
            // @ts-ignore
            navigation.navigate('Home');
          }}
        >
          <Text style={styles.demoButtonText}>👤 Use Demo Account</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.skipButton}
          onPress={() => {
            // @ts-ignore
            navigation.navigate('Home');
          }}
        >
          <Text style={styles.skipButtonText}>Skip Login (Demo Mode)</Text>
        </TouchableOpacity>
      </View>
      
      <Text style={styles.footer}>
        For Hack The Flame 2025 Demo
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    backgroundColor: '#4CAF50',
    padding: 40,
    alignItems: 'center',
  },
  logo: {
    fontSize: 60,
    marginBottom: 10,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    marginTop: 5,
    opacity: 0.9,
  },
  form: {
    padding: 30,
    flex: 1,
  },
  demoButton: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
  },
  demoButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  skipButton: {
    backgroundColor: '#F5F5F5',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DDD',
  },
  skipButtonText: {
    color: '#666',
    fontSize: 16,
  },
  footer: {
    textAlign: 'center',
    padding: 20,
    color: '#999',
    fontSize: 14,
  },
});

export default LoginScreen;