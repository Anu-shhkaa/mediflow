const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const path = require('path');
const fetch = require('node-fetch');

const { loadModel, createCompletion } = require('gpt4all');
require('dotenv').config({ path: '../.env' });


// Import configurations
const config = require('./config/index.js');
const logger = require('./utils/logger');
const connectDB = require('./config/database');
const MODEL_FILENAME = 'mistral-7b-instruct-v0.1.Q4_0.gguf';
const TRANSLATE_URL = 'https://translate.terraprint.co/translate';
// Import routes
const authRoutes = require('./routes/auth');
const prescriptionRoutes = require('./routes/prescription');
const medicationRoutes = require('./routes/medication');
const aiRoutes = require('./routes/ai');
const reminderRoutes = require('./routes/reminders');

// Create Express app
const app = express();

// Connect to database
connectDB();

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://*.googleapis.com",  "https://translate.terraprint.co"]
    }
  }
}));

app.use(compression());
app.use(cors({
  origin: config.app.env === 'development' 
    ? ['http://localhost:19006', 'http://localhost:3000', 'exp://localhost:19000']
    : ['https://your-domain.com'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Request logging middleware (use it BEFORE routes)
app.use(logger.requestLogger);

// Morgan HTTP logging
app.use(morgan('combined', { stream: logger.stream }));

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/prescriptions', prescriptionRoutes);
app.use('/api/v1/medications', medicationRoutes);
app.use('/api/v1/ai', aiRoutes);
app.use('/api/v1/reminders', reminderRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'MediFlow API',
    version: '1.0.0',
    environment: config.app.env,
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: 'connected',
    memory: {
      rss: `${Math.round(process.memoryUsage().rss / 1024 / 1024)}MB`,
      heapTotal: `${Math.round(process.memoryUsage().heapTotal / 1024 / 1024)}MB`,
      heapUsed: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)}MB`,
      external: `${Math.round(process.memoryUsage().external / 1024 / 1024)}MB`
    }
  });
});
let aiModel;

// --- 2. INITIALIZE AI ---
async function initAI() {
    console.log("⏳ Initializing Local AI (GPT4All)... This may take a minute...");
    try {
        aiModel = await loadModel(MODEL_FILENAME, { 
            modelPath: './models/', 
            verbose: true,
            device: 'cpu' 
        });
        console.log("✅ AI Brain Ready! (Running Locally)");
    } catch (error) {
        console.error("❌ Error loading AI model:", error);
  process.exit(1);
    }
}
initAI();

// --- 3. API ROUTE ---
app.post('/api/v1/process-prescription', async (req, res) => {

    try {
        const { rawText, targetLang } = req.body;
        console.log("📩 Request Received:", rawText);

        if (!aiModel) return res.status(503).json({ error: "AI is still loading..." });

        // A. THE PROMPT
        const prompt = `
### Instruction:
You are a pharmacist. Extract medication details from the text below.
Rules:
1. Identify Name, Dosage, and Frequency.
2. Standardize times: "1-0-1" -> "Morning, Night". "BBF" -> "Before Breakfast".
3. Return ONLY a valid JSON array.

### Input:
${rawText}

### JSON Output:
`;
        
        // B. GENERATE RESPONSE
        const response = await createCompletion(aiModel, prompt, { temp: 0.1, nPredict: 600 });
        
        // C. CLEAN UP JSON
        const textOutput =
  response.choices[0].message?.content ||
  response.choices[0].text ||
  '';


        const jsonStart = textOutput.indexOf('[');
        const jsonEnd = textOutput.lastIndexOf(']') + 1;
        
        let medicines = [];
        if (jsonStart !== -1) {
            try {
                medicines = JSON.parse(textOutput.substring(jsonStart, jsonEnd));
            } catch (e) { medicines = [{ name: "Error parsing", instruction: rawText }]; }
        } else {
             medicines = [{ name: "Parsing Error", instruction: rawText }];
        }

        // D. TRANSLATE (Optional)
        if (targetLang && targetLang !== 'en') {
            console.log(`🗣 Translating to ${targetLang}...`);
            for (let med of medicines) {
                if (med.instruction || med.frequency) {
                    try {
                        const transRes = await fetch(TRANSLATE_URL, {
                            method: "POST",
                            body: JSON.stringify({
                                q: med.instruction || med.frequency,
                                source: "en",
                                target: targetLang
                            }),
                            headers: { "Content-Type": "application/json" }
                        });
                        if (!transRes.ok) throw new Error('Translation failed');
                      const data = await transRes.json();

                        med.instruction_translated = data.translatedText;
                    } catch (e) { med.instruction_translated = med.instruction; }
                }
            }
        }

        res.json({ success: true, data: medicines });

    } catch (error) {
        console.error("Server Error:", error);
        res.status(500).json({ error: error.message });
    }
});


// API documentation
app.get('/api/v1/docs', (req, res) => {
  res.json({
    name: 'MediFlow API',
    version: '1.0.0',
    description: 'Smart Prescription Understanding Application',
    endpoints: {
      auth: {
        register: 'POST /api/v1/auth/register',
        login: 'POST /api/v1/auth/login',
        profile: 'GET /api/v1/auth/me',
        updateProfile: 'PUT /api/v1/auth/profile',
        changePassword: 'POST /api/v1/auth/change-password',
        logout: 'POST /api/v1/auth/logout'
      },
      prescriptions: {
        upload: 'POST /api/v1/prescriptions/upload',
        list: 'GET /api/v1/prescriptions',
        details: 'GET /api/v1/prescriptions/:id',
        status: 'GET /api/v1/prescriptions/:id/status',
        verify: 'POST /api/v1/prescriptions/:id/verify',
        delete: 'DELETE /api/v1/prescriptions/:id',
        reprocess: 'POST /api/v1/prescriptions/:id/reprocess'
      },
      medications: {
        list: 'GET /api/v1/medications/active',
        details: 'GET /api/v1/medications/:id',
        create: 'POST /api/v1/medications',
        update: 'PUT /api/v1/medications/:id',
        delete: 'DELETE /api/v1/medications/:id',
        taken: 'POST /api/v1/medications/:id/taken',
        missed: 'POST /api/v1/medications/:id/missed',
        refill: 'POST /api/v1/medications/:id/refill',
        adherence: 'GET /api/v1/medications/adherence/report'
      },
      ai: {
        ask: 'POST /api/v1/ai/ask',
        voiceAsk: 'POST /api/v1/ai/voice-ask',
        checkInteractions: 'POST /api/v1/ai/check-interactions',
        medicationInfo: 'GET /api/v1/ai/medication-info/:name',
        emergency: 'POST /api/v1/ai/emergency-assistant'
      },
      reminders: {
        list: 'GET /api/v1/reminders',
        create: 'POST /api/v1/reminders',
        toggle: 'POST /api/v1/reminders/:id/toggle',
        test: 'POST /api/v1/reminders/:id/test',
        upcoming: 'GET /api/v1/reminders/upcoming',
        missed: 'GET /api/v1/reminders/missed',
        registerDevice: 'POST /api/v1/reminders/register-device',
        preferences: {
          get: 'GET /api/v1/reminders/preferences',
          update: 'PUT /api/v1/reminders/preferences'
        }
      }
    }
  });
});

// Static files (for uploaded images, etc.)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
    requestedUrl: req.originalUrl,
    availableEndpoints: ['/api/v1/docs', '/health']
  });
});


// Error handling middleware - MUST be last, after all other middleware and routes
app.use((err, req, res, next) => {
  // Log the error
  logger.error({
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip,
    user: req.user ? req.user.id : 'anonymous'
  });
  
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  
  const stack = config.app.env === 'development' ? err.stack : undefined;
  
  res.status(statusCode).json({
    success: false,
    error: message,
    stack,
    timestamp: new Date().toISOString()
  });
});

// Graceful shutdown
const gracefulShutdown = () => {
  logger.info('Received shutdown signal. Closing server gracefully...');
  
  server.close(() => {
    logger.info('HTTP server closed.');
    
    // Close database connection
    const mongoose = require('mongoose');
    mongoose.connection.close(false, () => {
      logger.info('Database connection closed.');
      process.exit(0);
    });
  });
  
  // Force shutdown after 10 seconds
  setTimeout(() => {
    logger.error('Could not close connections in time, forcefully shutting down');
    process.exit(1);
  }, 10000);
};

// Handle shutdown signals
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Start server
const PORT = config.app.port || 3000;
const server = app.listen(PORT, () => {
  logger.info(`🚀 MediFlow Server running on port ${PORT}`);
  logger.info(`📊 Environment: ${config.app.env}`);
  logger.info(`🔗 Base URL: ${config.app.baseUrl}`);
  logger.info(`📁 Upload directory: ${path.join(__dirname, 'uploads')}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

module.exports = app;