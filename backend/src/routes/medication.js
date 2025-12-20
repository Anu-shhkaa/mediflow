// routes/medication.js - CLEAN VERSION
const express = require('express');
const router = express.Router();
const Medication = require('../models/Medication');
const { authenticate } = require('../middleware/auth');

// Add medication from prescription
router.post('/add', authenticate, async (req, res) => {
    try {
        const medicationData = req.body;
        medicationData.user = req.user.id;

        // Check for interactions
        const interactionCheck = await checkInteractions(medicationData);
        
        const medication = new Medication({
            ...medicationData,
            interactions: interactionCheck.interactions
        });

        await medication.save();

        res.json({
            success: true,
            medication,
            warnings: interactionCheck.warnings
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get current medications
router.get('/current', authenticate, async (req, res) => {
    try {
        const medications = await Medication.find({
            user: req.user.id,
            endDate: { $gte: new Date() }
        });
        res.json(medications);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Mark medication as taken
router.post('/:id/taken', authenticate, async (req, res) => {
    try {
        const { time } = req.body;
        const medication = await Medication.findById(req.params.id);
        
        const timing = medication.timing.find(t => t.time === time);
        if (timing) {
            timing.taken = true;
            await medication.save();
        }

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Check interactions
async function checkInteractions(medication) {
    // This would integrate with DrugBank API or local database
    // For demo, returning mock data
    const mockInteractions = [
        {
            type: 'food',
            substance: 'Dairy Products',
            severity: 'medium',
            description: 'Avoid taking with milk or dairy products'
        }
    ];

    return {
        interactions: mockInteractions,
        warnings: mockInteractions.length > 0 ? 'Food interactions detected' : null
    };
}

module.exports = router;