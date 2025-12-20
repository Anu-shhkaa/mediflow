const OCRService = require('../services/ocrService');
const TranslationService = require('../services/translationService');
const AIService = require('../services/aiService');
const Prescription = require('../models/Prescription');

class PrescriptionController {
  async scanPrescription(req, res) {
    try {
      const { imageBase64, userId, language = 'en' } = req.body;
      
      if (!imageBase64) {
        return res.status(400).json({
          success: false,
          error: 'No image provided'
        });
      }

      // Extract text using Google ML Kit
      const ocrResult = await OCRService.extractTextFromImage(
        Buffer.from(imageBase64, 'base64')
      );

      if (!ocrResult.success) {
        return res.status(400).json(ocrResult);
      }

      // Translate if needed
      let translatedData = null;
      if (language !== 'en') {
        translatedData = await TranslationService.translateMedicationInstructions(
          ocrResult.medications,
          language
        );
      }

      // Check for interactions
      const interactions = await AIService.checkInteractions(ocrResult.medications);

      // Save to database
      const prescription = new Prescription({
        user: userId,
        imageData: imageBase64.substring(0, 1000) + '...', // Store truncated
        extractedText: ocrResult.text,
        medications: ocrResult.medications,
        translatedMedications: translatedData,
        interactions: interactions,
        confidence: ocrResult.confidence,
        language: language,
        scanDate: new Date()
      });

      await prescription.save();

      res.json({
        success: true,
        prescription: {
          id: prescription._id,
          medications: ocrResult.medications,
          translatedMedications: translatedData,
          interactions: interactions,
          confidence: ocrResult.confidence,
          rawText: ocrResult.text.substring(0, 500) // Truncated for response
        }
      });

    } catch (error) {
      console.error('Prescription Scan Error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process prescription'
      });
    }
  }

  async getPrescriptions(req, res) {
    try {
      const { userId } = req.params;
      const prescriptions = await Prescription.find({ user: userId })
        .sort({ scanDate: -1 })
        .select('-imageData'); // Exclude large image data

      res.json({
        success: true,
        prescriptions
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }

  async getPrescriptionDetails(req, res) {
    try {
      const { id } = req.params;
      const prescription = await Prescription.findById(id);

      if (!prescription) {
        return res.status(404).json({
          success: false,
          error: 'Prescription not found'
        });
      }

      res.json({
        success: true,
        prescription
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: error.message
      });
    }
  }
}

module.exports = new PrescriptionController();