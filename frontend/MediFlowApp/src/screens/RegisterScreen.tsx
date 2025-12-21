import React, { useState } from 'react';
import { auth } from '../config/firebase'; // path to your firebase.ts
import { createUserWithEmailAndPassword } from 'firebase/auth';
import {
  View,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import {
  TextInput,
  Button,
  Title,
  Paragraph,
  Snackbar,
  RadioButton,
  Text,
} from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../hooks/useAuth';
import { theme } from '../config/theme';
import { LANGUAGES } from '../config/constants';
import validators from '../utils/validators';

const RegisterScreen = () => {
  const navigation = useNavigation();
  const { register, isLoading } = useAuth();
  
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    age: '',
    language: 'en',
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!validators.isName(form.name)) {
      newErrors.name = 'Please enter a valid name (2-50 characters)';
    }

    if (!validators.isEmail(form.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!validators.isPhone(form.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    const passwordValidation = validators.isPassword(form.password);
    if (!passwordValidation.valid) {
      newErrors.password = passwordValidation.errors[0];
    }

    if (form.password !== form.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (form.age && !validators.isAge(parseInt(form.age))) {
      newErrors.age = 'Please enter a valid age (0-150)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
 const handleRegister = async () => {
  if (!validateForm()) return;

  try {
    // 1. Create Firebase user
    const firebaseUser = await createUserWithEmailAndPassword(auth, form.email.trim(), form.password);
    const firebaseToken = await firebaseUser.user.getIdToken();
    const firebaseUid = firebaseUser.user.uid; // save UID

    // 2. Send user info to backend (MongoDB)
    const payload = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      password: form.password,
      language: form.language,
      firebaseUid // send the UID to backend
    };

    const res = await fetch('https://your-backend.com/api/users/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!data.success) throw new Error(data.error);

    console.log('User saved in MongoDB:', data.data.user);
    
  } catch (err: any) {
    setErrors({ general: err.message || 'Registration failed' });
  }
};

  
//   const handleRegister = async () => {
//     if (!validateForm()) {
//       return;
//     }

//     try {
//       const firebaseUser = await createUserWithEmailAndPassword(auth, form.email, form.password);
//       const firebaseToken = await firebaseUser.user.getIdToken();
  
// const payload = {
//   name: form.name,
//   email: form.email,
//   phone: form.phone,
//   password: form.password,
//   language: form.language,
//   firebaseToken, // send to backend
// };
// await register(payload);
//       const userData = {
//         name: form.name,
//         email: form.email,
//         phone: form.phone,
//         password: form.password,
//         age: form.age ? parseInt(form.age) : undefined,
//         language: form.language,
//       };

//       await register(userData);
//     } catch (err: any) {
//       setErrors({ general: err.message || 'Registration failed' });
//     }
//   };

  const updateForm = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.logoContainer}>
          <Title style={styles.title}>Create Account</Title>
          <Paragraph style={styles.subtitle}>
            Join MediFlow for better health management
          </Paragraph>
        </View>

        <View style={styles.formContainer}>
          <TextInput
            label="Full Name"
            value={form.name}
            onChangeText={(value) => updateForm('name', value)}
            mode="outlined"
            error={!!errors.name}
            style={styles.input}
            theme={{ colors: { primary: theme.colors.primary } }}
          />
          {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}

          <TextInput
            label="Email"
            value={form.email}
            onChangeText={(value) => updateForm('email', value)}
            mode="outlined"
            keyboardType="email-address"
            autoCapitalize="none"
            error={!!errors.email}
            style={styles.input}
            theme={{ colors: { primary: theme.colors.primary } }}
          />
          {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}

          <TextInput
            label="Phone Number"
            value={form.phone}
            onChangeText={(value) => updateForm('phone', value)}
            mode="outlined"
            keyboardType="phone-pad"
            error={!!errors.phone}
            style={styles.input}
            theme={{ colors: { primary: theme.colors.primary } }}
          />
          {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}

          <TextInput
            label="Password"
            value={form.password}
            onChangeText={(value) => updateForm('password', value)}
            mode="outlined"
            secureTextEntry={!showPassword}
            error={!!errors.password}
            right={
              <TextInput.Icon
                icon={showPassword ? 'eye-off' : 'eye'}
                onPress={() => setShowPassword(!showPassword)}
              />
            }
            style={styles.input}
            theme={{ colors: { primary: theme.colors.primary } }}
          />
          {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}

          <TextInput
            label="Confirm Password"
            value={form.confirmPassword}
            onChangeText={(value) => updateForm('confirmPassword', value)}
            mode="outlined"
            secureTextEntry={!showConfirmPassword}
            error={!!errors.confirmPassword}
            right={
              <TextInput.Icon
                icon={showConfirmPassword ? 'eye-off' : 'eye'}
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              />
            }
            style={styles.input}
            theme={{ colors: { primary: theme.colors.primary } }}
          />
          {errors.confirmPassword && (
            <Text style={styles.errorText}>{errors.confirmPassword}</Text>
          )}

          <TextInput
            label="Age (Optional)"
            value={form.age}
            onChangeText={(value) => updateForm('age', value)}
            mode="outlined"
            keyboardType="number-pad"
            error={!!errors.age}
            style={styles.input}
            theme={{ colors: { primary: theme.colors.primary } }}
          />
          {errors.age && <Text style={styles.errorText}>{errors.age}</Text>}

          <View style={styles.languageSection}>
            <Text style={styles.languageLabel}>Preferred Language</Text>
            <View style={styles.languageOptions}>
              {LANGUAGES.slice(0, 3).map((lang) => (
                <View key={lang.code} style={styles.languageOption}>
                  <RadioButton
                    value={lang.code}
                    status={form.language === lang.code ? 'checked' : 'unchecked'}
                    onPress={() => updateForm('language', lang.code)}
                    color={theme.colors.primary}
                  />
                  <Text style={styles.languageText}>{lang.name}</Text>
                </View>
              ))}
            </View>
          </View>

          <Button
            mode="contained"
            onPress={handleRegister}
            loading={isLoading}
            disabled={isLoading}
            style={styles.button}
            theme={{ colors: { primary: theme.colors.primary } }}
          >
            Create Account
          </Button>

          <Button
            mode="text"
            onPress={() => navigation.navigate('Login' as never)}
            style={styles.secondaryButton}
          >
            Already have an account? Sign in
          </Button>
        </View>
      </ScrollView>

      <Snackbar
        visible={!!errors.general}
        onDismiss={() => setErrors(prev => ({ ...prev, general: '' }))}
        duration={3000}
        action={{
          label: 'OK',
          onPress: () => setErrors(prev => ({ ...prev, general: '' })),
        }}
      >
        {errors.general}
      </Snackbar>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  formContainer: {
    width: '100%',
  },
  input: {
    marginBottom: 8,
    backgroundColor: theme.colors.surface,
  },
  errorText: {
    fontSize: 12,
    color: theme.colors.error,
    marginBottom: 12,
    marginLeft: 4,
  },
  languageSection: {
    marginBottom: 24,
  },
  languageLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 12,
  },
  languageOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
    marginBottom: 8,
  },
  languageText: {
    marginLeft: 4,
    color: theme.colors.text,
  },
  button: {
    marginTop: 8,
    paddingVertical: 8,
  },
  secondaryButton: {
    marginTop: 16,
  },
});

export default RegisterScreen;