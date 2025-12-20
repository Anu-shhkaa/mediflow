const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    imageUrl: {
        type: String,
        required: true
    },
    extractedText: {
        type: String,
        required: true
    },
    medications: [{
        name: String,
        dosage: String,
        frequency: String,
        duration: String,
        instructions: String,
        startDate: Date,
        endDate: Date
    }],
    doctorName: String,
    date: {
        type: Date,
        default: Date.now
    },
    status: {
        type: String,
        enum: ['active', 'completed', 'cancelled'],
        default: 'active'
    },
    confidenceScore: {
        type: Number,
        min: 0,
        max: 100
    }
});

module.exports = mongoose.model('Prescription', prescriptionSchema);