const { ImageAnnotatorClient } = require('@google-cloud/vision');
const path = require('path');

class OCRService {
  constructor() {
    this.client = new ImageAnnotatorClient({
      keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
    });
  }

  async extractTextFromImage(imageBuffer) {
    try {
      const [result] = await this.client.textDetection({
        image: { content: imageBuffer.toString('base64') }
      });

      const detections = result.textAnnotations;
      if (detections && detections.length > 0) {
        const fullText = detections[0].description;
        
        // Parse medication information
        const medications = this.parseMedicationText(fullText);
        
        return {
          success: true,
          text: fullText,
          medications: medications,
          confidence: this.calculateConfidence(detections)
        };
      }

      return {
        success: false,
        error: 'No text detected in image'
      };
    } catch (error) {
      console.error('OCR Error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  parseMedicationText(text) {
    const medications = [];
    const lines = text.split('\n');
    
    // Common medication patterns
    const medicationPatterns = [
      /([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+(\d+\s*(?:mg|g|ml|tablet|tab|cap))\s+(?:for\s+)?(\d+\s*(?:days|weeks|months))?/i,
      /([A-Z][a-z]+)\s+(?:take|use)\s+(\d+)\s*(?:times?\s+a\s+day|daily|bd|tds|qid)/i,
      /([A-Z][a-z]+)\s+(\d+(?:mg|g|ml)?)\s*(?:-|x)\s*(\d+)/i
    ];

    lines.forEach(line => {
      for (const pattern of medicationPatterns) {
        const match = line.match(pattern);
        if (match) {
          const medication = {
            name: match[1].trim(),
            dosage: match[2] ? match[2].trim() : '',
            frequency: this.extractFrequency(line),
            duration: match[3] ? match[3].trim() : '',
            instructions: this.extractInstructions(line)
          };
          medications.push(medication);
          break;
        }
      }
    });

    return medications;
  }

  extractFrequency(text) {
    const frequencyMap = {
      'bd': 'Twice Daily',
      'bid': 'Twice Daily',
      'tds': 'Three Times Daily',
      'tid': 'Three Times Daily',
      'qid': 'Four Times Daily',
      'qd': 'Once Daily',
      'od': 'Once Daily',
      'hs': 'At Bedtime',
      'prn': 'As Needed'
    };

    text = text.toLowerCase();
    for (const [abbr, full] of Object.entries(frequencyMap)) {
      if (text.includes(abbr)) {
        return full;
      }
    }

    // Extract numeric frequency
    const numericMatch = text.match(/(\d+)\s*(?:times?\s+a\s+day|daily)/i);
    if (numericMatch) {
      return `${numericMatch[1]} Times Daily`;
    }

    return 'Once Daily';
  }

  extractInstructions(text) {
    const instructions = [];
    
    if (text.toLowerCase().includes('after food') || text.includes('pc')) {
      instructions.push('Take after food');
    }
    if (text.toLowerCase().includes('before food') || text.includes('ac')) {
      instructions.push('Take before food');
    }
    if (text.toLowerCase().includes('empty stomach')) {
      instructions.push('Take on empty stomach');
    }
    if (text.toLowerCase().includes('with milk')) {
      instructions.push('Take with milk');
    }
    if (text.toLowerCase().includes('avoid alcohol')) {
      instructions.push('Avoid alcohol');
    }

    return instructions.length > 0 ? instructions.join(', ') : 'As prescribed';
  }

  calculateConfidence(detections) {
    if (!detections || detections.length <= 1) return 'low';
    
    // Calculate average confidence from bounding vertices
    let totalConfidence = 0;
    let count = 0;
    
    for (let i = 1; i < detections.length; i++) {
      if (detections[i].confidence) {
        totalConfidence += detections[i].confidence;
        count++;
      }
    }
    
    const avgConfidence = count > 0 ? totalConfidence / count : 0;
    
    if (avgConfidence > 0.8) return 'high';
    if (avgConfidence > 0.5) return 'medium';
    return 'low';
  }
}

module.exports = new OCRService();