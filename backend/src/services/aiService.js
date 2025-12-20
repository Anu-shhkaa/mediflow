const { Gpt4All } = require('gpt4all');
const path = require('path');

class AIService {
  constructor() {
    this.model = null;
    this.modelPath = process.env.GPT4ALL_MODEL_PATH || 
                    path.join(__dirname, '../../models/ggml-gpt4all-j-v1.3-groovy.bin');
    this.initializeModel();
  }

  async initializeModel() {
    try {
      this.model = new Gpt4All(this.modelPath);
      await this.model.init();
      await this.model.open();
      console.log('✅ GPT4All Model loaded successfully');
    } catch (error) {
      console.error('❌ Failed to load GPT4All model:', error);
    }
  }

  async answerMedicationQuestion(question, context) {
    if (!this.model) {
      return this.fallbackResponse(question);
    }

    try {
      const prompt = this.buildMedicationPrompt(question, context);
      
      const response = await this.model.prompt(prompt, {
        maxTokens: 150,
        temperature: 0.3
      });

      return {
        success: true,
        answer: response.trim(),
        source: 'gpt4all',
        confidence: 0.85
      };
    } catch (error) {
      console.error('AI Response Error:', error);
      return this.fallbackResponse(question);
    }
  }

  buildMedicationPrompt(question, context) {
    return `You are MediFlow, a medication assistant. Answer questions about medications clearly and simply.

Context about user's medications:
${JSON.stringify(context, null, 2)}

User Question: ${question}

Rules:
1. Answer in simple language
2. Be precise about dosages and timing
3. Mention any important precautions
4. If unsure, say "Please consult your doctor"

Answer:`;
  }

  fallbackResponse(question) {
    const fallbackAnswers = {
      'what should i take now': 'Check your medication schedule in the app. Take only what is due now.',
      'when should i take': 'Please check the timing in your prescription or consult your doctor.',
      'side effects': 'Possible side effects vary by medication. Check the leaflet or consult your doctor.',
      'food interaction': 'Some medicines interact with food. Check the interaction alerts in the app.',
      'missed dose': 'If you missed a dose, take it as soon as you remember unless it\'s almost time for next dose.'
    };

    const lowerQuestion = question.toLowerCase();
    for (const [key, answer] of Object.entries(fallbackAnswers)) {
      if (lowerQuestion.includes(key)) {
        return {
          success: true,
          answer: answer,
          source: 'fallback',
          confidence: 0.7
        };
      }
    }

    return {
      success: true,
      answer: 'I recommend checking with your healthcare provider for accurate information.',
      source: 'fallback',
      confidence: 0.5
    };
  }

  async checkInteractions(medications) {
    // This would integrate with DrugBank API
    // For demo, using rule-based checking
    const interactions = [];
    
    const interactionRules = [
      {
        drugs: ['warfarin', 'aspirin', 'ibuprofen'],
        type: 'drug-drug',
        severity: 'high',
        message: 'Increased risk of bleeding'
      },
      {
        drugs: ['tetracycline', 'doxycycline'],
        food: 'dairy',
        type: 'food-drug',
        severity: 'medium',
        message: 'Avoid with dairy products - reduces effectiveness'
      },
      {
        drugs: ['metformin'],
        food: 'alcohol',
        type: 'food-drug',
        severity: 'high',
        message: 'Avoid alcohol - risk of lactic acidosis'
      }
    ];

    medications.forEach(med => {
      interactionRules.forEach(rule => {
        if (rule.drugs.some(drug => med.name.toLowerCase().includes(drug))) {
          interactions.push({
            medication: med.name,
            type: rule.type,
            severity: rule.severity,
            message: rule.message,
            action: this.getActionForSeverity(rule.severity)
          });
        }
      });
    });

    return interactions;
  }

  getActionForSeverity(severity) {
    const actions = {
      'high': '🚨 IMMEDIATE ATTENTION NEEDED - Consult doctor',
      'medium': '⚠️ Be cautious - Follow precautions',
      'low': 'ℹ️ Information - Maintain awareness'
    };
    return actions[severity] || 'Consult healthcare provider';
  }
}

module.exports = new AIService();