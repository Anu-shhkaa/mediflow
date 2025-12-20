import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {
  Title,
  Paragraph,
  Button,
  Card,
  IconButton,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';

import { theme } from '../config/theme';

interface Medicine {
  name: string;
  usage: string;
}

interface HistoryEntry {
  id: string;
  medicines: Medicine[];
  timestamp: string;
}

const HistoryScreen = () => {
  const navigation = useNavigation<any>();
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const historyData = await AsyncStorage.getItem('prescriptionHistory') || '[]';
      const historyArray = JSON.parse(historyData);
      setHistory(historyArray);
    } catch (error) {
      console.error('Error loading history:', error);
      Alert.alert('Error', 'Unable to load history');
    }
  };

  const clearHistory = async () => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to clear all prescription history?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.removeItem('prescriptionHistory');
              setHistory([]);
            } catch (error) {
              console.error('Error clearing history:', error);
              Alert.alert('Error', 'Unable to clear history');
            }
          },
        },
      ]
    );
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const viewDetails = (entry: HistoryEntry) => {
    navigation.navigate('Result', { medicines: entry.medicines });
  };

  if (history.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Icon name="history" size={64} color={theme.colors.textSecondary} />
        <Title style={styles.emptyTitle}>No History Yet</Title>
        <Paragraph style={styles.emptyText}>
          Your analyzed prescriptions will appear here
        </Paragraph>
        <Button
          mode="contained"
          onPress={() => navigation.navigate('Scan')}
          style={styles.scanButton}
        >
          Scan Prescription
        </Button>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Title style={styles.title}>Prescription History</Title>
        <Button
          mode="text"
          onPress={clearHistory}
          style={styles.clearButton}
          labelStyle={styles.clearButtonText}
        >
          Clear All
        </Button>
      </View>

      <View style={styles.historyContainer}>
        {history.map((entry) => (
          <Card key={entry.id} style={styles.historyCard}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <View style={styles.dateContainer}>
                  <Icon name="calendar" size={16} color={theme.colors.textSecondary} />
                  <Text style={styles.dateText}>{formatDate(entry.timestamp)}</Text>
                </View>
                <Text style={styles.medicineCount}>
                  {entry.medicines.length} medicine{entry.medicines.length !== 1 ? 's' : ''}
                </Text>
              </View>

              <View style={styles.medicinesPreview}>
                {entry.medicines.slice(0, 2).map((medicine, index) => (
                  <Text key={index} style={styles.medicinePreview}>
                    • {medicine.name}
                  </Text>
                ))}
                {entry.medicines.length > 2 && (
                  <Text style={styles.moreText}>
                    +{entry.medicines.length - 2} more...
                  </Text>
                )}
              </View>

              <Button
                mode="outlined"
                onPress={() => viewDetails(entry)}
                style={styles.viewButton}
                labelStyle={styles.viewButtonText}
              >
                View Details
              </Button>
            </Card.Content>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: theme.colors.background,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 32,
  },
  scanButton: {
    marginTop: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  clearButton: {
    marginTop: 0,
  },
  clearButtonText: {
    color: theme.colors.error,
  },
  historyContainer: {
    marginBottom: 24,
  },
  historyCard: {
    marginBottom: 16,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginLeft: 4,
  },
  medicineCount: {
    fontSize: 14,
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  medicinesPreview: {
    marginBottom: 16,
  },
  medicinePreview: {
    fontSize: 16,
    color: theme.colors.text,
    marginBottom: 4,
  },
  moreText: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  viewButton: {
    alignSelf: 'flex-start',
  },
  viewButtonText: {
    fontSize: 14,
  },
});

export default HistoryScreen;
