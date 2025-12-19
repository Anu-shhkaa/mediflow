import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';

const VoiceAssistantScreen = () => {
  const [isListening, setIsListening] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, text: 'Hello! I\'m your MediFlow voice assistant. How can I help you today?', type: 'assistant' },
  ]);

  const commonQuestions = [
    'What should I take now?',
    'When is my next dose?',
    'Are there any food interactions?',
    'What are the side effects?',
    'Can I take it with milk?',
    'I missed a dose, what should I do?',
  ];

  const simulateVoiceInput = (question: string) => {
    setIsListening(true);
    
    // Add user message
    setMessages(prev => [...prev, { id: Date.now(), text: question, type: 'user' }]);
    
    // Simulate AI response after delay
    setTimeout(() => {
      let response = '';
      
      if (question.includes('take now')) {
        response = 'Based on your schedule, you should take Paracetamol 500mg now. Next dose is at 8 PM.';
      } else if (question.includes('next dose')) {
        response = 'Your next dose is Paracetamol at 8 PM today.';
      } else if (question.includes('food interaction') || question.includes('milk')) {
        response = 'Avoid dairy products with antibiotics. For other medications, take with food unless specified otherwise.';
      } else if (question.includes('side effect')) {
        response = 'Common side effects may include nausea or drowsiness. If you experience severe symptoms, contact your doctor.';
      } else if (question.includes('missed')) {
        response = 'If you missed a dose, take it as soon as you remember. If it\'s almost time for the next dose, skip the missed one.';
      } else {
        response = 'I recommend checking your medication schedule in the app. For specific concerns, please consult your doctor.';
      }
      
      setMessages(prev => [...prev, { id: Date.now() + 1, text: response, type: 'assistant' }]);
      setIsListening(false);
    }, 1500);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Voice Assistant</Text>
        <Text style={styles.headerSubtitle}>Ask me anything about your medications</Text>
      </View>

      {/* Chat Area */}
      <ScrollView style={styles.chatContainer} contentContainerStyle={styles.chatContent}>
        {messages.map((message) => (
          <View
            key={message.id}
            style={[
              styles.messageBubble,
              message.type === 'user' ? styles.userBubble : styles.assistantBubble,
            ]}
          >
            <Text style={[
              styles.messageText,
              message.type === 'user' ? styles.userText : styles.assistantText,
            ]}>
              {message.text}
            </Text>
          </View>
        ))}
        
        {isListening && (
          <View style={styles.listeningIndicator}>
            <Text style={styles.listeningText}>Listening...</Text>
            <View style={styles.wave}>
              <View style={[styles.waveDot, styles.wave1]} />
              <View style={[styles.waveDot, styles.wave2]} />
              <View style={[styles.waveDot, styles.wave3]} />
            </View>
          </View>
        )}
      </ScrollView>

      {/* Quick Questions */}
      <View style={styles.questionsContainer}>
        <Text style={styles.questionsTitle}>Quick Questions:</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {commonQuestions.map((question, index) => (
            <TouchableOpacity
              key={index}
              style={styles.questionChip}
              onPress={() => simulateVoiceInput(question)}
              disabled={isListening}
            >
              <Text style={styles.questionText}>{question}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Voice Button */}
      <TouchableOpacity
        style={[styles.voiceButton, isListening && styles.listeningButton]}
        onPress={() => !isListening && simulateVoiceInput('What should I take now?')}
        disabled={isListening}
      >
        <Text style={styles.voiceButtonIcon}>{isListening ? '🎤' : '🎤'}</Text>
        <Text style={styles.voiceButtonText}>
          {isListening ? 'Listening...' : 'Tap to speak'}
        </Text>
      </TouchableOpacity>

      {/* Language Options */}
      <View style={styles.languageContainer}>
        <Text style={styles.languageLabel}>Language:</Text>
        <View style={styles.languageOptions}>
          <TouchableOpacity style={styles.languageButton}>
            <Text style={styles.languageText}>English</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.languageButton, styles.languageButtonActive]}>
            <Text style={[styles.languageText, styles.languageTextActive]}>हिंदी</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.languageButton}>
            <Text style={styles.languageText}>தமிழ்</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    backgroundColor: '#4CAF50',
    padding: 20,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    opacity: 0.9,
    marginTop: 5,
  },
  chatContainer: {
    flex: 1,
    padding: 15,
  },
  chatContent: {
    paddingBottom: 20,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 15,
    marginBottom: 10,
  },
  userBubble: {
    backgroundColor: '#2196F3',
    alignSelf: 'flex-end',
    borderBottomRightRadius: 5,
  },
  assistantBubble: {
    backgroundColor: '#FFFFFF',
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 5,
    elevation: 2,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  userText: {
    color: '#FFFFFF',
  },
  assistantText: {
    color: '#333',
  },
  listeningIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
  },
  listeningText: {
    fontSize: 14,
    color: '#666',
    marginRight: 10,
  },
  wave: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  waveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
    marginHorizontal: 2,
  },
  wave1: {
    height: 4,
  },
  wave2: {
    height: 8,
  },
  wave3: {
    height: 12,
  },
  questionsContainer: {
    padding: 15,
    backgroundColor: '#FFFFFF',
  },
  questionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  questionChip: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 10,
  },
  questionText: {
    fontSize: 12,
    color: '#2196F3',
  },
  voiceButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    margin: 15,
    borderRadius: 25,
    elevation: 3,
  },
  listeningButton: {
    backgroundColor: '#FF9800',
  },
  voiceButtonIcon: {
    fontSize: 24,
    marginRight: 10,
  },
  voiceButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  languageContainer: {
    padding: 15,
    backgroundColor: '#FFFFFF',
  },
  languageLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 10,
  },
  languageOptions: {
    flexDirection: 'row',
  },
  languageButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#DDD',
    marginRight: 10,
  },
  languageButtonActive: {
    backgroundColor: '#4CAF50',
    borderColor: '#4CAF50',
  },
  languageText: {
    fontSize: 12,
    color: '#666',
  },
  languageTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
});

export default VoiceAssistantScreen;