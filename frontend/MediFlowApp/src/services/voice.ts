import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import api  from './api';
import { LANGUAGES } from '../config/constants';

export interface VoiceCommand {
  transcript: string;
  confidence: number;
  language: string;
}

export interface VoiceResponse {
  success: boolean;
  answer: string;
  confidence: number;
  shouldSpeak?: boolean;
}

class VoiceService {
  private static instance: VoiceService;
  private isSpeaking = false;

  private constructor() {}

  static getInstance(): VoiceService {
    if (!VoiceService.instance) {
      VoiceService.instance = new VoiceService();
    }
    return VoiceService.instance;
  }

  async speak(text: string, language: string = 'en'): Promise<void> {
    if (this.isSpeaking) {
      this.stopSpeaking();
    }

    this.isSpeaking = true;
    
    try {
      await Speech.speak(text, {
        language: this.getSpeechLanguageCode(language),
        pitch: 1,
        rate: 0.8,
        onDone: () => {
          this.isSpeaking = false;
        },
        onError: () => {
          this.isSpeaking = false;
        },
      });
    } catch (error) {
      console.error('Speech error:', error);
      this.isSpeaking = false;
      throw error;
    }
  }

  stopSpeaking(): void {
    if (this.isSpeaking) {
      Speech.stop();
      this.isSpeaking = false;
    }
  }

  async processCommand(transcript: string, context?: any): Promise<VoiceResponse> {
    try {
      const response = await api.post('/ai/voice', {
        transcript,
        context,
        language: 'en',
      });

      if (response.data.success) {
        return {
          success: true,
          answer: response.data.answer,
          confidence: response.data.confidence || 0.8,
          shouldSpeak: true,
        };
      } else {
        return this.getFallbackResponse(transcript);
      }
    } catch (error) {
      console.error('Voice processing error:', error);
      return this.getFallbackResponse(transcript);
    }
  }

  private getFallbackResponse(transcript: string): VoiceResponse {
    const lowerTranscript = transcript.toLowerCase();
    
    // Handle common medication questions
    if (lowerTranscript.includes('what should i take') || 
        lowerTranscript.includes('what medicine')) {
      return {
        success: true,
        answer: 'Please check your medication schedule in the app for current medications.',
        confidence: 0.7,
        shouldSpeak: true,
      };
    }
    
    if (lowerTranscript.includes('when') && lowerTranscript.includes('take')) {
      return {
        success: true,
        answer: 'You can check medication times in your schedule. Morning doses are usually at 8 AM, afternoon at 2 PM, and evening at 8 PM.',
        confidence: 0.7,
        shouldSpeak: true,
      };
    }
    
    if (lowerTranscript.includes('side effect')) {
      return {
        success: true,
        answer: 'For information about side effects, please check the medication details or consult your healthcare provider.',
        confidence: 0.6,
        shouldSpeak: true,
      };
    }
    
    if (lowerTranscript.includes('interaction') || lowerTranscript.includes('food')) {
      return {
        success: true,
        answer: 'Check the interaction alerts in your medication details. Some medications should not be taken with certain foods or other medications.',
        confidence: 0.7,
        shouldSpeak: true,
      };
    }
    
    // Default response
    return {
      success: true,
      answer: 'I can help with medication questions. You can ask me about your schedule, dosages, or check for interactions.',
      confidence: 0.5,
      shouldSpeak: true,
    };
  }

  private getSpeechLanguageCode(language: string): string {
    const languageMap: Record<string, string> = {
      'en': 'en-US',
      'hi': 'hi-IN',
      'bn': 'bn-IN',
      'ta': 'ta-IN',
      'te': 'te-IN',
      'mr': 'mr-IN',
      'gu': 'gu-IN',
      'ml': 'ml-IN',
      'kn': 'kn-IN',
    };
    
    return languageMap[language] || 'en-US';
  }

  getSupportedLanguages() {
    return LANGUAGES.map(lang => ({
      code: lang.code,
      name: lang.name,
      speechCode: this.getSpeechLanguageCode(lang.code),
    }));
  }

  isSpeakingNow(): boolean {
    return this.isSpeaking;
  }
}

export const voiceService = VoiceService.getInstance();