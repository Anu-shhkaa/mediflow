const axios = require('axios');

class TranslationService {
  constructor() {
    this.baseURL = process.env.LIBRETRANSLATE_URL || 'https://libretranslate.com';
    this.apiKey = process.env.LIBRETRANSLATE_API_KEY;
  }

  async translateText(text, targetLang = 'hi') {
    try {
      const response = await axios.post(`${this.baseURL}/translate`, {
        q: text,
        source: 'en',
        target: targetLang,
        format: 'text',
        api_key: this.apiKey
      });

      return {
        success: true,
        translatedText: response.data.translatedText,
        originalText: text
      };
    } catch (error) {
      console.error('Translation Error:', error);
      
      // Fallback: Return original text if translation fails
      return {
        success: false,
        translatedText: text,
        originalText: text,
        error: error.message
      };
    }
  }

  async translateMedicationInstructions(medications, targetLang) {
    const translatedMeds = [];
    
    for (const med of medications) {
      const translatedInstructions = await this.translateText(
        med.instructions || 'Take as directed by doctor',
        targetLang
      );
      
      translatedMeds.push({
        ...med,
        translatedInstructions: translatedInstructions.translatedText,
        language: targetLang
      });
    }
    
    return translatedMeds;
  }

  getSupportedLanguages() {
    return [
      { code: 'hi', name: 'Hindi' },
      { code: 'bn', name: 'Bengali' },
      { code: 'ta', name: 'Tamil' },
      { code: 'te', name: 'Telugu' },
      { code: 'mr', name: 'Marathi' },
      { code: 'gu', name: 'Gujarati' },
      { code: 'ml', name: 'Malayalam' },
      { code: 'kn', name: 'Kannada' },
      { code: 'en', name: 'English' }
    ];
  }
}

module.exports = new TranslationService();