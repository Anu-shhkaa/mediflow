import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { TextInput, Button, Title, Paragraph, Snackbar } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { signInWithEmailAndPassword } from 'firebase/auth';

import { useAuth } from '../services/useAuth';
import { auth } from '../config/firebase';
import { theme } from '../config/theme';
import { VALIDATION } from '../config/constants';

const LoginScreen = () => {
  const { login, isLoading } = useAuth();
  const navigation = useNavigation<any>();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

const handleLogin = async () => {
  try {
    setError('');
    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    // Firebase login
    const userCredential = await signInWithEmailAndPassword(auth, trimmedEmail, trimmedPassword);
    const firebaseToken = await userCredential.user.getIdToken();

    console.log('Firebase login successful', userCredential.user.uid);

    // Backend login
    await login(trimmedEmail, trimmedPassword, firebaseToken);

  } catch (err: any) {
    console.log('LOGIN ERROR 👉', err.code, err.message);
    switch (err.code) {
      case 'auth/user-not-found':
        setError('No user found with this email.');
        break;
      case 'auth/wrong-password':
        setError('Incorrect password.');
        break;
      case 'auth/invalid-email':
        setError('Invalid email address.');
        break;
      default:
        setError('Login failed. Please try again.');
    }
  }
};



  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.logoContainer}>
          <Title style={styles.title}>MediFlow</Title>
          <Paragraph style={styles.subtitle}>
            Your Health, Effortlessly Connected
          </Paragraph>
        </View>

        <View style={styles.formContainer}>
          <TextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            mode="outlined"
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />

          <TextInput
            label="Password"
            value={password}
            onChangeText={setPassword}
            mode="outlined"
            secureTextEntry={!showPassword}
            right={
              <TextInput.Icon
                icon={showPassword ? 'eye-off' : 'eye'}
                onPress={() => setShowPassword(!showPassword)}
              />
            }
            style={styles.input}
          />

          <Button
            mode="contained"
            onPress={handleLogin}
            loading={isLoading}
            disabled={isLoading}
            style={styles.button}
          >
            Login
          </Button>

          <Button
            mode="text"
            onPress={() => navigation.navigate('Register')}
            style={styles.secondaryButton}
          >
            Don't have an account? Sign up
          </Button>
        </View>
      </ScrollView>

      <Snackbar visible={!!error} onDismiss={() => setError('')} duration={3000}>
        {error}
      </Snackbar>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  scrollContainer: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  logoContainer: { alignItems: 'center', marginBottom: 40 },
  title: { fontSize: 36, fontWeight: 'bold', color: theme.colors.primary },
  subtitle: { fontSize: 16, color: theme.colors.textSecondary, textAlign: 'center' },
  formContainer: { width: '100%' },
  input: { marginBottom: 16 },
  button: { marginTop: 8, paddingVertical: 8 },
  secondaryButton: { marginTop: 16 },
});

export default LoginScreen;
