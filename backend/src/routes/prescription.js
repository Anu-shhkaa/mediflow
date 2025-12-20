// routes/prescription.js - SHOULD BE ONLY THIS
const express = require('express');
const router = express.Router();
const Prescription = require('../models/Prescription');
const { authenticate } = require('../middleware/auth');
const axios = require('axios');

// Upload and parse prescription
router.post('/upload', authenticate, async (req, res) => {
    try {
        const { imageBase64 } = req.body;
        const userId = req.user.id;

        // Send to OCR server
        const ocrResponse = await axios.post('http://localhost:5000/ocr/parse', {
            image: imageBase64
        });

        const { text, medications, confidence } = ocrResponse.data;

        // Create prescription record
        const prescription = new Prescription({
            user: userId,
            imageUrl: `data:image/jpeg;base64,${imageBase64.substring(0, 100)}...`,
            extractedText: text,
            medications: medications,
            confidenceScore: confidence === 'high' ? 90 : 70
        });

        await prescription.save();

        res.json({
            success: true,
            prescription,
            extractedData: {
                text,
                medications,
                confidence
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// Get all prescriptions for user
router.get('/user', authenticate, async (req, res) => {
    try {
        const prescriptions = await Prescription.find({ user: req.user.id })
            .sort({ date: -1 });
        res.json(prescriptions);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;