import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

const MedicationsScreen = () => {
  const medications = [
    {
      id: 1,
      name: 'Paracetamol',
      dosage: '500mg',
      frequency: 'Twice Daily',
      timing: ['08:00', '20:00'],
      remaining: 15,
      total: 30,
    },
    {
      id: 2,
      name: 'Vitamin D',
      dosage: '1000IU',
      frequency: 'Once Daily',
      timing: ['08:00'],
      remaining: 45,
      total: 60,
    },
    {
      id: 3,
      name: 'Metformin',
      dosage: '500mg',
      frequency: 'Twice Daily',
      timing: ['08:00', '20:00'],
      remaining: 20,
      total: 60,
    },
    {
      id: 4,
      name: 'Azithromycin',
      dosage: '250mg',
      frequency: 'Once Daily',
      timing: ['14:00'],
      remaining: 3,
      total: 3,
      warning: 'Last dose tomorrow',
    },
  ];

  const calculatePercentage = (remaining: number, total: number) => {
    return (remaining / total) * 100;
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>My Medications</Text>
      
      {medications.map((med) => (
        <View key={med.id} style={styles.medicationCard}>
          <View style={styles.medicationHeader}>
            <Text style={styles.medicationName}>{med.name}</Text>
            {med.warning && (
              <Text style={styles.warningText}>⚠️ {med.warning}</Text>
            )}
          </View>
          
          <Text style={styles.medicationDetails}>
            {med.dosage} • {med.frequency}
          </Text>
          
          <View style={styles.timingContainer}>
            <Text style={styles.timingLabel}>Timing:</Text>
            {med.timing.map((time, index) => (
              <Text key={index} style={styles.timingText}>{time}</Text>
            ))}
          </View>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${calculatePercentage(med.remaining, med.total)}%` }
                ]} 
              />
            </View>
            <Text style={styles.progressText}>
              {med.remaining} / {med.total} remaining
            </Text>
          </View>
          
          {med.id === 4 && (
            <View style={styles.interactionWarning}>
              <Text style={styles.interactionText}>
                ⚠️ Avoid dairy products with this medication
              </Text>
            </View>
          )}
        </View>
      ))}
      
      <View style={styles.statsCard}>
        <Text style={styles.statsTitle}>Medication Stats</Text>
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>4</Text>
            <Text style={styles.statLabel}>Active</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>3</Text>
            <Text style={styles.statLabel}>Today</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>1</Text>
            <Text style={styles.statLabel}>Low Stock</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  medicationCard: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    elevation: 2,
  },
  medicationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  medicationName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  warningText: {
    fontSize: 12,
    color: '#FF9800',
    fontWeight: '600',
  },
  medicationDetails: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  timingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  timingLabel: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    marginRight: 10,
  },
  timingText: {
    backgroundColor: '#E3F2FD',
    color: '#2196F3',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    marginRight: 8,
    fontSize: 12,
    fontWeight: '600',
  },
  progressContainer: {
    marginTop: 10,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E0E0E0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
  },
  progressText: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    textAlign: 'right',
  },
  interactionWarning: {
    backgroundColor: '#FFF8E1',
    padding: 10,
    borderRadius: 5,
    marginTop: 10,
    borderLeftWidth: 3,
    borderLeftColor: '#FF9800',
  },
  interactionText: {
    fontSize: 12,
    color: '#FF9800',
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 10,
    marginTop: 10,
    elevation: 2,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
});

export default MedicationsScreen;