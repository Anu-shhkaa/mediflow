const mongoose = require('mongoose');

const medicationSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    prescription: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Prescription'
    },
    name: {
        type: String,
        required: true
    },
    genericName: String,
    dosage: {
        value: Number,
        unit: String
    },
    frequency: {
        type: String,
        required: true
    },
    timing: [{
        time: String,  // "08:00", "13:00", "20:00"
        taken: {
            type: Boolean,
            default: false
        }
    }],
    duration: {
        value: Number,
        unit: String  // days, weeks, months
    },
    instructions: String,
    startDate: {
        type: Date,
        required: true
    },
    endDate: Date,
    stock: {
        current: Number,
        total: Number,
        lastRefill: Date
    },
    reminders: [{
        time: String,
        enabled: Boolean,
        type: String  // "notification", "alarm", "both"
    }],
    interactions: [{
        type: {
            type: String,
            enum: ['food', 'drug', 'alcohol']
        },
        substance: String,
        severity: String,
        description: String
    }]
});

module.exports = mongoose.model('Medication', medicationSchema);