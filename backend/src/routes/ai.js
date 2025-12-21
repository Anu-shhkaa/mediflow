const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const User = require('../models/User');
const Medication = require('../models/Medication');
// const AIService = require('../services/aiService');
const TranslationService = require('../services/translationService');
const InteractionService = require('../services/interactionService');
const logger = require('../utils/logger');
const AIService = {
  answerMedicationQuestion: async (question, context) => {
    return {
      answer: "AI service is temporarily unavailable. Please try again later.",
      source: "fallback",
      confidence: 0
    };
  },
  checkInteractions: async (medications) => {
    return [];
  },
  getMedicationInfo: async (name, language) => {
    return {
      description: "Information temporarily unavailable",
      dosage: "Consult your doctor",
      sideEffects: ["Unknown"],
      precautions: ["Consult healthcare provider"]
    };
  },
  getEmergencyAdvice: async (context) => {
    return "Please contact emergency services immediately for urgent medical concerns.";
  }
};
// All routes require authentication
router.use(authMiddleware.authenticate);

// Ask medication question
router.post('/ask', async (req, res) => {
  try {
    const { question, language = 'en' } = req.body;
    const userId = req.user.id;

    if (!question || question.trim().length < 3) {
      return res.status(400).json({
        success: false,
        error: 'Question must be at least 3 characters long'
      });
    }

    // Get user's current medications for context
    const user = await User.findById(userId);
    const medications = await Medication.find({ 
      user: userId,
      status: 'active'
    }).limit(10);

    // Prepare context for AI
    const context = {
      user: {
        name: user.personalInfo.name,
        age: user.personalInfo.age,
        language: user.preferences?.language || 'en'
      },
      medications: medications.map(med => ({
        name: med.name,
        dosage: med.dosage,
        frequency: med.frequency,
        instructions: med.instructions
      }))
    };

    // Get AI response
    const aiResponse = await AIService.answerMedicationQuestion(question, context);

    // Translate if needed
    let translatedResponse = aiResponse.answer;
    if (language !== 'en') {
      const translation = await TranslationService.translateText(
        aiResponse.answer,
        language
      );
      if (translation.success) {
        translatedResponse = translation.translatedText;
      }
    }

    // Log the interaction
    logger.info(`AI Question: ${question}`, { 
      userId, 
      source: aiResponse.source,
      confidence: aiResponse.confidence 
    });

    res.json({
      success: true,
      data: {
        question,
        answer: translatedResponse,
        source: aiResponse.source,
        confidence: aiResponse.confidence,
        language,
        timestamp: new Date().toISOString(),
        disclaimer: 'This information is for educational purposes only. Please consult your healthcare provider for medical advice.'
      }
    });

  } catch (error) {
    logger.error('AI question error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process your question'
    });
  }
});
router.post('/interactions', async (req, res) => {
  const { medicines } = req.body;

  if (!Array.isArray(medicines)) {
    return res.status(400).json({ error: 'Invalid medicines list' });
  }

  const interactions = await InteractionService.analyze(medicines);
  res.json({ interactions });
});
// Voice-based question
router.post('/voice-ask', async (req, res) => {
  try {
    const { audioBase64, language = 'en' } = req.body;

    if (!audioBase64) {
      return res.status(400).json({
        success: false,
        error: 'No audio provided'
      });
    }

    // In production, use speech-to-text service
    // For demo, we'll simulate with text input
    const transcribedText = req.body.transcribedText || "What medicine should I take now?";
    
    // Process as text question
    req.body.question = transcribedText;
    req.body.language = language;
    
    return await router.post('/ask').handle(req, res);

  } catch (error) {
    logger.error('Voice question error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process voice question'
    });
  }
});

// Check medication interactions
router.post('/check-interactions', async (req, res) => {
  try {
    const { medications } = req.body;
    const userId = req.user.id;

    if (!medications || !Array.isArray(medications) || medications.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Medications array is required'
      });
    }

    // Check interactions
    const interactions = await AIService.checkInteractions(medications);

    // Get user's current medications to check against
    const userMedications = await Medication.find({ 
      user: userId,
      status: 'active'
    });

    // Check for interactions with existing medications
    const allMedications = [
      ...medications,
      ...userMedications.map(med => ({ name: med.name }))
    ];

    const allInteractions = await AIService.checkInteractions(allMedications);

    res.json({
      success: true,
      data: {
        interactions: allInteractions,
        summary: {
          totalInteractions: allInteractions.length,
          highSeverity: allInteractions.filter(i => i.severity === 'high').length,
          mediumSeverity: allInteractions.filter(i => i.severity === 'medium').length,
          lowSeverity: allInteractions.filter(i => i.severity === 'low').length
        },
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Interaction check error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to check interactions'
    });
  }
});

// Get medication information
router.get('/medication-info/:medicationName', async (req, res) => {
  try {
    const { medicationName } = req.params;
    const { language = 'en' } = req.query;

    if (!medicationName) {
      return res.status(400).json({
        success: false,
        error: 'Medication name is required'
      });
    }

    // Get information from AI service
    const info = await AIService.getMedicationInfo(medicationName, language);

    res.json({
      success: true,
      data: {
        name: medicationName,
        ...info,
        language,
        source: 'ai-database',
        lastUpdated: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Medication info error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get medication information'
    });
  }
});

// Emergency assistant
router.post('/emergency-assistant', async (req, res) => {
  try {
    const { symptoms, currentMedications, language = 'en' } = req.body;
    const userId = req.user.id;

    if (!symptoms || symptoms.trim().length < 5) {
      return res.status(400).json({
        success: false,
        error: 'Please describe your symptoms'
      });
    }

    // Get user info for context
    const user = await User.findById(userId);
    const userMeds = await Medication.find({ 
      user: userId,
      status: 'active'
    });

    const context = {
      user: {
        name: user.personalInfo.name,
        age: user.personalInfo.age,
        bloodGroup: user.personalInfo.bloodGroup,
        allergies: user.medicalProfile?.allergies || []
      },
      currentMedications: userMeds.map(med => med.name),
      reportedSymptoms: symptoms,
      reportedMedications: currentMedications || []
    };

    // Get emergency advice
    const emergencyAdvice = await AIService.getEmergencyAdvice(context);

    // Translate if needed
    let translatedAdvice = emergencyAdvice;
    if (language !== 'en') {
      const translation = await TranslationService.translateText(
        emergencyAdvice,
        language
      );
      if (translation.success) {
        translatedAdvice = translation.translatedText;
      }
    }

    // Log emergency request
    logger.warn('Emergency assistant used', { 
      userId, 
      symptoms: symptoms.substring(0, 100) 
    });

    res.json({
      success: true,
      data: {
        advice: translatedAdvice,
        urgency: 'high', // Always high for emergency
        immediateActions: [
          'Contact emergency services if severe symptoms',
          'Do not take additional medication without consulting doctor',
          'Keep emergency contacts accessible'
        ],
        disclaimer: 'THIS IS NOT A SUBSTITUTE FOR EMERGENCY MEDICAL CARE. CALL EMERGENCY SERVICES IMMEDIATELY FOR SERIOUS SYMPTOMS.',
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Emergency assistant error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process emergency request'
    });
  }
});

module.exports = router;

