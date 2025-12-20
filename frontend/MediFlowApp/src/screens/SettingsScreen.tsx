import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Text, Button, List, Switch } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../hooks/useAuth';

const SettingsScreen = () => {
  const navigation = useNavigation();
  const { logout, user } = useAuth();
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [darkMode, setDarkMode] = React.useState(false);

  const handleLogout = async () => {
    await logout();
    navigation.navigate('Login' as never);
  };

  return (
    <View style={styles.container}>
      <Text variant="headlineSmall" style={styles.header}>
        Settings
      </Text>
      
      <List.Section>
        <List.Subheader>Account</List.Subheader>
        <List.Item
          title={user?.name || 'User Name'}
          description={user?.email}
          left={props => <List.Icon {...props} icon="account" />}
          onPress={() => navigation.navigate('Profile' as never)}
        />
        
        <List.Subheader>Preferences</List.Subheader>
        <List.Item
          title="Notifications"
          description="Enable medication reminders"
          left={props => <List.Icon {...props} icon="bell" />}
          right={() => (
            <Switch
              value={notificationsEnabled}
              onValueChange={setNotificationsEnabled}
            />
          )}
        />
        <List.Item
          title="Dark Mode"
          description="Switch to dark theme"
          left={props => <List.Icon {...props} icon="theme-light-dark" />}
          right={() => (
            <Switch
              value={darkMode}
              onValueChange={setDarkMode}
            />
          )}
        />
        
        <List.Subheader>Tools</List.Subheader>
        <List.Item
          title="Scan Prescription"
          left={props => <List.Icon {...props} icon="camera" />}
          onPress={() => navigation.navigate('ScanPrescription' as never)}
        />
        <List.Item
          title="Voice Assistant"
          left={props => <List.Icon {...props} icon="microphone" />}
          onPress={() => navigation.navigate('VoiceAssistant' as never)}
        />
        <List.Item
          title="Emergency Card"
          left={props => <List.Icon {...props} icon="card-account-details" />}
          onPress={() => navigation.navigate('EmergencyCard' as never)}
        />
      </List.Section>
      
      <Button
        mode="outlined"
        onPress={handleLogout}
        style={styles.logoutButton}
        icon="logout"
      >
        Logout
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 20,
    fontWeight: 'bold',
  },
  logoutButton: {
    marginTop: 30,
    borderColor: '#FF3B30',
  },
});

export default SettingsScreen;