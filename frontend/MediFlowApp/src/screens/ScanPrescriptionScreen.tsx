import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  Dimensions,
  Platform,
  SafeAreaView,
} from 'react-native';
import {
  Title,
  Paragraph,
  Button,
  IconButton,
  ActivityIndicator,
  Modal,
  Portal,
} from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { CameraView, Camera } from 'expo-camera';


import * as ImagePicker from 'expo-image-picker';
import { useNavigation } from '@react-navigation/native';

import { apiService } from '../services/api';
import { theme } from '../config/theme';
// Remove ERROR_MESSAGES and SUCCESS_MESSAGES if they don't exist
import { LANGUAGES } from '../config/constants';

const { width: screenWidth } = Dimensions.get('window');

interface ExtractedMedication {
  name: string;
  dosage: string;
  frequency: string;
  duration?: string;
  instructions?: string;
  timing: Array<{ time: string; label: string }>;
}

const ScanPrescriptionScreen = () => {
  const navigation = useNavigation<any>();

  const cameraRef = useRef<CameraView | null>(null);


  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [cameraType, setCameraType] = useState<'front' | 'back'>('back');

  const [flashMode, setFlashMode] = useState<'on' | 'off'>('off');

  const [isCameraReady, setIsCameraReady] = useState(false);

  const [imageUri, setImageUri] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');

  const [extractedData, setExtractedData] = useState<any>(null);
  const [medications, setMedications] = useState<ExtractedMedication[]>([]);
  const [confidence, setConfidence] = useState<number>(0);

  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [showLanguageModal, setShowLanguageModal] = useState(false);

  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    try {
      const { status: cameraStatus } =
        await Camera.requestCameraPermissionsAsync();
  
      const { status: galleryStatus } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
  
      setHasPermission(
        cameraStatus === 'granted' && galleryStatus === 'granted'
      );
    } catch (error) {
      console.error('Permission error:', error);
      setHasPermission(false);
    }
  };
  
  

  const toggleFlash = () => {
    setFlashMode(current => (current === 'off' ? 'on' : 'off'));
  };
  

  const toggleCameraType = () => {
    setCameraType(current => (current === 'back' ? 'front' : 'back'));
  };
  

  const takePicture = async () => {
    if (!cameraRef.current || !isCameraReady) return;

    try {
      const photo = await cameraRef.current?.takePictureAsync({
        quality: 0.8,
        base64: true,
      });
      

      setImageUri(photo.uri);
      await processImage(photo.uri);
    } catch (error) {
      console.error('Error taking picture:', error);
      Alert.alert('Error', 'Failed to take picture');
    }
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setImageUri(result.assets[0].uri);
        await processImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const processImage = async (uri: string) => {
    setIsProcessing(true);
    setProcessingStep('Extracting text...');

    try {
      // Simulate processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock extracted data for testing
      const mockMedication: ExtractedMedication = {
        name: 'Amoxicillin',
        dosage: '500mg',
        frequency: '3 times daily',
        duration: '10 days',
        instructions: 'Take with food',
        timing: [
          { time: '08:00', label: 'Morning' },
          { time: '14:00', label: 'Afternoon' },
          { time: '20:00', label: 'Evening' },
        ],
      };

      setMedications([mockMedication]);
      setConfidence(0.85);
      setProcessingStep('');
      setIsProcessing(false);
      
      Alert.alert(
        'Prescription Scanned',
        `Found: ${mockMedication.name} ${mockMedication.dosage}`,
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Add Medication', 
            onPress: () => navigation.navigate('Medications' as any, { 
              scannedMedication: mockMedication 
            })
          },
        ]
      );
    } catch (error) {
      console.error('Processing error:', error);
      Alert.alert('Error', 'Failed to process prescription');
      setIsProcessing(false);
      setProcessingStep('');
    }
  };

  const retakePhoto = () => {
    setImageUri(null);
    setMedications([]);
    setExtractedData(null);
  };

  const renderProcessingOverlay = () => (
    <View style={styles.overlay}>
      <View style={styles.processingBox}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.processingText}>{processingStep}</Text>
      </View>
    </View>
  );

  const renderExtractedData = () => {
    if (!medications.length) return null;

    return (
      <ScrollView style={styles.resultsContainer}>
        <Title style={styles.resultsTitle}>Extracted Information</Title>
        <View style={styles.confidenceBadge}>
          <Text style={styles.confidenceText}>
            Confidence: {(confidence * 100).toFixed(0)}%
          </Text>
        </View>

        {medications.map((med, index) => (
          <View key={index} style={styles.medicationCard}>
            <Text style={styles.medicationName}>{med.name}</Text>
            <Text style={styles.medicationDetail}>Dosage: {med.dosage}</Text>
            <Text style={styles.medicationDetail}>Frequency: {med.frequency}</Text>
            {med.duration && (
              <Text style={styles.medicationDetail}>Duration: {med.duration}</Text>
            )}
            {med.instructions && (
              <Text style={styles.medicationDetail}>
                Instructions: {med.instructions}
              </Text>
            )}
          </View>
        ))}

        <View style={styles.actionButtons}>
          <Button
            mode="outlined"
            onPress={retakePhoto}
            style={styles.button}
            icon="camera-retake"
          >
            Retake Photo
          </Button>
          <Button
            mode="contained"
            onPress={() => navigation.navigate('Medications' as any, { 
              scannedMedication: medications[0] 
            })}
            style={styles.button}
            icon="check"
          >
            Add Medication
          </Button>
        </View>
      </ScrollView>
    );
  };

  if (hasPermission === null) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Requesting permissions...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.centerContainer}>
        <Icon name="camera-off" size={80} color={theme.colors.error} />
        <Text style={styles.errorText}>Camera access required</Text>
        <Text style={styles.errorSubtext}>
          Please enable camera permissions in settings
        </Text>
        <Button
          mode="contained"
          onPress={requestPermissions}
          style={styles.permissionButton}
        >
          Grant Permission
        </Button>
        <Button
          mode="outlined"
          onPress={pickImage}
          style={styles.permissionButton}
        >
          Select from Gallery
        </Button>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {!imageUri ? (
        <View style={styles.cameraContainer}>
          <CameraView
  ref={cameraRef}
  style={styles.camera}
  facing={cameraType}
  flash={flashMode}
  onCameraReady={() => setIsCameraReady(true)}
>

            <View style={styles.cameraOverlay}>
              <View style={styles.cornerFrame} />
              <Text style={styles.overlayText}>
                Align prescription within the frame
              </Text>
            </View>

            <View style={styles.cameraControls}>
              <View style={styles.topControls}>
                <IconButton
                  icon="close"
                  iconColor="#fff"
                  size={28}
                  onPress={() => navigation.goBack()}
                  style={styles.controlButton}
                />
                <IconButton
                  icon={flashMode === 'on'
                    ? "flash" : "flash-off"}
                  iconColor="#fff"
                  size={28}
                  onPress={toggleFlash}
                  style={styles.controlButton}
                />
              </View>

              <View style={styles.bottomControls}>
                <IconButton
                  icon="image"
                  iconColor="#fff"
                  size={28}
                  onPress={pickImage}
                  style={styles.controlButton}
                />
                <TouchableOpacity
                  style={styles.captureButton}
                  onPress={takePicture}
                  disabled={!isCameraReady}
                >
                  <View style={styles.captureInner} />
                </TouchableOpacity>
                <IconButton
                  icon="camera-flip"
                  iconColor="#fff"
                  size={28}
                  onPress={toggleCameraType}
                  style={styles.controlButton}
                />
              </View>
            </View>
            </CameraView>
        </View>
      ) : (
        <View style={styles.previewContainer}>
          <Image source={{ uri: imageUri }} style={styles.previewImage} />
          
          <View style={styles.previewControls}>
            <Button
              mode="outlined"
              onPress={retakePhoto}
              icon="camera-retake"
              style={styles.previewButton}
            >
              Retake
            </Button>
            {!isProcessing && (
              <Button
                mode="contained"
                onPress={() => processImage(imageUri)}
                icon="check"
                style={styles.previewButton}
              >
                Process
              </Button>
            )}
          </View>

          {isProcessing && renderProcessingOverlay()}
          {!isProcessing && renderExtractedData()}
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  cameraOverlay: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cornerFrame: {
    width: 300,
    height: 400,
    borderWidth: 2,
    borderColor: '#fff',
    borderRadius: 12,
    backgroundColor: 'transparent',
  },
  overlayText: {
    color: '#fff',
    marginTop: 20,
    fontSize: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  cameraControls: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
    padding: 20,
  },
  topControls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  bottomControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  controlButton: {
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  captureInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
    borderWidth: 3,
    borderColor: '#000',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    marginTop: 20,
    fontSize: 16,
    color: theme.colors.text,
  },
  errorText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.error,
    marginTop: 20,
    marginBottom: 10,
  },
  errorSubtext: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: 30,
  },
  permissionButton: {
    marginTop: 10,
    width: '80%',
  },
  previewContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  previewImage: {
    flex: 1,
    resizeMode: 'contain',
  },
  previewControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 20,
    backgroundColor: '#000',
  },
  previewButton: {
    minWidth: 150,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingBox: {
    backgroundColor: '#fff',
    padding: 30,
    borderRadius: 15,
    alignItems: 'center',
    minWidth: 200,
  },
  processingText: {
    marginTop: 20,
    fontSize: 16,
    color: theme.colors.text,
  },
  resultsContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '50%',
  },
  resultsTitle: {
    textAlign: 'center',
    marginBottom: 15,
  },
  confidenceBadge: {
    backgroundColor: theme.colors.primary + '20',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 15,
    alignSelf: 'center',
    marginBottom: 20,
  },
  confidenceText: {
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  medicationCard: {
    backgroundColor: theme.colors.surface,
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  medicationName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: 5,
  },
  medicationDetail: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    marginBottom: 3,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
  },
  button: {
    minWidth: 150,
  },
});

export default ScanPrescriptionScreen;