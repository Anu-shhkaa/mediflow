import { useState } from 'react';

interface VoiceResponse {
  success: boolean;
  answer: string;
  confidence: number;
}

export const useVoice = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastResponse, setLastResponse] = useState('');

  const startRecording = async () => {
    setIsRecording(true);
    setTranscript('');
    // Mock recording for demo
    setTimeout(() => {
      setTranscript('What should I take now?');
      setIsRecording(false);
    }, 2000);
  };

  const stopRecording = async () => {
    setIsRecording(false);
  };

  const processVoiceCommand = async (text: string): Promise<VoiceResponse> => {
    setIsProcessing(true);
    try {
      // Mock AI response for demo
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const lowerText = text.toLowerCase();
      let answer = '';
      
      if (lowerText.includes('what should i take') || lowerText.includes('what medicine')) {
        answer = 'Based on your schedule, you should take Paracetamol now. Next dose is at 8:00 PM.';
      } else if (lowerText.includes('when') && lowerText.includes('take')) {
        answer = 'Your next medication is Paracetamol at 8:00 PM. Morning dose was taken at 8:00 AM.';
      } else if (lowerText.includes('side effect')) {
        answer = 'Common side effects include nausea and headache. Contact your doctor if you experience severe symptoms.';
      } else {
        answer = 'I can help with medication questions. Ask me about your schedule, dosages, or interactions.';
      }
      
      const response: VoiceResponse = {
        success: true,
        answer,
        confidence: 0.8,
      };
      
      setLastResponse(answer);
      return response;
    } catch (error) {
      const fallback: VoiceResponse = {
        success: false,
        answer: 'Sorry, I encountered an error. Please try again.',
        confidence: 0,
      };
      return fallback;
    } finally {
      setIsProcessing(false);
    }
  };

  const clearTranscript = () => {
    setTranscript('');
    setLastResponse('');
  };

  return {
    isRecording,
    transcript,
    isProcessing,
    lastResponse,
    startRecording,
    stopRecording,
    processVoiceCommand,
    clearTranscript,
  };
};