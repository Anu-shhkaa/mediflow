const mongoose = require('mongoose');

const interactionSchema = new mongoose.Schema({
  // Medication A information
  medicationA: {
    name: {
      type: String,
      required: true,
      index: true
    },
    genericName: String,
    drugClass: String,
    atcCode: String
  },
  
  // Medication B information
  medicationB: {
    name: {
      type: String,
      required: true,
      index: true
    },
    genericName: String,
    drugClass: String,
    atcCode: String
  },
  
  // Interaction details
  interaction: {
    severity: {
      type: String,
      enum: ['high', 'moderate', 'low', 'none'],
      required: true,
      index: true
    },
    description: {
      type: String,
      required: true
    },
    mechanism: String,
    effect: String,
    management: String,
    references: [String],
    evidenceLevel: {
      type: String,
      enum: ['excellent', 'good', 'fair', 'poor', 'theoretical']
    },
    lastUpdated: Date
  },
  
  // Food interactions (if applicable)
  foodInteraction: {
    foodItem: String,
    effect: String,
    recommendation: String,
    severity: {
      type: String,
      enum: ['high', 'moderate', 'low']
    }
  },
  
  // Alcohol interaction
  alcoholInteraction: {
    effect: String,
    recommendation: String,
    severity: {
      type: String,
      enum: ['high', 'moderate', 'low']
    }
  },
  
  // Population considerations
  populations: {
    elderly: {
      risk: String,
      recommendation: String
    },
    pediatric: {
      risk: String,
      recommendation: String
    },
    pregnancy: {
      risk: String,
      recommendation: String,
      category: String // FDA pregnancy category
    },
    lactation: {
      risk: String,
      recommendation: String
    },
    renalImpairment: {
      risk: String,
      recommendation: String
    },
    hepaticImpairment: {
      risk: String,
      recommendation: String
    }
  },
  
  // Clinical monitoring parameters
  monitoring: {
    parameters: [String],
    frequency: String,
    duration: String
  },
  
  // Alternative medications
  alternatives: [{
    name: String,
    rationale: String,
    dosage: String
  }],
  
  // Source information
  sources: [{
    name: String,
    url: String,
    date: Date,
    confidence: Number
  }],
  
  // Validation and verification
  validation: {
    verifiedBy: String,
    verificationDate: Date,
    verifiedSources: [String],
    needsReview: {
      type: Boolean,
      default: false
    },
    reviewNotes: String
  },
  
  // Metadata
  metadata: {
    createdAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: {
      type: Date,
      default: Date.now
    },
    createdBy: String,
    updatedBy: String,
    version: {
      type: Number,
      default: 1
    },
    isActive: {
      type: Boolean,
      default: true
    },
    tags: [String]
  },
  
  // Search optimization
  searchTerms: [String]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound index for medication pairs (ensuring A < B alphabetically to avoid duplicates)
interactionSchema.pre('save', function(next) {
  // Ensure consistent ordering of medication names
  const names = [this.medicationA.name, this.medicationB.name].sort();
  this.medicationA.name = names[0];
  this.medicationB.name = names[1];
  next();
});

// Index for faster lookups
interactionSchema.index({ 
  'medicationA.name': 1, 
  'medicationB.name': 1 
}, { unique: true });

interactionSchema.index({ 'interaction.severity': 1 });
interactionSchema.index({ 'metadata.tags': 1 });
interactionSchema.index({ 'searchTerms': 'text' });

// Virtual for interaction type
interactionSchema.virtual('interactionType').get(function() {
  if (this.foodInteraction && this.foodInteraction.foodItem) {
    return 'food-drug';
  } else if (this.alcoholInteraction && this.alcoholInteraction.effect) {
    return 'alcohol-drug';
  } else {
    return 'drug-drug';
  }
});

// Static method to find interaction between two medications
interactionSchema.statics.findInteraction = function(medA, medB) {
  const names = [medA, medB].sort();
  return this.findOne({
    'medicationA.name': names[0],
    'medicationB.name': names[1],
    'metadata.isActive': true
  });
};

// Static method to find all interactions for a medication
interactionSchema.statics.findByMedication = function(medName) {
  return this.find({
    $or: [
      { 'medicationA.name': medName },
      { 'medicationB.name': medName }
    ],
    'metadata.isActive': true
  });
};

// Static method to find interactions by severity
interactionSchema.statics.findBySeverity = function(severity) {
  return this.find({
    'interaction.severity': severity,
    'metadata.isActive': true
  });
};

// Static method to search interactions
interactionSchema.statics.search = function(query) {
  return this.find({
    $text: { $search: query },
    'metadata.isActive': true
  }).sort({ score: { $meta: 'textScore' } });
};

// Instance method to get safe alternative
interactionSchema.methods.getSafeAlternative = function() {
  if (this.alternatives && this.alternatives.length > 0) {
    return this.alternatives[0];
  }
  return null;
};

// Instance method to check if interaction requires monitoring
interactionSchema.methods.requiresMonitoring = function() {
  return this.monitoring && 
         this.monitoring.parameters && 
         this.monitoring.parameters.length > 0;
};

// Pre-save middleware to update timestamps
interactionSchema.pre('save', function(next) {
  this.metadata.updatedAt = new Date();
  
  // Update search terms
  this.searchTerms = [
    this.medicationA.name,
    this.medicationA.genericName,
    this.medicationB.name,
    this.medicationB.genericName,
    this.interaction.severity,
    ...(this.foodInteraction?.foodItem ? [this.foodInteraction.foodItem] : []),
    ...(this.metadata.tags || [])
  ].filter(term => term && term.trim().length > 0);
  
  next();
});

module.exports = mongoose.model('Interaction', interactionSchema);