import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NavigationHelper } from '../config/navigation'; 

const SplashScreen = () => {
  useEffect(() => {
    const timer = setTimeout(() => {
      // Use the NavigationHelper instead of useNavigation
      NavigationHelper.toLogin();
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Text style={styles.logoText}>🏥</Text>
        <Text style={styles.appName}>MediFlow</Text>
        <Text style={styles.tagline}>Your health, effortlessly connected</Text>
      </View>
      <Text style={styles.loadingText}>Loading...</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  logoText: {
    fontSize: 80,
    marginBottom: 20,
  },
  appName: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
  },
  tagline: {
    fontSize: 16,
    color: '#FFFFFF',
    opacity: 0.9,
  },
  loadingText: {
    position: 'absolute',
    bottom: 50,
    color: '#FFFFFF',
    fontSize: 14,
  },
});

export default SplashScreen;