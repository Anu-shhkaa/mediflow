const { ImageAnnotatorClient } = require('@google-cloud/vision');
const { Storage } = require('@google-cloud/storage');
const logger = require('../utils/logger');
const config = require('./index');

class GoogleCloudService {
  constructor() {
    this.visionClient = null;
    this.storageClient = null;
    this.bucketName = process.env.GOOGLE_CLOUD_STORAGE_BUCKET;
    this.initialize();
  }

  initialize() {
    try {
      // Initialize Vision API client
      if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        this.visionClient = new ImageAnnotatorClient({
          keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
        });
        this.storageClient = new Storage({
          keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
        });
      } else {
        // Use default credentials (for Google Cloud environments)
        this.visionClient = new ImageAnnotatorClient();
        this.storageClient = new Storage();
      }
      
      logger.info('✅ Google Cloud services initialized');
    } catch (error) {
      logger.error(`❌ Failed to initialize Google Cloud: ${error.message}`);
      throw error;
    }
  }

  getVisionClient() {
    if (!this.visionClient) {
      this.initialize();
    }
    return this.visionClient;
  }

  getStorageClient() {
    if (!this.storageClient) {
      this.initialize();
    }
    return this.storageClient;
  }

  async uploadToCloudStorage(fileBuffer, fileName, options = {}) {
    try {
      if (!this.bucketName) {
        throw new Error('Cloud Storage bucket name not configured');
      }

      const bucket = this.storageClient.bucket(this.bucketName);
      const file = bucket.file(fileName);
      
      const writeOptions = {
        metadata: {
          contentType: options.contentType || 'application/octet-stream',
          ...options.metadata
        },
        public: options.public || false,
        resumable: options.resumable || false
      };

      await file.save(fileBuffer, writeOptions);

      // Make file public if requested
      if (options.public) {
        await file.makePublic();
      }

      const [metadata] = await file.getMetadata();
      
      return {
        success: true,
        url: options.public ? file.publicUrl() : null,
        name: fileName,
        size: parseInt(metadata.size),
        contentType: metadata.contentType,
        created: metadata.timeCreated,
        updated: metadata.updated
      };
    } catch (error) {
      logger.error(`Cloud Storage upload error: ${error.message}`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async deleteFromCloudStorage(fileName) {
    try {
      if (!this.bucketName) {
        throw new Error('Cloud Storage bucket name not configured');
      }

      const bucket = this.storageClient.bucket(this.bucketName);
      const file = bucket.file(fileName);
      
      await file.delete();
      
      return {
        success: true,
        message: `File ${fileName} deleted successfully`
      };
    } catch (error) {
      if (error.code === 404) {
        return {
          success: false,
          error: 'File not found'
        };
      }
      
      logger.error(`Cloud Storage delete error: ${error.message}`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async generateSignedUrl(fileName, options = {}) {
    try {
      if (!this.bucketName) {
        throw new Error('Cloud Storage bucket name not configured');
      }

      const bucket = this.storageClient.bucket(this.bucketName);
      const file = bucket.file(fileName);
      
      const [url] = await file.getSignedUrl({
        version: 'v4',
        action: 'read',
        expires: Date.now() + (options.expires || 15 * 60 * 1000), // 15 minutes default
        ...options
      });

      return {
        success: true,
        url,
        expires: options.expires || 15 * 60 * 1000
      };
    } catch (error) {
      logger.error(`Signed URL generation error: ${error.message}`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async detectLabels(imageBuffer) {
    try {
      const client = this.getVisionClient();
      
      const [result] = await client.labelDetection({
        image: { content: imageBuffer.toString('base64') }
      });

      const labels = result.labelAnnotations.map(label => ({
        description: label.description,
        score: label.score,
        topicality: label.topicality
      }));

      return {
        success: true,
        labels,
        count: labels.length
      };
    } catch (error) {
      logger.error(`Label detection error: ${error.message}`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async detectDocumentText(imageBuffer) {
    try {
      const client = this.getVisionClient();
      
      const [result] = await client.documentTextDetection({
        image: { content: imageBuffer.toString('base64') },
        imageContext: {
          languageHints: ['en', 'hi', 'bn', 'ta', 'te', 'mr', 'gu', 'ml', 'kn']
        }
      });

      if (!result.fullTextAnnotation) {
        return {
          success: false,
          error: 'No text detected'
        };
      }

      const text = result.fullTextAnnotation.text;
      const pages = result.fullTextAnnotation.pages || [];
      
      // Extract structured information
      const blocks = pages.flatMap(page => 
        (page.blocks || []).map(block => ({
          type: block.blockType,
          confidence: block.confidence,
          text: (block.paragraphs || [])
            .flatMap(para => (para.words || [])
              .flatMap(word => (word.symbols || [])
                .map(symbol => symbol.text).join(''))
            .join(' '))
        }))
      );

      return {
        success: true,
        text,
        pages: pages.length,
        blocks,
        confidence: result.fullTextAnnotation.confidence || 0,
        language: result.fullTextAnnotation.pages[0]?.property?.detectedLanguages?.[0]?.languageCode || 'en'
      };
    } catch (error) {
      logger.error(`Document text detection error: ${error.message}`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  async detectHandwriting(imageBuffer) {
    try {
      const client = this.getVisionClient();
      
      const [result] = await client.documentTextDetection({
        image: { content: imageBuffer.toString('base64') },
        imageContext: {
          languageHints: ['en', 'hi'],
          handwritingContext: {
            enable: true
          }
        }
      });

      if (!result.fullTextAnnotation) {
        return {
          success: false,
          error: 'No handwriting detected'
        };
      }

      const text = result.fullTextAnnotation.text;
      const confidence = result.fullTextAnnotation.confidence || 0;
      
      return {
        success: true,
        text,
        confidence,
        isHandwriting: confidence > 0.5, // Threshold for handwriting detection
        pages: result.fullTextAnnotation.pages?.length || 0
      };
    } catch (error) {
      logger.error(`Handwriting detection error: ${error.message}`);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

module.exports = new GoogleCloudService();