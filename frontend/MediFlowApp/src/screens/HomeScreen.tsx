import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const HomeScreen = () => {
  const navigation = useNavigation<any>();

  const features = [
    { id: 1, title: 'Scan Rx', icon: '📸', screen: 'Scan', color: '#4CAF50' },
    { id: 2, title: 'Voice Help', icon: '🗣️', screen: 'VoiceAssistant', color: '#2196F3' },
    { id: 3, title: 'Medications', icon: '💊', screen: 'Medications', color: '#FF9800' },
    { id: 4, title: 'Emergency', icon: '🆘', action: 'emergency', color: '#F44336' },
  ];

  const medications = [
    { id: 1, name: 'Paracetamol', dose: '500mg', time: '14:00' },
    { id: 2, name: 'Vitamin D', dose: '1000IU', time: '08:00' },
    { id: 3, name: 'Metformin', dose: '500mg', time: '20:00' },
  ];

  const showEmergency = () => {
    alert('Emergency Information:\n\nName: Demo User\nAge: 70\nMedications: Paracetamol\nEmergency Contact: 9876543210\nAllergies: None');
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Good Morning!</Text>
          <Text style={styles.userName}>Demo User (70)</Text>
        </View>
        <Text style={styles.avatar}>👴</Text>
      </View>

      {/* Next Dose */}
      <View style={styles.nextDoseCard}>
        <Text style={styles.nextDoseTitle}>Next Dose</Text>
        <Text style={styles.nextDoseTime}>14:00</Text>
        <Text style={styles.medicationName}>Paracetamol 500mg</Text>
      </View>

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.quickActions}>
        {features.map((feature) => (
          <TouchableOpacity
            key={feature.id}
            style={styles.actionButton}
            onPress={() => 
              feature.action 
                ? showEmergency() 
                : navigation.navigate(feature.screen)
            }
          >
            <View style={[styles.actionIcon, { backgroundColor: feature.color }]}>
              <Text style={styles.actionIconText}>{feature.icon}</Text>
            </View>
            <Text style={styles.actionText}>{feature.title}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Current Medications */}
      <Text style={styles.sectionTitle}>Current Medications</Text>
      {medications.map((med) => (
        <View key={med.id} style={styles.medicationCard}>
          <View style={styles.medicationInfo}>
            <Text style={styles.medName}>{med.name}</Text>
            <Text style={styles.medDose}>{med.dose}</Text>
          </View>
          <Text style={styles.medTime}>{med.time}</Text>
        </View>
      ))}

      {/* Interaction Warning */}
      <View style={styles.warningCard}>
        <Text style={styles.warningIcon}>⚠️</Text>
        <View style={styles.warningText}>
          <Text style={styles.warningTitle}>Food Interaction Alert</Text>
          <Text style={styles.warningMessage}>Avoid dairy with antibiotics</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  greeting: {
    fontSize: 14,
    color: '#666',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  avatar: {
    fontSize: 40,
  },
  nextDoseCard: {
    backgroundColor: '#FFF3E0',
    margin: 15,
    padding: 20,
    borderRadius: 10,
    alignItems: 'center',
  },
  nextDoseTitle: {
    fontSize: 16,
    color: '#E65100',
    fontWeight: '600',
  },
  nextDoseTime: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FF9800',
    marginVertical: 10,
  },
  medicationName: {
    fontSize: 18,
    color: '#333',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 15,
    marginTop: 20,
    marginBottom: 10,
    color: '#333',
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
  },
  actionButton: {
    alignItems: 'center',
    width: '23%',
    marginBottom: 15,
  },
  actionIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
  },
  actionIconText: {
    fontSize: 24,
  },
  actionText: {
    fontSize: 12,
    textAlign: 'center',
    color: '#333',
  },
  medicationCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 15,
    marginBottom: 10,
    padding: 15,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  medicationInfo: {
    flex: 1,
  },
  medName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  medDose: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  medTime: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  warningCard: {
    backgroundColor: '#FFF8E1',
    margin: 15,
    padding: 15,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  warningIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  warningText: {
    flex: 1,
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF9800',
  },
  warningMessage: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
});



export default HomeScreen;