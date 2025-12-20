const Medication = require('../models/Medication');
const User = require('../models/User');
const Interaction = require('../models/Interaction');
const AIService = require('../services/aiService');
const NotificationService = require('../services/notificationService');
const logger = require('../utils/logger');
const helpers = require('../utils/helpers');

class MedicationController {
  async getMedications(req, res) {
    try {
      const userId = req.user.id;
      const { status, sortBy = 'name', sortOrder = 'asc' } = req.query;

      const query = { user: userId };
      
      if (status) {
        query.status = status;
      } else {
        // Default to active medications
        query.status = 'active';
        query.$or = [
          { endDate: { $gte: new Date() } },
          { endDate: null }
        ];
      }

      const sort = {};
      sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

      const medications = await Medication.find(query)
        .sort(sort)
        .lean();

      // Calculate next doses and adherence
      const enhancedMedications = medications.map(med => {
        const nextDose = this.calculateNextDose(med);
        const adherence = this.calculateAdherence(med);
        const stockInfo = this.calculateStockInfo(med);
        const isOverdue = nextDose && nextDose.time < new Date();

        return {
          ...med,
          nextDose,
          adherence,
          stockInfo,
          isOverdue,
          requiresRefill: stockInfo.daysLeft <= 3 && stockInfo.daysLeft > 0,
          outOfStock: stockInfo.daysLeft <= 0
        };
      });

      // Calculate summary statistics
      const summary = {
        total: medications.length,
        active: medications.filter(m => m.status === 'active').length,
        overdue: enhancedMedications.filter(m => m.isOverdue).length,
        needsRefill: enhancedMedications.filter(m => m.requiresRefill).length,
        outOfStock: enhancedMedications.filter(m => m.outOfStock).length,
        overallAdherence: this.calculateOverallAdherence(enhancedMedications)
      };

      res.json({
        success: true,
        data: {
          medications: enhancedMedications,
          summary,
          timestamp: new Date().toISOString()
        }
      });

    } catch (error) {
      logger.error('Get medications error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get medications'
      });
    }
  }

  async getMedication(req, res) {
    try {
      const { medicationId } = req.params;
      const userId = req.user.id;

      const medication = await Medication.findOne({
        _id: medicationId,
        user: userId
      });

      if (!medication) {
        return res.status(404).json({
          success: false,
          error: 'Medication not found'
        });
      }

      // Get interactions
      const interactions = await Interaction.findByMedication(medication.name);
      
      // Calculate additional information
      const nextDose = this.calculateNextDose(medication);
      const adherence = this.calculateAdherence(medication);
      const stockInfo = this.calculateStockInfo(medication);
      const schedule = this.generateSchedule(medication);

      const enhancedMedication = {
        ...medication.toObject(),
        nextDose,
        adherence,
        stockInfo,
        schedule,
        interactions: interactions.map(int => ({
          type: int.interactionType,
          severity: int.interaction.severity,
          description: int.interaction.description,
          management: int.interaction.management,
          alternative: int.getSafeAlternative()
        })),
        history: medication.history || []
      };

      res.json({
        success: true,
        data: enhancedMedication
      });

    } catch (error) {
      logger.error('Get medication error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get medication'
      });
    }
  }

  async createMedication(req, res) {
    try {
      const userId = req.user.id;
      const medicationData = req.body;

      // Validate required fields
      const requiredFields = ['name', 'dosage', 'frequency'];
      const missingFields = requiredFields.filter(field => !medicationData[field]);
      
      if (missingFields.length > 0) {
        return res.status(400).json({
          success: false,
          error: `Missing required fields: ${missingFields.join(', ')}`
        });
      }

      // Check for duplicate medication
      const existingMedication = await Medication.findOne({
        user: userId,
        name: medicationData.name,
        status: 'active'
      });

      if (existingMedication) {
        return res.status(409).json({
          success: false,
          error: 'Medication already exists',
          existingMedicationId: existingMedication._id
        });
      }

      // Check interactions with existing medications
      const existingMedications = await Medication.find({
        user: userId,
        status: 'active'
      });

      const allMedications = [
        { name: medicationData.name },
        ...existingMedications.map(med => ({ name: med.name }))
      ];

      const interactions = await AIService.checkInteractions(allMedications);
      const medicationInteractions = interactions.filter(i => 
        i.medication1 === medicationData.name || i.medication2 === medicationData.name
      );

      // Generate schedule if not provided
      if (!medicationData.schedule) {
        medicationData.schedule = this.generateDefaultSchedule(medicationData.frequency);
      }

      // Create medication
      const medication = new Medication({
        user: userId,
        ...medicationData,
        interactions: medicationInteractions,
        status: 'active',
        addedDate: new Date(),
        history: [{
          action: 'added',
          timestamp: new Date(),
          details: 'Medication added to profile'
        }],
        adherence: {
          taken: 0,
          missed: 0,
          percentage: 0
        },
        stock: medicationData.stock || {
          current: 0,
          total: 0,
          lastRefill: null
        }
      });

      await medication.save();

      // Update user analytics
      await User.findByIdAndUpdate(userId, {
        $inc: { 'analytics.totalMedications': 1 },
        $set: { 'analytics.lastMedicationAdded': new Date() }
      });

      // Setup reminders if requested
      if (medicationData.setupReminders && medicationData.schedule) {
        await NotificationService.scheduleMedicationReminders(
          userId,
          medication._id,
          medication.name,
          medicationData.schedule
        );
      }

      // Log medication creation
      logger.info(`Medication created: ${medicationData.name}`, {
        userId,
        medicationId: medication._id,
        hasInteractions: medicationInteractions.length > 0
      });

      res.status(201).json({
        success: true,
        message: 'Medication created successfully',
        data: {
          medication,
          warnings: medicationInteractions.length > 0 ? 
            `${medicationInteractions.length} interaction(s) detected` : 
            null,
          interactions: medicationInteractions
        }
      });

    } catch (error) {
      logger.error('Create medication error:', error);
      
      if (error.name === 'ValidationError') {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        error: 'Failed to create medication'
      });
    }
  }

  async updateMedication(req, res) {
    try {
      const { medicationId } = req.params;
      const userId = req.user.id;
      const updates = req.body;

      // Find medication
      const medication = await Medication.findOne({
        _id: medicationId,
        user: userId
      });

      if (!medication) {
        return res.status(404).json({
          success: false,
          error: 'Medication not found'
        });
      }

      // Store old values for history
      const oldValues = {};
      Object.keys(updates).forEach(key => {
        if (medication[key] !== undefined) {
          oldValues[key] = medication[key];
        }
      });

      // Update medication
      Object.assign(medication, updates);
      medication.updatedAt = new Date();

      // Check for new interactions if name changed
      if (updates.name && updates.name !== oldValues.name) {
        const existingMedications = await Medication.find({
          user: userId,
          status: 'active',
          _id: { $ne: medicationId }
        });

        const allMedications = [
          { name: medication.name },
          ...existingMedications.map(med => ({ name: med.name }))
        ];

        const interactions = await AIService.checkInteractions(allMedications);
        medication.interactions = interactions.filter(i => 
          i.medication1 === medication.name || i.medication2 === medication.name
        );
      }

      // Add to history
      medication.history = medication.history || [];
      medication.history.push({
        action: 'updated',
        timestamp: new Date(),
        changes: Object.keys(updates),
        oldValues,
        newValues: updates
      });

      await medication.save();

      // Update reminders if schedule changed
      if (updates.schedule) {
        await NotificationService.updateMedicationReminders(
          userId,
          medicationId,
          medication.name,
          updates.schedule
        );
      }

      res.json({
        success: true,
        message: 'Medication updated successfully',
        data: medication
      });

    } catch (error) {
      logger.error('Update medication error:', error);
      
      if (error.name === 'ValidationError') {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        error: 'Failed to update medication'
      });
    }
  }

  async deleteMedication(req, res) {
    try {
      const { medicationId } = req.params;
      const userId = req.user.id;

      const medication = await Medication.findOne({
        _id: medicationId,
        user: userId
      });

      if (!medication) {
        return res.status(404).json({
          success: false,
          error: 'Medication not found'
        });
      }

      // Soft delete
      medication.status = 'discontinued';
      medication.discontinuedDate = new Date();
      medication.history.push({
        action: 'discontinued',
        timestamp: new Date(),
        reason: req.body.reason || 'User requested'
      });

      await medication.save();

      // Remove scheduled reminders
      await NotificationService.cancelMedicationReminders(userId, medicationId);

      // Update user analytics
      await User.findByIdAndUpdate(userId, {
        $inc: { 'analytics.totalMedications': -1 }
      });

      res.json({
        success: true,
        message: 'Medication discontinued successfully'
      });

    } catch (error) {
      logger.error('Delete medication error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete medication'
      });
    }
  }

  async markAsTaken(req, res) {
    try {
      const { medicationId } = req.params;
      const userId = req.user.id;
      const { time = new Date(), dose = 1, notes } = req.body;

      const medication = await Medication.findOne({
        _id: medicationId,
        user: userId
      });

      if (!medication) {
        return res.status(404).json({
          success: false,
          error: 'Medication not found'
        });
      }

      // Update adherence
      medication.adherence.taken += dose;
      medication.lastTaken = new Date(time);
      
      const totalDoses = medication.adherence.taken + medication.adherence.missed;
      medication.adherence.percentage = totalDoses > 0 ? 
        Math.round((medication.adherence.taken / totalDoses) * 100) : 0;

      // Update stock if tracking enabled
      if (medication.stock && medication.stock.current > 0) {
        medication.stock.current = Math.max(0, medication.stock.current - dose);
        
        // Check if refill needed
        if (medication.stock.current <= medication.stock.refillThreshold) {
          medication.requiresRefill = true;
        }
      }

      // Add to history
      medication.history.push({
        action: 'taken',
        timestamp: new Date(time),
        dose,
        notes,
        stockAfter: medication.stock?.current
      });

      await medication.save();

      // Log adherence
      logger.info(`Medication taken: ${medication.name}`, {
        userId,
        medicationId,
        adherence: medication.adherence.percentage,
        stockRemaining: medication.stock?.current
      });

      res.json({
        success: true,
        message: 'Medication marked as taken',
        data: {
          medicationId,
          takenAt: medication.lastTaken,
          adherence: medication.adherence,
          stockRemaining: medication.stock?.current
        }
      });

    } catch (error) {
      logger.error('Mark as taken error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to mark medication as taken'
      });
    }
  }

  async markAsMissed(req, res) {
    try {
      const { medicationId } = req.params;
      const userId = req.user.id;
      const { time = new Date(), notes } = req.body;

      const medication = await Medication.findOne({
        _id: medicationId,
        user: userId
      });

      if (!medication) {
        return res.status(404).json({
          success: false,
          error: 'Medication not found'
        });
      }

      // Update adherence
      medication.adherence.missed += 1;
      
      const totalDoses = medication.adherence.taken + medication.adherence.missed;
      medication.adherence.percentage = totalDoses > 0 ? 
        Math.round((medication.adherence.taken / totalDoses) * 100) : 0;

      // Add to history
      medication.history.push({
        action: 'missed',
        timestamp: new Date(time),
        notes
      });

      await medication.save();

      // Send missed dose notification
      await NotificationService.sendMissedDoseNotification(
        userId,
        medication.name,
        medication.dosage
      );

      res.json({
        success: true,
        message: 'Medication marked as missed',
        data: {
          medicationId,
          missedAt: new Date(time),
          adherence: medication.adherence
        }
      });

    } catch (error) {
      logger.error('Mark as missed error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to mark medication as missed'
      });
    }
  }

  async refillMedication(req, res) {
    try {
      const { medicationId } = req.params;
      const userId = req.user.id;
      const { quantity, pharmacy, notes, cost } = req.body;

      if (!quantity || quantity <= 0) {
        return res.status(400).json({
          success: false,
          error: 'Valid quantity is required'
        });
      }

      const medication = await Medication.findOne({
        _id: medicationId,
        user: userId
      });

      if (!medication) {
        return res.status(404).json({
          success: false,
          error: 'Medication not found'
        });
      }

      // Initialize stock if not exists
      if (!medication.stock) {
        medication.stock = {
          current: 0,
          total: 0,
          lastRefill: null
        };
      }

      // Update stock
      medication.stock.current += parseInt(quantity);
      medication.stock.total += parseInt(quantity);
      medication.stock.lastRefill = new Date();
      medication.requiresRefill = false;

      // Add to refill history
      medication.refillHistory = medication.refillHistory || [];
      medication.refillHistory.push({
        date: new Date(),
        quantity: parseInt(quantity),
        pharmacy: pharmacy || 'Unknown',
        cost: cost || null,
        notes: notes || ''
      });

      // Add to main history
      medication.history.push({
        action: 'refilled',
        timestamp: new Date(),
        quantity: parseInt(quantity),
        pharmacy,
        stockAfter: medication.stock.current
      });

      await medication.save();

      res.json({
        success: true,
        message: 'Medication refilled successfully',
        data: {
          medicationId,
          currentStock: medication.stock.current,
          refilledAt: medication.stock.lastRefill,
          nextRefillDate: this.calculateNextRefillDate(medication)
        }
      });

    } catch (error) {
      logger.error('Refill medication error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to refill medication'
      });
    }
  }

  async getAdherenceReport(req, res) {
    try {
      const userId = req.user.id;
      const { startDate, endDate, groupBy = 'day' } = req.query;

      const query = {
        user: userId,
        status: 'active'
      };

      // Add date filter if provided
      if (startDate || endDate) {
        query.createdAt = {};
        if (startDate) query.createdAt.$gte = new Date(startDate);
        if (endDate) query.createdAt.$lte = new Date(endDate);
      }

      const medications = await Medication.find(query);

      // Calculate adherence statistics
      const report = {
        period: {
          startDate: startDate || medications.reduce((min, med) => 
            med.addedDate < min ? med.addedDate : min, new Date()
          ).toISOString().split('T')[0],
          endDate: endDate || new Date().toISOString().split('T')[0]
        },
        summary: {
          totalMedications: medications.length,
          totalDoses: 0,
          takenDoses: 0,
          missedDoses: 0,
          adherenceRate: 0
        },
        medications: [],
        dailyAdherence: [],
        trends: {
          weekly: [],
          monthly: []
        }
      };

      medications.forEach(medication => {
        const taken = medication.adherence?.taken || 0;
        const missed = medication.adherence?.missed || 0;
        const total = taken + missed;
        const percentage = total > 0 ? Math.round((taken / total) * 100) : 0;

        report.summary.totalDoses += total;
        report.summary.takenDoses += taken;
        report.summary.missedDoses += missed;

        report.medications.push({
          id: medication._id,
          name: medication.name,
          dosage: medication.dosage,
          frequency: medication.frequency,
          adherence: {
            taken,
            missed,
            total,
            percentage
          },
          lastTaken: medication.lastTaken,
          nextDose: this.calculateNextDose(medication)
        });
      });

      // Calculate overall adherence rate
      report.summary.adherenceRate = report.summary.totalDoses > 0 ?
        Math.round((report.summary.takenDoses / report.summary.totalDoses) * 100) : 0;

      // Sort medications by adherence (lowest first)
      report.medications.sort((a, b) => a.adherence.percentage - b.adherence.percentage);

      // Generate recommendations
      report.recommendations = this.generateAdherenceRecommendations(report.medications);

      res.json({
        success: true,
        data: report
      });

    } catch (error) {
      logger.error('Adherence report error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to generate adherence report'
      });
    }
  }

  // Helper methods
  calculateNextDose(medication) {
    if (!medication.schedule || medication.schedule.length === 0) {
      return null;
    }

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();

    // Find next scheduled dose today
    for (const dose of medication.schedule) {
      const [hours, minutes] = dose.time.split(':').map(Number);
      const doseTime = hours * 60 + minutes;
      
      if (doseTime > currentTime) {
        const nextDoseTime = new Date(now);
        nextDoseTime.setHours(hours, minutes, 0, 0);
        
        return {
          time: nextDoseTime,
          status: 'upcoming',
          formattedTime: helpers.formatDate(nextDoseTime, 'HH:mm'),
          relativeTime: this.getRelativeTime(nextDoseTime)
        };
      }
    }

    // All doses passed today, return first dose tomorrow
    const [firstHours, firstMinutes] = medication.schedule[0].time.split(':').map(Number);
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(firstHours, firstMinutes, 0, 0);
    
    return {
      time: tomorrow,
      status: 'tomorrow',
      formattedTime: helpers.formatDate(tomorrow, 'HH:mm'),
      relativeTime: 'Tomorrow'
    };
  }

  calculateAdherence(medication) {
    const taken = medication.adherence?.taken || 0;
    const missed = medication.adherence?.missed || 0;
    const total = taken + missed;
    const percentage = total > 0 ? Math.round((taken / total) * 100) : 0;

    let status = 'excellent';
    if (percentage < 80) status = 'good';
    if (percentage < 60) status = 'fair';
    if (percentage < 40) status = 'poor';

    return {
      taken,
      missed,
      total,
      percentage,
      status,
      streak: this.calculateStreak(medication.history || [])
    };
  }

  calculateStockInfo(medication) {
    if (!medication.stock || medication.stock.current === undefined) {
      return {
        current: 0,
        total: 0,
        daysLeft: 0,
        status: 'not_tracked'
      };
    }

    const current = medication.stock.current;
    const dailyUsage = this.calculateDailyUsage(medication);
    const daysLeft = dailyUsage > 0 ? Math.floor(current / dailyUsage) : 0;

    let status = 'sufficient';
    if (daysLeft <= 7) status = 'low';
    if (daysLeft <= 3) status = 'critical';
    if (daysLeft === 0) status = 'out';

    return {
      current,
      total: medication.stock.total || 0,
      daysLeft,
      status,
      lastRefill: medication.stock.lastRefill,
      estimatedRefillDate: this.calculateNextRefillDate(medication)
    };
  }

  calculateDailyUsage(medication) {
    const frequency = helpers.parseFrequency(medication.frequency);
    const dailyDoses = frequency.times || 1;
    const doseQuantity = medication.dosage?.quantity || 1;
    
    return dailyDoses * doseQuantity;
  }

  calculateNextRefillDate(medication) {
    if (!medication.stock || medication.stock.current === 0) {
      return new Date();
    }

    const dailyUsage = this.calculateDailyUsage(medication);
    const daysLeft = Math.floor(medication.stock.current / dailyUsage);
    
    const nextRefill = new Date();
    nextRefill.setDate(nextRefill.getDate() + daysLeft);
    
    return nextRefill;
  }

  calculateStreak(history) {
    if (!history || history.length === 0) return 0;

    const takenHistory = history
      .filter(h => h.action === 'taken')
      .map(h => new Date(h.timestamp).toDateString())
      .sort();

    if (takenHistory.length === 0) return 0;

    let streak = 1;
    let currentDate = new Date(takenHistory[takenHistory.length - 1]);
    
    for (let i = takenHistory.length - 2; i >= 0; i--) {
      const prevDate = new Date(takenHistory[i]);
      const diffDays = Math.floor((currentDate - prevDate) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        streak++;
        currentDate = prevDate;
      } else {
        break;
      }
    }

    return streak;
  }

  generateDefaultSchedule(frequency) {
    const { times } = helpers.parseFrequency(frequency);
    
    if (times === 0) return []; // As needed medications
    
    const schedules = [];
    const interval = Math.floor(24 / times);
    
    for (let i = 0; i < times; i++) {
      const hour = (8 + i * interval) % 24; // Start at 8 AM
      const timeString = hour.toString().padStart(2, '0') + ':00';
      
      schedules.push({
        time: timeString,
        enabled: true,
        type: 'notification'
      });
    }
    
    return schedules;
  }

  generateSchedule(medication) {
    if (medication.schedule && medication.schedule.length > 0) {
      return medication.schedule;
    }
    
    return this.generateDefaultSchedule(medication.frequency);
  }

  getRelativeTime(date) {
    const now = new Date();
    const diffMs = date - now;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 0) return 'Overdue';
    if (diffMins < 60) return `In ${diffMins} minutes`;
    if (diffHours < 24) return `In ${diffHours} hours`;
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays < 7) return `In ${diffDays} days`;
    
    return helpers.formatDate(date, 'DD/MM/YYYY HH:mm');
  }

  calculateOverallAdherence(medications) {
    if (medications.length === 0) return 100;

    const totalPercentage = medications.reduce((sum, med) => 
      sum + (med.adherence?.percentage || 100), 0
    );
    
    return Math.round(totalPercentage / medications.length);
  }

  generateAdherenceRecommendations(medications) {
    const recommendations = [];
    
    medications.forEach(med => {
      const adherence = med.adherence?.percentage || 100;
      
      if (adherence < 80) {
        let suggestion = '';
        let severity = 'medium';
        
        if (adherence < 50) {
          suggestion = 'Very low adherence. Consider discussing with doctor about medication adjustment or alternative treatments.';
          severity = 'high';
        } else if (adherence < 70) {
          suggestion = 'Low adherence. Try setting multiple reminders or using pill organizers.';
          severity = 'medium';
        } else {
          suggestion = 'Good adherence, but could be better. Consider linking medication time with daily routines.';
          severity = 'low';
        }

        recommendations.push({
          medication: med.name,
          adherence,
          suggestion,
          severity,
          actions: [
            'Set reminders',
            'Use pill organizer',
            'Discuss with doctor'
          ]
        });
      }
    });

    return recommendations;
  }
}

module.exports = new MedicationController();