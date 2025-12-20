import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
} from 'react-native';
import { Card, Title, Paragraph, Button, Chip, Divider } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useRoute, useNavigation } from '@react-navigation/native';
import { theme } from '../config/theme';
import { formatTime, formatDate } from '../utils/formatters';

const MedicationDetailsScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { medicationId } = route.params as { medicationId: string };
  
  const [medication, setMedication] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Mock data for demo
    const mockMedication = {
      id: medicationId,
      name: 'Paracetamol',
      dosage: { value: 500, unit: 'mg' },
      frequency: 'Twice Daily',
      timing: [
        { time: '08:00', taken: false, label: 'Morning' },
        { time: '20:00', taken: true, label: 'Night' },
      ],
      instructions: 'Take after food. Avoid alcohol.',
      startDate: '2024-01-15',
      endDate: '2024-01-22',
      stock: { current: 10, total: 20 },
      interactions: [
        {
          type: 'drug-alcohol',
          substance: 'Alcohol',
          severity: 'high',
          description: 'Increased risk of liver damage',
          recommendation: 'Avoid alcohol completely',
        },
      ],
    };
    
    setMedication(mockMedication);
    setLoading(false);
  }, [medicationId]);

  if (loading || !medication) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text>Loading medication details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Card style={styles.headerCard}>
          <Card.Content>
            <Title style={styles.medicationName}>{medication.name}</Title>
            <Paragraph style={styles.dosage}>
              {medication.dosage.value} {medication.dosage.unit} • {medication.frequency}
            </Paragraph>
          </Card.Content>
        </Card>

        <Card style={styles.sectionCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Schedule</Title>
            {medication.timing.map((timeSlot: any, index: number) => (
              <View key={index} style={styles.timeSlot}>
                <View style={styles.timeSlotLeft}>
                  <Icon 
                    name={timeSlot.taken ? "check-circle" : "clock-outline"} 
                    size={24} 
                    color={timeSlot.taken ? theme.colors.primary : theme.colors.textSecondary} 
                  />
                  <View style={styles.timeSlotInfo}>
                    <Text style={styles.timeText}>{formatTime(timeSlot.time)}</Text>
                    <Text style={styles.timeLabel}>{timeSlot.label}</Text>
                  </View>
                </View>
                {!timeSlot.taken && (
                  <Button mode="contained" compact>
                    Mark as Taken
                  </Button>
                )}
              </View>
            ))}
          </Card.Content>
        </Card>

        {medication.instructions && (
          <Card style={styles.sectionCard}>
            <Card.Content>
              <Title style={styles.sectionTitle}>Instructions</Title>
              <Paragraph style={styles.instructions}>
                {medication.instructions}
              </Paragraph>
            </Card.Content>
          </Card>
        )}

        <Card style={styles.sectionCard}>
          <Card.Content>
            <Title style={styles.sectionTitle}>Duration</Title>
            <View style={styles.durationContainer}>
              <View style={styles.durationItem}>
                <Text style={styles.durationLabel}>Start Date</Text>
                <Text style={styles.durationValue}>{formatDate(medication.startDate)}</Text>
              </View>
              <View style={styles.durationItem}>
                <Text style={styles.durationLabel}>End Date</Text>
                <Text style={styles.durationValue}>{formatDate(medication.endDate)}</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {medication.stock && (
          <Card style={styles.sectionCard}>
            <Card.Content>
              <Title style={styles.sectionTitle}>Stock Information</Title>
              <View style={styles.stockContainer}>
                <View style={styles.stockItem}>
                  <Text style={styles.stockLabel}>Current Stock</Text>
                  <Text style={styles.stockValue}>{medication.stock.current}</Text>
                </View>
                <View style={styles.stockItem}>
                  <Text style={styles.stockLabel}>Total Stock</Text>
                  <Text style={styles.stockValue}>{medication.stock.total}</Text>
                </View>
              </View>
              {medication.stock.current < 5 && (
                <Chip icon="alert" style={styles.lowStockChip}>
                  Low Stock - Consider Refill
                </Chip>
              )}
            </Card.Content>
          </Card>
        )}

        {medication.interactions && medication.interactions.length > 0 && (
          <Card style={[styles.sectionCard, styles.warningCard]}>
            <Card.Content>
              <View style={styles.warningHeader}>
                <Icon name="alert-circle" size={24} color={theme.colors.error} />
                <Title style={styles.warningTitle}>Interaction Warning</Title>
              </View>
              {medication.interactions.map((interaction: any, index: number) => (
                <View key={index} style={styles.interactionItem}>
                  <Text style={styles.interactionSubstance}>
                    With: {interaction.substance}
                  </Text>
                  <Text style={styles.interactionDescription}>
                    {interaction.description}
                  </Text>
                  <Text style={styles.interactionRecommendation}>
                    {interaction.recommendation}
                  </Text>
                </View>
              ))}
            </Card.Content>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContainer: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerCard: {
    marginBottom: 16,
  },
  medicationName: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  dosage: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    marginTop: 4,
  },
  sectionCard: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  timeSlot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.background,
  },
  timeSlotLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeSlotInfo: {
    marginLeft: 12,
  },
  timeText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  timeLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  instructions: {
    fontSize: 16,
    lineHeight: 24,
    color: theme.colors.text,
  },
  durationContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  durationItem: {
    alignItems: 'center',
  },
  durationLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  durationValue: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  stockContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  stockItem: {
    alignItems: 'center',
  },
  stockLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 4,
  },
  stockValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  lowStockChip: {
    backgroundColor: theme.colors.error + '20',
    marginTop: 8,
  },
  warningCard: {
    backgroundColor: theme.colors.error + '10',
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.error,
  },
  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  warningTitle: {
    marginLeft: 8,
    fontSize: 18,
    color: theme.colors.error,
  },
  interactionItem: {
    marginBottom: 12,
    padding: 12,
    backgroundColor: theme.colors.surface,
    borderRadius: 8,
  },
  interactionSubstance: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 4,
  },
  interactionDescription: {
    fontSize: 14,
    color: theme.colors.text,
    marginBottom: 4,
  },
  interactionRecommendation: {
    fontSize: 14,
    color: theme.colors.primary,
    fontStyle: 'italic',
  },
});

export default MedicationDetailsScreen;