// import Voice from 'react-native-voice';
// import * as Speech from 'expo-speech';
// import { Platform } from 'react-native';

// import { apiService } from '../api';
// import { LANGUAGES } from '../../config/constants';

// interface VoiceCommand {
//   transcript: string;
//   confidence: number;
//   language: string;
// }

// interface VoiceResponse {
//   success: boolean;
//   answer: string;
//   confidence: number;
//   shouldSpeak?: boolean;
// }

// class VoiceService {
//   private static instance: VoiceService;
//   private isInitialized = false;

//   private constructor() {}

//   static getInstance(): VoiceService {
//     if (!VoiceService.instance) {
//       VoiceService.instance = new VoiceService();
//     }
//     return VoiceService.instance;
//   }

//   async initialize(): Promise<void> {
//     if (this.isInitialized) return;

//     try {
//       // Initialize voice recognition
//       if (Platform.OS === 'ios') {
//         // iOS setup
//         await Voice.requestSpeechRecognitionPermission();
//       } else {
//         // Android setup
//         await Voice.requestSpeechRecognitionPermission();
//       }

//       this.isInitialized = true;
//     } catch (error) {
//       console.error('Failed to initialize voice service:', error);
//       throw error;
//     }
//   }

//   async startListening(language: string = 'en-US'): Promise<void> {
//     try {
//       await Voice.start(language);
//     } catch (error) {
//       console.error('Voice start error:', error);
//       throw error;
//     }
//   }

//   async stopListening(): Promise<VoiceCommand> {
//     try {
//       await Voice.stop();
//       const results = await Voice.getSpeechRecognitionServices();
      
//       return {
//         transcript: results[0] || '',
//         confidence: 0.8, // Default confidence
//         language: 'en',
//       };
//     } catch (error) {
//       console.error('Voice stop error:', error);
//       throw error;
//     }
//   }

//   async processCommand(
//     transcript: string, 
//     context?: any, 
//     language: string = 'en'
//   ): Promise<VoiceResponse> {
//     try {
//       // Send to backend for AI processing
//       const response = await apiService.post('/ai/process-voice', {
//         transcript,
//         context,
//         language,
//       });

//       if (response.data.success) {
//         return {
//           success: true,
//           answer: response.data.answer,
//           confidence: response.data.confidence,
//           shouldSpeak: true,
//         };
//       } else {
//         return this.getFallbackResponse(transcript);
//       }
//     } catch (error) {
//       console.error('Voice processing error:', error);
//       return this.getFallbackResponse(transcript);
//     }
//   }

//   private getFallbackResponse(transcript: string): VoiceResponse {
//     const lowerTranscript = transcript.toLowerCase();
    
//     // Common medication questions
//     if (lowerTranscript.includes('what should i take') || lowerTranscript.includes('what medicine')) {
//       return {
//         success: true,
//         answer: 'Please check your medication schedule in the app for the current time.',
//         confidence: 0.7,
//         shouldSpeak: true,
//       };
//     }
    
//     if (lowerTranscript.includes('when') && lowerTranscript.includes('take')) {
//       return {
//         success: true,
//         answer: 'Medication times are shown in your schedule. You can also check the medication details.',
//         confidence: 0.7,
//         shouldSpeak: true,
//       };
//     }
    
//     if (lowerTranscript.includes('side effect')) {
//       return {
//         success: true,
//         answer: 'Please check the medication information or consult your doctor for side effects.',
//         confidence: 0.6,
//         shouldSpeak: true,
//       };
//     }
    
//     if (lowerTranscript.includes('interaction') || lowerTranscript.includes('food')) {
//       return {
//         success: true,
//         answer: 'Check the interaction alerts in your medication details or use the interaction checker.',
//         confidence: 0.7,
//         shouldSpeak: true,
//       };
//     }
    
//     // Default response
//     return {
//       success: true,
//       answer: 'I can help with medication questions. Ask me about your schedule, dosages, or interactions.',
//       confidence: 0.5,
//       shouldSpeak: true,
//     };
//   }

//   async speak(text: string, language: string = 'en'): Promise<void> {
//     try {
//       await Speech.speak(text, {
//         language,
//         pitch: 1,
//         rate: 0.8,
//         voice: 'com.apple.ttsbundle.Samantha-compact', // iOS voice
//       });
//     } catch (error) {
//       console.error('Speech error:', error);
//       // Fallback to simple TTS
//       Speech.speak(text, { language, rate: 0.8 });
//     }
//   }

//   stopSpeaking(): void {
//     Speech.stop();
//   }

//   getSupportedLanguages(): string[] {
//     return LANGUAGES.map(lang => {
//       if (Platform.OS === 'ios') {
//         return `${lang.code}-${lang.code.toUpperCase()}`;
//       }
//       return `${lang.code}-${lang.code.toUpperCase()}`;
//     });
//   }

//   async checkPermission(): Promise<boolean> {
//     try {
//       if (Platform.OS === 'ios') {
//         const status = await Voice.getSpeechRecognitionPermission();
//         return status === 'authorized';
//       } else {
//         const status = await Voice.getSpeechRecognitionPermission();
//         return status === 'authorized';
//       }
//     } catch (error) {
//       console.error('Permission check error:', error);
//       return false;
//     }
//   }

//   async requestPermission(): Promise<boolean> {
//     try {
//       if (Platform.OS === 'ios') {
//         const status = await Voice.requestSpeechRecognitionPermission();
//         return status === 'authorized';
//       } else {
//         const status = await Voice.requestSpeechRecognitionPermission();
//         return status === 'authorized';
//       }
//     } catch (error) {
//       console.error('Permission request error:', error);
//       return false;
//     }
//   }

//   cleanup(): void {
//     Voice.destroy().catch(() => {});
//     Speech.stop();
//     this.isInitialized = false;
//   }
// }

// export const voiceService = VoiceService.getInstance();