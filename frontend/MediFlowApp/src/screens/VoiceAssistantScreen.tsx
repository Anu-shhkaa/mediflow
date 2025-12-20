import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Animated,
} from 'react-native';
import { Card, Title, Paragraph, Button, IconButton, Chip } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import * as Speech from 'expo-speech';

import { useVoice } from '../hooks/useVoice';
import { useMedications } from '../hooks/useMedications';
import { theme } from '../config/theme';
import { formatTime } from '../utils/formatters';

const VoiceAssistantScreen = () => {
  const { 
    isRecording, 
    transcript, 
    startRecording, 
    stopRecording, 
    clearTranscript,
    processVoiceCommand 
  } = useVoice();
  
  const { medications } = useMedications();
  const [response, setResponse] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [pulseAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    if (isRecording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isRecording]);

  const handleVoiceCommand = async () => {
    if (isRecording) {
      stopRecording();
      
      if (transcript.trim()) {
        // Remove the second parameter - medications
        const result = await processVoiceCommand(transcript);
        setResponse(result.answer);
        
        // Speak the response
        speakResponse(result.answer);
      }
    } else {
      clearTranscript();
      setResponse('');
      startRecording();
    }
  };

  const speakResponse = (text: string) => {
    setIsSpeaking(true);
    Speech.speak(text, {
      language: 'en',
      pitch: 1,
      rate: 0.8,
      onDone: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const commonQuestions = [
    { question: 'What should I take now?', icon: 'clock' },
    { question: 'When is my next dose?', icon: 'alarm' },
    { question: 'Did I take my morning medicine?', icon: 'check-circle' },
    { question: 'What are the side effects?', icon: 'alert' },
    { question: 'Can I take this with food?', icon: 'food' },
    { question: 'When should I refill my prescription?', icon: 'pill' },
  ];

  const renderCommonQuestions = () => (
    <View style={styles.section}>
      <Title style={styles.sectionTitle}>Common Questions</Title>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.questionsContainer}
      >
        {commonQuestions.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.questionChip}
            onPress={() => {
              setResponse('Processing...');
              setTimeout(() => {
                const answer = getPredefinedAnswer(item.question);
                setResponse(answer);
                speakResponse(answer);
              }, 1000);
            }}
          >
            <Icon name={item.icon} size={16} color={theme.colors.primary} />
            <Text style={styles.questionText}>{item.question}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const getPredefinedAnswer = (question: string): string => {
    const now = new Date();
    const currentHour = now.getHours();
    
    switch (question) {
      case 'What should I take now?':
        const currentMeds = medications.filter(med => 
          med.timing?.some(time => {
            const doseHour = parseInt(time.time.split(':')[0]);
            return Math.abs(doseHour - currentHour) <= 1;
          })
        );
        if (currentMeds.length > 0) {
          return `You should take: ${currentMeds.map(m => m.name).join(', ')}`;
        }
        return "No medications scheduled for this time.";
      
      case 'When is my next dose?':
        const nextDose = medications.flatMap(med => 
          med.timing?.map(time => ({
            medication: med.name,
            time: time.time,
            taken: time.taken,
          }))
        ).filter(dose => !dose.taken)
         .sort((a, b) => a.time.localeCompare(b.time))[0];
        
        if (nextDose) {
          return `Next dose is ${nextDose.medication} at ${formatTime(nextDose.time)}`;
        }
        return "No upcoming doses found.";
      
      default:
        return "I understand you asked about medications. For specific medical advice, please consult your healthcare provider.";
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.header}>
          <Icon name="robot-happy" size={60} color={theme.colors.primary} />
          <Title style={styles.title}>Voice Assistant</Title>
          <Paragraph style={styles.subtitle}>
            Ask questions about your medications in your own language
          </Paragraph>
        </View>

        <View style={styles.voiceSection}>
          <Animated.View style={[styles.voiceCircle, { transform: [{ scale: pulseAnim }] }]}>
            <TouchableOpacity
              style={[
                styles.voiceButton,
                isRecording && styles.recordingButton,
                isSpeaking && styles.speakingButton,
              ]}
              onPress={handleVoiceCommand}
            >
              <Icon
                name={isRecording ? 'microphone' : isSpeaking ? 'volume-high' : 'microphone-outline'}
                size={40}
                color="#FFF"
              />
            </TouchableOpacity>
          </Animated.View>
          
          <Text style={styles.voicePrompt}>
            {isRecording ? 'Listening... Speak now' : 
             isSpeaking ? 'Speaking...' : 
             'Tap to ask a question'}
          </Text>
          
          {transcript ? (
            <Card style={styles.transcriptCard}>
              <Card.Content>
                <Title>You said:</Title>
                <Paragraph style={styles.transcriptText}>{transcript}</Paragraph>
              </Card.Content>
            </Card>
          ) : null}
        </View>

        {renderCommonQuestions()}

        {response ? (
          <Card style={styles.responseCard}>
            <Card.Content>
              <View style={styles.responseHeader}>
                <Icon name="robot" size={24} color={theme.colors.primary} />
                <Title style={styles.responseTitle}>MediFlow Assistant</Title>
              </View>
              <Paragraph style={styles.responseText}>{response}</Paragraph>
              <View style={styles.responseActions}>
                <Button
                  mode="outlined"
                  onPress={() => speakResponse(response)}
                  icon="volume-high"
                  disabled={isSpeaking}
                >
                  {isSpeaking ? 'Speaking...' : 'Hear Again'}
                </Button>
                <Button
                  mode="text"
                  onPress={() => setResponse('')}
                  icon="close"
                >
                  Clear
                </Button>
              </View>
            </Card.Content>
          </Card>
        ) : null}

        <Card style={styles.tipsCard}>
          <Card.Content>
            <Title>Voice Assistant Tips</Title>
            <Paragraph style={styles.tipItem}>
              • Speak clearly and naturally
            </Paragraph>
            <Paragraph style={styles.tipItem}>
              • Ask about medication timing, dosage, or instructions
            </Paragraph>
            <Paragraph style={styles.tipItem}>
              • Available in multiple languages
            </Paragraph>
            <Paragraph style={styles.tipItem}>
              • Works offline for basic queries
            </Paragraph>
          </Card.Content>
        </Card>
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
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    marginTop: 10,
    fontSize: 28,
  },
  subtitle: {
    textAlign: 'center',
    color: theme.colors.textSecondary,
    marginTop: 5,
  },
  voiceSection: {
    alignItems: 'center',
    marginBottom: 30,
  },
  voiceCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: theme.colors.primary + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  voiceButton: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  recordingButton: {
    backgroundColor: theme.colors.error,
  },
  speakingButton: {
    backgroundColor: theme.colors.info,
  },
  voicePrompt: {
    fontSize: 16,
    color: theme.colors.textSecondary,
    marginBottom: 20,
  },
  transcriptCard: {
    width: '100%',
    marginTop: 20,
  },
  transcriptText: {
    fontSize: 16,
    color: theme.colors.text,
    marginTop: 10,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    marginBottom: 15,
    fontSize: 20,
  },
  questionsContainer: {
    paddingRight: 20,
  },
  questionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 25,
    marginRight: 10,
    elevation: 2,
  },
  questionText: {
    marginLeft: 8,
    fontSize: 14,
    color: theme.colors.text,
  },
  responseCard: {
    width: '100%',
    marginBottom: 30,
  },
  responseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  responseTitle: {
    marginLeft: 10,
  },
  responseText: {
    fontSize: 16,
    lineHeight: 24,
    color: theme.colors.text,
    marginBottom: 15,
  },
  responseActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tipsCard: {
    width: '100%',
  },
  tipItem: {
    marginBottom: 5,
    color: theme.colors.textSecondary,
  },
});

export default VoiceAssistantScreen;