import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
  Platform,
} from 'react-native';
import { 
  Card, 
  Title, 
  Paragraph, 
  Button, 
  IconButton, 
  Chip,
  Divider,
  FAB,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useNavigation } from '@react-navigation/native';
import moment from 'moment';

// Import hooks and services
import { Medication as MedType } from '../hooks/useMedications'; // import the type
import { Medication, Interaction } from '../types/medication.types';

import { useAuth } from '../services/useAuth';
import { useMedications } from '../hooks/useMedications';
import { useNotifications } from '../hooks/useNotifications';
import { NavigationHelper } from '../config/navigation';
import { theme } from '../config/theme';
import { ROUTES, MEDICATION_CONFIG, INTERACTION_SEVERITY } from '../config/constants';

import { formatTime, getGreeting } from '../utils/formatters';

// Import components
import MedicationCard from '../components/medication/MedicationCard';
import EmptyState from '../components/common/EmptyState';
import Loader from '../components/common/Loader';

// Define proper interfaces based on your data structure
// interface Interaction {
//   type: string;
//   message: string;
//   severity: string;
// }

// Extend MedType to include all required properties for MedicationCard
// interface MedicationWithExtras extends MedType{
//   userId: string;
//   createdAt: string;
//   updatedAt: string;
//   interactions?: Interaction[];
// }

interface NextDose {
  medication: string;
  time: string;
  dosage: string;
  medicationId: string;
}

interface InteractionAlert {
  medication: string;
  type: string;
  message: string;
  severity: string;
}

interface User {
  id: string;
  email: string;
  personalInfo?: {
    name?: string;
    age?: number;
  };
}

interface Reminder {
  title: string;
  time: string;
}

const HomeScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { medications, isLoading, fetchMedications } = useMedications();
  const { upcomingReminders } = useNotifications();
  
  const [refreshing, setRefreshing] = useState(false);
  const [todaysMedications, setTodaysMedications] = useState<Medication[]>([]);

  const [nextDose, setNextDose] = useState<NextDose | null>(null);
  const [interactionAlerts, setInteractionAlerts] = useState<InteractionAlert[]>([]);
  
  useEffect(() => {
    if (medications.length > 0) {
      calculateNextDose();
      filterTodaysMedications();
      checkInteractions();
    }
  }, [medications]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchMedications();
    setRefreshing(false);
  };

  const calculateNextDose = () => {
    const now = moment();
    let nextDoseFound: NextDose | null = null;

    medications.forEach((medication) => {
      // Cast to Medication to ensure we have the right type
      const med = medication as Medication;
      med.timing?.forEach((schedule) => {
        if (!schedule.taken) {
          const doseTime = moment(schedule.time, "HH:mm");
          if (doseTime.isAfter(now)) {
            if (!nextDoseFound || doseTime.isBefore(moment(nextDoseFound.time, "HH:mm"))) {
              nextDoseFound = {
                medication: med.name,
                time: schedule.time,
                dosage: `${med.dosage.value} ${med.dosage.unit}`,
                medicationId: med.id,
              };
            }
          }
        }
      });
    });

    setNextDose(nextDoseFound);
  };

  const filterTodaysMedications = () => {
    const today = moment().format('YYYY-MM-DD');
    const todaysMeds = medications
      .filter(med => {
        const medObj = med as Medication;
        const startDate = moment(medObj.startDate);
        const endDate = medObj.endDate ? moment(medObj.endDate) : null;
        return startDate.isSameOrBefore(today) && (!endDate || endDate.isSameOrAfter(today));
      })
      .map(med => med as Medication); // Cast to exact type
  
    setTodaysMedications(todaysMeds);
  };
  
  const checkInteractions = () => {
    const alerts: InteractionAlert[] = [];
    
    medications.forEach(med => {
      const medObj = med as Medication;
      medObj.interactions?.forEach((interaction: Interaction) => {
        if (interaction.severity === "high") {
          alerts.push({
            medication: medObj.name,
            type: interaction.type,
            message: interaction.description, // now use description from imported type
            severity: interaction.severity,
          });
        }
      });
      
    });
    
    setInteractionAlerts(alerts);
  };

  const quickActions = [
    {
      id: 1,
      title: 'Scan Rx',
      icon: 'camera',
      color: theme.colors.primary,
      onPress: () => NavigationHelper.toScanPrescription(),
    },
    {
      id: 2,
      title: 'Add Med',
      icon: 'pill',
      color: theme.colors.secondary,
      onPress: () => NavigationHelper.toAddMedication(),
    },
    {
      id: 3,
      title: 'Voice Help',
      icon: 'microphone',
      color: theme.colors.info,
      onPress: () => NavigationHelper.toVoiceAssistant(),
    },
    {
      id: 4,
      title: 'Emergency',
      icon: 'card-account-details',
      color: theme.colors.emergency,
      onPress: () => NavigationHelper.toEmergencyCard(),
    },
  ];

  const renderGreeting = () => (
    <View style={styles.greetingContainer}>
      <View>
        <Text style={styles.greetingText}>{getGreeting()},</Text>
        <Text style={styles.userName}>{user?.personalInfo?.name || 'User'}</Text>
      </View>
      <IconButton
        icon="account-circle"
        size={40}
        onPress={() => NavigationHelper.toProfile()}
        iconColor={theme.colors.primary}
      />
    </View>
  );

  const renderNextDoseCard = () => {
    if (!nextDose) return null;
    
    return (
      <Card style={styles.nextDoseCard} mode="elevated">
        <Card.Content>
          <View style={styles.nextDoseHeader}>
            <Icon name="clock-alert" size={24} color={theme.colors.warning} />
            <Title style={styles.nextDoseTitle}>Next Dose</Title>
          </View>
          <View style={styles.nextDoseContent}>
            <Text style={styles.medicationName}>{nextDose.medication}</Text>
            <Text style={styles.doseTime}>{formatTime(nextDose.time)}</Text>
            <Text style={styles.dosage}>{nextDose.dosage}</Text>
          </View>
          <Button
            mode="contained"
            onPress={() => 
              NavigationHelper.toMedicationDetails(nextDose.medicationId)
            }
            style={styles.viewButton}
          >
            View Details
          </Button>
        </Card.Content>
      </Card>
    );
  };

  const renderQuickActions = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.quickActions}>
        {quickActions.map(action => (
          <TouchableOpacity
            key={action.id}
            style={styles.actionButton}
            onPress={action.onPress}
          >
            <View style={[styles.actionIcon, { backgroundColor: action.color }]}>
              <Icon name={action.icon} size={24} color="#FFF" />
            </View>
            <Text style={styles.actionText}>{action.title}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderTodaysMedications = () => {
    if (todaysMedications.length === 0) {
      return (
        <EmptyState
          icon="pill"
          title="No Medications Today"
          description="Add medications to get started"
          actionText="Add Medication"
          onAction={() => NavigationHelper.toAddMedication()}
        />
      );
    }

    return (
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today's Medications</Text>
          <Button
            mode="text"
            onPress={() => NavigationHelper.toMedications()}
            compact
          >
            View All
          </Button>
        </View>
        {todaysMedications.slice(0, 3).map(medication => (
          <MedicationCard
            key={medication.id}
            medication={medication} // Now properly typed as Medication
            onPress={() => NavigationHelper.toMedicationDetails(medication.id)}
          />
        ))}
      </View>
    );
  };

  const renderInteractionAlerts = () => {
    if (interactionAlerts.length === 0) return null;
    
    return (
      <Card style={styles.warningCard} mode="outlined">
        <Card.Content>
          <View style={styles.warningHeader}>
            <Icon name="alert-circle" size={24} color={theme.colors.error} />
            <Title style={styles.warningTitle}>Interaction Alert</Title>
          </View>
          {interactionAlerts.slice(0, 2).map((alert, index) => (
            <View key={index} style={styles.alertItem}>
              <Icon name="alert" size={16} color={theme.colors.error} />
              <Paragraph style={styles.alertText}>{alert.message}</Paragraph>
            </View>
          ))}
          {interactionAlerts.length > 2 && (
            <Button
              mode="text"
              onPress={() => NavigationHelper.toInteractionCheck()}
              compact
            >
              View {interactionAlerts.length - 2} more alerts
            </Button>
          )}
        </Card.Content>
      </Card>
    );
  };

  if (isLoading) {
    return <Loader />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {renderGreeting()}
        
        {renderNextDoseCard()}
        
        {renderQuickActions()}
        
        <Divider style={styles.divider} />
        
        {renderTodaysMedications()}
        
        {renderInteractionAlerts()}
        
        {/* Upcoming Reminders */}
        {upcomingReminders.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Upcoming Reminders</Text>
            {upcomingReminders.slice(0, 3).map((reminder: Reminder, index: number) => (
              <Card key={index} style={styles.reminderCard}>
                <Card.Content style={styles.reminderContent}>
                  <Icon name="bell" size={20} color={theme.colors.primary} />
                  <View style={styles.reminderText}>
                    <Text style={styles.reminderTitle}>{reminder.title}</Text>
                    <Text style={styles.reminderTime}>
                      {formatTime(reminder.time)}
                    </Text>
                  </View>
                </Card.Content>
              </Card>
            ))}
          </View>
        )}
      </ScrollView>
      
      <FAB
        style={styles.fab}
        icon="plus"
        onPress={() => NavigationHelper.toScanPrescription()}
        color="#FFF"
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollView: {
    flex: 1,
  },
  greetingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 8 : 16,
    paddingBottom: 16,
    backgroundColor: theme.colors.surface,
  },
  greetingText: {
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  nextDoseCard: {
    margin: 16,
    backgroundColor: theme.colors.primaryLight,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.primary,
  },
  nextDoseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  nextDoseTitle: {
    marginLeft: 8,
    fontSize: 18,
    color: theme.colors.primaryDark,
  },
  nextDoseContent: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  medicationName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 4,
  },
  doseTime: {
    fontSize: 32,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginVertical: 8,
  },
  dosage: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    marginBottom: 16,
  },
  viewButton: {
    backgroundColor: theme.colors.primary,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  actionButton: {
    alignItems: 'center',
    width: '23%',
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionText: {
    fontSize: 12,
    fontWeight: '500',
    color: theme.colors.text,
    textAlign: 'center',
  },
  divider: {
    marginHorizontal: 16,
    marginVertical: 24,
  },
  warningCard: {
    marginHorizontal: 16,
    marginBottom: 24,
    borderColor: theme.colors.error,
    backgroundColor: theme.colors.error + '10',
  },
  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  warningTitle: {
    marginLeft: 8,
    fontSize: 16,
    color: theme.colors.error,
  },
  alertItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  alertText: {
    marginLeft: 8,
    flex: 1,
    color: theme.colors.text,
  },
  reminderCard: {
    marginBottom: 8,
  },
  reminderContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reminderText: {
    marginLeft: 12,
    flex: 1,
  },
  reminderTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
  },
  reminderTime: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.primary,
  },
});

export default HomeScreen;