import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';

const ScanScreen = () => {
  const [scanResult, setScanResult] = useState<any>(null);

  const demoPrescription = {
    doctor: 'Dr. Sharma',
    date: '2025-12-19',
    medications: [
      { name: 'Paracetamol', dosage: '500mg', frequency: 'Twice Daily', duration: '5 days' },
      { name: 'Vitamin C', dosage: '500mg', frequency: 'Once Daily', duration: '10 days' },
    ],
  };

  const simulateScan = () => {
    setScanResult({
      success: true,
      data: demoPrescription,
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.cameraPlaceholder}>
        <Text style={styles.cameraText}>📸</Text>
        <Text style={styles.cameraLabel}>Prescription Scanner</Text>
        
        <TouchableOpacity style={styles.scanButton} onPress={simulateScan}>
          <Text style={styles.scanButtonText}>Simulate Scan</Text>
        </TouchableOpacity>
      </View>

      {scanResult ? (
        <ScrollView style={styles.resultContainer}>
          <Text style={styles.resultTitle}>Scan Results</Text>
          <View style={styles.resultCard}>
            <Text style={styles.doctorName}>{scanResult.data.doctor}</Text>
            {scanResult.data.medications.map((med: any, index: number) => {
  return (
    <React.Fragment key={`med-${index}`}>
      <View style={styles.medicationItem}>
        <Text style={styles.medName}>{med.name}</Text>
        <Text style={styles.medDetails}>
          {med.dosage} • {med.frequency}
        </Text>
      </View>
    </React.Fragment>
  );
})}


          </View>
        </ScrollView>
      ) : (
        <View style={styles.instructionsPanel}>
          <Text style={styles.instructionsTitle}>How to scan:</Text>
          <Text style={styles.instruction}>1. Place prescription on flat surface</Text>
          <Text style={styles.instruction}>2. Ensure good lighting</Text>
          <Text style={styles.instruction}>3. Hold phone steady</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  cameraPlaceholder: {
    backgroundColor: '#333',
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraText: {
    fontSize: 80,
    marginBottom: 10,
  },
  cameraLabel: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 20,
  },
  scanButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 30,
    paddingVertical: 10,
    borderRadius: 20,
  },
  scanButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultContainer: {
    flex: 1,
    padding: 20,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  resultCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 10,
  },
  doctorName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  medicationItem: {
    backgroundColor: '#F5F5F5',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  medName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  medDetails: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  instructionsPanel: {
    padding: 20,
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  instruction: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
});

export default ScanScreen;