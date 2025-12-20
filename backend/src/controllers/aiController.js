const AIService = require('../services/aiService');
const TranslationService = require('../services/translationService');
const Medication = require('../models/Medication');
const User = require('../models/User');
const logger = require('../utils/logger');

class AIController {
  async askQuestion(req, res) {
    try {
      const userId = req.user.id;
      const { question, language = 'en', context = {} } = req.body;

      if (!question || question.trim().length < 3) {
        return res.status(400).json({
          success: false,
          error: 'Question must be at least 3 characters long'
        });
      }

      // Get user context
      const user = await User.findById(userId).select('personalInfo preferences');
      const medications = await Medication.find({ 
        user: userId,
        status: 'active'
      }).select('name dosage frequency instructions interactions');

      // Prepare enhanced context
      const enhancedContext = {
        user: {
          name: user.personalInfo.name,
          age: user.personalInfo.age,
          language: user.preferences?.language || 'en',
          ...context.user
        },
        medications: medications.map(med => ({
          name: med.name,
          dosage: med.dosage,
          frequency: med.frequency,
          instructions: med.instructions,
          interactions: med.interactions || []
        })),
        timestamp: new Date().toISOString(),
        questionContext: context.questionContext || 'general'
      };

      // Get AI response
      const startTime = Date.now();
      const aiResponse = await AIService.answerMedicationQuestion(question, enhancedContext);
      const processingTime = Date.now() - startTime;

      // Translate if needed
      let translatedResponse = aiResponse.answer;
      let translationDetails = null;
      
      if (language !== 'en') {
        const translation = await TranslationService.translateText(
          aiResponse.answer,
          language
        );
        
        if (translation.success) {
          translatedResponse = translation.translatedText;
          translationDetails = {
            sourceLanguage: 'en',
            targetLanguage: language,
            translationService: 'libretranslate'
          };
        }
      }

      // Log the interaction
      logger.info('AI Question answered', {
        userId,
        questionLength: question.length,
        processingTime,
        source: aiResponse.source,
        confidence: aiResponse.confidence,
        language
      });

      // Prepare sources and references
      const sources = this.getQuestionSources(question, enhancedContext);

      res.json({
        success: true,
        data: {
          question: question.trim(),
          answer: translatedResponse,
          metadata: {
            source: aiResponse.source,
            confidence: aiResponse.confidence,
            processingTime: `${processingTime}ms`,
            language,
            translation: translationDetails,
            timestamp: new Date().toISOString(),
            contextUsed: {
              medicationsCount: medications.length,
              hasUserInfo: !!user.personalInfo.name
            }
          },
          sources,
          followUpQuestions: this.generateFollowUpQuestions(question, translatedResponse),
          disclaimer: 'This information is AI-generated and should not replace professional medical advice. Always consult your healthcare provider.'
        }
      });

    } catch (error) {
      logger.error('AI question error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process your question. Please try again.'
      });
    }
  }

  async checkInteractions(req, res) {
    try {
      const userId = req.user.id;
      const { medications, includeExisting = true } = req.body;

      if (!medications || !Array.isArray(medications) || medications.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'Medications array is required'
        });
      }

      // Validate medications array
      const validMedications = medications.filter(med => 
        med && med.name && med.name.trim().length > 0
      );

      if (validMedications.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'No valid medications provided'
        });
      }

      // Get existing medications if requested
      let existingMedications = [];
      if (includeExisting) {
        existingMedications = await Medication.find({ 
          user: userId,
          status: 'active'
        }).select('name dosage');
      }

      // Combine all medications
      const allMedications = [
        ...validMedications,
        ...existingMedications.map(med => ({ name: med.name }))
      ];

      // Check interactions
      const startTime = Date.now();
      const interactions = await AIService.checkInteractions(allMedications);
      const processingTime = Date.now() - startTime;

      // Categorize interactions
      const categorizedInteractions = {
        high: interactions.filter(i => i.severity === 'high'),
        medium: interactions.filter(i => i.severity === 'medium'),
        low: interactions.filter(i => i.severity === 'low')
      };

      // Generate recommendations
      const recommendations = this.generateInteractionRecommendations(
        categorizedInteractions,
        allMedications
      );

      // Log interaction check
      logger.info('Interaction check performed', {
        userId,
        medicationsCount: allMedications.length,
        interactionsCount: interactions.length,
        processingTime,
        highSeverityCount: categorizedInteractions.high.length
      });

      res.json({
        success: true,
        data: {
          medications: allMedications.map(m => m.name),
          interactions: categorizedInteractions,
          summary: {
            total: interactions.length,
            high: categorizedInteractions.high.length,
            medium: categorizedInteractions.medium.length,
            low: categorizedInteractions.low.length,
            hasCritical: categorizedInteractions.high.length > 0
          },
          recommendations,
          metadata: {
            processingTime: `${processingTime}ms`,
            timestamp: new Date().toISOString(),
            medicationsChecked: allMedications.length,
            sources: ['AI Model', 'Drug Interaction Database']
          },
          warning: categorizedInteractions.high.length > 0 ? 
            '⚠️ HIGH severity interactions detected. Consult your doctor immediately.' : 
            null
        }
      });

    } catch (error) {
      logger.error('Interaction check error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to check interactions'
      });
    }
  }

  async getMedicationInfo(req, res) {
    try {
      const { medicationName } = req.params;
      const { language = 'en', detailed = false } = req.query;

      if (!medicationName || medicationName.trim().length < 2) {
        return res.status(400).json({
          success: false,
          error: 'Valid medication name is required'
        });
      }

      // Get medication information
      const startTime = Date.now();
      const medicationInfo = await AIService.getMedicationInfo(medicationName, detailed);
      const processingTime = Date.now() - startTime;

      // Translate if needed
      if (language !== 'en' && medicationInfo.description) {
        const translation = await TranslationService.translateText(
          medicationInfo.description,
          language
        );
        
        if (translation.success) {
          medicationInfo.description = translation.translatedText;
          medicationInfo.translated = true;
          medicationInfo.originalDescription = medicationInfo.description;
        }
      }

      // Get similar medications
      const similarMedications = await this.getSimilarMedications(medicationName);

      res.json({
        success: true,
        data: {
          name: medicationName,
          ...medicationInfo,
          similarMedications,
          metadata: {
            processingTime: `${processingTime}ms`,
            timestamp: new Date().toISOString(),
            source: medicationInfo.source || 'ai-database',
            confidence: medicationInfo.confidence || 0.8,
            language
          },
          disclaimer: 'Information is for educational purposes only. Consult healthcare professional.'
        }
      });

    } catch (error) {
      logger.error('Medication info error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get medication information'
      });
    }
  }

  async emergencyAssistant(req, res) {
    try {
      const userId = req.user.id;
      const { symptoms, currentMedications, severity = 'unknown', language = 'en' } = req.body;

      if (!symptoms || symptoms.trim().length < 5) {
        return res.status(400).json({
          success: false,
          error: 'Please describe your symptoms in detail'
        });
      }

      // Get user information
      const user = await User.findById(userId).select('personalInfo medicalProfile');
      const activeMedications = await Medication.find({ 
        user: userId,
        status: 'active'
      }).select('name dosage frequency');

      // Prepare emergency context
      const emergencyContext = {
        user: {
          name: user.personalInfo.name,
          age: user.personalInfo.age,
          bloodGroup: user.personalInfo.bloodGroup,
          allergies: user.medicalProfile?.allergies || [],
          conditions: user.medicalProfile?.chronicConditions || []
        },
        symptoms: symptoms.trim(),
        reportedMedications: currentMedications || [],
        currentMedications: activeMedications.map(med => ({
          name: med.name,
          dosage: med.dosage,
          frequency: med.frequency
        })),
        severity: this.assessSymptomSeverity(symptoms),
        timestamp: new Date().toISOString()
      };

      // Get emergency advice
      const startTime = Date.now();
      const emergencyAdvice = await AIService.getEmergencyAdvice(emergencyContext);
      const processingTime = Date.now() - startTime;

      // Translate if needed
      let translatedAdvice = emergencyAdvice.advice;
      if (language !== 'en') {
        const translation = await TranslationService.translateText(
          emergencyAdvice.advice,
          language
        );
        
        if (translation.success) {
          translatedAdvice = translation.translatedText;
        }
      }

      // Determine urgency level
      const urgency = this.determineUrgencyLevel(emergencyContext.symptoms, emergencyContext.severity);

      // Generate emergency contacts
      const emergencyContacts = this.generateEmergencyContacts(user.medicalProfile?.emergencyContact);

      // Log emergency request
      logger.warn('Emergency assistant used', {
        userId,
        symptoms: symptoms.substring(0, 100),
        severity: emergencyContext.severity,
        urgency,
        processingTime
      });

      res.json({
        success: true,
        data: {
          assessment: {
            symptoms: symptoms.trim(),
            severity: emergencyContext.severity,
            urgency,
            likelyCauses: emergencyAdvice.likelyCauses || [],
            redFlags: emergencyAdvice.redFlags || []
          },
          advice: translatedAdvice,
          immediateActions: [
            'Stay calm and assess the situation',
            'If experiencing severe symptoms, call emergency services immediately',
            'Do not take additional medication without consulting a doctor',
            'Keep emergency contacts accessible',
            ...(emergencyAdvice.immediateActions || [])
          ],
          emergencyContacts,
          followUpSteps: emergencyAdvice.followUpSteps || [
            'Monitor symptoms closely',
            'Contact your primary care physician',
            'Seek urgent care if symptoms worsen'
          ],
          medicationConsiderations: emergencyAdvice.medicationConsiderations || [],
          metadata: {
            processingTime: `${processingTime}ms`,
            timestamp: new Date().toISOString(),
            userId,
            source: 'ai-emergency-assistant'
          },
          criticalWarning: urgency === 'high' ? 
            '🚨 THIS IS NOT A SUBSTITUTE FOR EMERGENCY MEDICAL CARE. CALL EMERGENCY SERVICES IMMEDIATELY FOR SEVERE SYMPTOMS LIKE CHEST PAIN, DIFFICULTY BREATHING, OR SEVERE ALLERGIC REACTIONS.' : 
            null
        }
      });

    } catch (error) {
      logger.error('Emergency assistant error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process emergency request'
      });
    }
  }

  async voiceAssistant(req, res) {
    try {
      const userId = req.user.id;
      const { audioBase64, language = 'en', transcribedText } = req.body;

      if (!audioBase64 && !transcribedText) {
        return res.status(400).json({
          success: false,
          error: 'Either audio or transcribed text is required'
        });
      }

      let text = transcribedText;
      
      // If audio provided but no text, use speech-to-text (simulated here)
      if (audioBase64 && !transcribedText) {
        // In production, integrate with speech-to-text service
        // For demo, we'll use a simulated response
        text = "What medicine should I take now?";
      }

      // Process as text question
      const questionResponse = await this.askQuestion({
        user: { id: userId },
        body: { 
          question: text,
          language,
          context: { questionContext: 'voice' }
        }
      }, {
        json: (response) => response
      });

      // Generate voice response text
      const voiceResponse = this.generateVoiceResponse(
        questionResponse.data.answer,
        language
      );

      res.json({
        success: true,
        data: {
          input: {
            text,
            hasAudio: !!audioBase64,
            language
          },
          response: questionResponse.data,
          voiceResponse,
          metadata: {
            timestamp: new Date().toISOString(),
            interactionType: 'voice',
            language
          }
        }
      });

    } catch (error) {
      logger.error('Voice assistant error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process voice request'
      });
    }
  }

  // Helper methods
  getQuestionSources(question, context) {
    const sources = [];
    
    // Add medication-specific sources
    if (context.medications && context.medications.length > 0) {
      sources.push({
        type: 'user_medications',
        count: context.medications.length,
        description: 'Based on your current medications'
      });
    }

    // Add general medical sources
    sources.push(
      {
        type: 'medical_database',
        name: 'DrugBank',
        description: 'Medication interaction database'
      },
      {
        type: 'clinical_guidelines',
        name: 'NIH Guidelines',
        description: 'Clinical practice guidelines'
      }
    );

    // Check if question is about specific medication
    const medicationKeywords = ['take', 'dose', 'side effect', 'interaction', 'when'];
    const hasMedicationKeywords = medicationKeywords.some(keyword => 
      question.toLowerCase().includes(keyword)
    );

    if (hasMedicationKeywords) {
      sources.push({
        type: 'medication_education',
        name: 'Medication Education Database',
        description: 'Patient education materials'
      });
    }

    return sources;
  }

  generateFollowUpQuestions(originalQuestion, answer) {
    const followUps = [];
    
    if (originalQuestion.toLowerCase().includes('take')) {
      followUps.push(
        'What if I miss a dose?',
        'Can I take this with food?',
        'What are the side effects?'
      );
    } else if (originalQuestion.toLowerCase().includes('interaction')) {
      followUps.push(
        'What foods should I avoid?',
        'Can I drink alcohol with this?',
        'Are there any other medications to avoid?'
      );
    } else {
      followUps.push(
        'Can you explain that in simpler terms?',
        'What should I do if I experience side effects?',
        'How should I store this medication?'
      );
    }

    return followUps.slice(0, 3); // Return max 3 follow-up questions
  }

  generateInteractionRecommendations(interactions, medications) {
    const recommendations = [];
    
    // High severity interactions
    if (interactions.high.length > 0) {
      recommendations.push({
        type: 'critical',
        title: '⚠️ IMMEDIATE ACTION REQUIRED',
        description: 'High severity interactions detected. Do not take these medications together.',
        actions: [
          'Contact your doctor immediately',
          'Do not take these medications together',
          'Seek emergency care if you experience severe symptoms'
        ],
        medications: interactions.high.flatMap(i => [i.medication1, i.medication2])
      });
    }

    // Medium severity interactions
    if (interactions.medium.length > 0) {
      recommendations.push({
        type: 'warning',
        title: '⚠️ CAUTION REQUIRED',
        description: 'Moderate interactions detected. Monitor closely and consult your doctor.',
        actions: [
          'Consult your doctor about these interactions',
          'Monitor for side effects',
          'Consider timing adjustments'
        ],
        medications: interactions.medium.flatMap(i => [i.medication1, i.medication2])
      });
    }

    // General recommendations
    recommendations.push({
      type: 'general',
      title: '💡 General Medication Safety Tips',
      description: 'Best practices for medication management',
      tips: [
        'Always take medications as prescribed',
        'Keep an updated medication list',
        'Inform all healthcare providers about all medications',
        'Use one pharmacy for all prescriptions',
        'Store medications properly'
      ]
    });

    return recommendations;
  }

  async getSimilarMedications(medicationName) {
    // This would normally query a medication database
    // For demo, return mock data
    return [
      { name: 'Generic equivalent', similarity: 0.95 },
      { name: 'Alternative in same class', similarity: 0.85 },
      { name: 'Different formulation', similarity: 0.75 }
    ];
  }

  assessSymptomSeverity(symptoms) {
    const lowerSymptoms = symptoms.toLowerCase();
    
    // High severity indicators
    const highSeverityIndicators = [
      'chest pain', 'difficulty breathing', 'severe pain', 'unconscious',
      'bleeding heavily', 'severe allergic', 'stroke', 'heart attack',
      'sudden weakness', 'vision loss', 'seizure'
    ];
    
    // Medium severity indicators
    const mediumSeverityIndicators = [
      'fever', 'vomiting', 'diarrhea', 'rash', 'dizziness',
      'moderate pain', 'infection', 'swelling'
    ];
    
    for (const indicator of highSeverityIndicators) {
      if (lowerSymptoms.includes(indicator)) {
        return 'high';
      }
    }
    
    for (const indicator of mediumSeverityIndicators) {
      if (lowerSymptoms.includes(indicator)) {
        return 'medium';
      }
    }
    
    return 'low';
  }

  determineUrgencyLevel(symptoms, severity) {
    if (severity === 'high') return 'high';
    if (severity === 'medium') return 'medium';
    return 'low';
  }

  generateEmergencyContacts(emergencyContact) {
    const contacts = [];
    
    // Add user's emergency contact
    if (emergencyContact) {
      contacts.push({
        type: 'personal',
        name: emergencyContact.name,
        relationship: emergencyContact.relationship,
        phone: emergencyContact.phone,
        priority: 1
      });
    }
    
    // Add standard emergency services
    contacts.push(
      {
        type: 'emergency',
        name: 'Emergency Services',
        phone: '112 or 911',
        description: 'Police, Fire, Ambulance',
        priority: 0
      },
      {
        type: 'medical',
        name: 'Poison Control',
        phone: '1-800-222-1222',
        description: '24/7 Poison Help',
        priority: 2
      }
    );
    
    return contacts.sort((a, b) => a.priority - b.priority);
  }

  generateVoiceResponse(text, language) {
    // Simplify text for voice response
    let voiceText = text
      .replace(/\[.*?\]/g, '') // Remove brackets
      .replace(/\(.*?\)/g, '') // Remove parentheses
      .replace(/\s+/g, ' ') // Remove extra spaces
      .trim();
    
    // Add voice-friendly formatting
    if (voiceText.length > 200) {
      voiceText = voiceText.substring(0, 197) + '...';
    }
    
    return {
      text: voiceText,
      language,
      estimatedDuration: Math.ceil(voiceText.length / 10) // Rough estimate in seconds
    };
  }
}

module.exports = new AIController();