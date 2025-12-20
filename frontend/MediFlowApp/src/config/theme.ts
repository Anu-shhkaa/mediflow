import { MD3LightTheme as DefaultTheme } from 'react-native-paper';

export const theme = {

  ...DefaultTheme,
  roundness: 8,
  colors: {
    ...DefaultTheme.colors,

    primary: '#2196F3',
    secondary: '#FF4081',
    background: '#F5F5F5',
    surface: '#FFFFFF',
    error: '#F44336',
    text: '#212121',
    accent: '#03DAC6',       // add this
    textDisabled: '#BDBDBD', // add this
    disabled: '#BDBDBD',
    placeholder: '#9E9E9E',
    backdrop: 'rgba(0, 0, 0, 0.5)',
    notification: '#FF4081',

    // ✅ Custom colors used in app
    textSecondary: '#757575',
    border: '#E0E0E0',
    warning: '#FF9800',
    success: '#4CAF50',
    info: '#2196F3',
    emergency: '#F44336',
    primaryLight: '#E3F2FD',
    primaryDark: '#1976D2',
  },
  shadows: {
    small: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 6,
      elevation: 4,
    },
    large: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 6,
    },
  },
};

export type AppTheme = typeof theme;
