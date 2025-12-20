const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const Medication = require('../models/Medication');
const User = require('../models/User');
const NotificationService = require('../services/notificationService');
const logger = require('../utils/logger');

// All routes require authentication
router.use(authMiddleware.authenticate);

// Get all reminders
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;
    
    const medications = await Medication.find({
      user: userId,
      status: 'active'
    }).select('name schedule dosage frequency nextDoseTime');

    // Extract and format reminders
    const reminders = [];
    
    medications.forEach(medication => {
      if (medication.schedule && medication.schedule.length > 0) {
        medication.schedule.forEach((dose, index) => {
          if (dose.enabled !== false) {
            reminders.push({
              id: `${medication._id}_${index}`,
              medicationId: medication._id,
              medicationName: medication.name,
              dosage: medication.dosage,
              time: dose.time,
              type: dose.type || 'notification',
              enabled: dose.enabled !== false,
              nextOccurrence: calculateNextOccurrence(dose.time),
              frequency: medication.frequency
            });
          }
        });
      }
    });

    // Sort by time
    reminders.sort((a, b) => a.time.localeCompare(b.time));

    res.json({
      success: true,
      data: {
        reminders,
        count: reminders.length,
        nextReminder: reminders.length > 0 ? reminders[0] : null
      }
    });

  } catch (error) {
    logger.error('Get reminders error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get reminders'
    });
  }
});

// Create/update reminder
router.post('/', async (req, res) => {
  try {
    const userId = req.user.id;
    const { medicationId, schedule } = req.body;

    if (!medicationId || !schedule || !Array.isArray(schedule)) {
      return res.status(400).json({
        success: false,
        error: 'Medication ID and schedule array are required'
      });
    }

    // Verify medication belongs to user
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

    // Validate schedule times
    const validatedSchedule = schedule.map(dose => ({
      time: validateTimeFormat(dose.time),
      enabled: dose.enabled !== false,
      type: dose.type || 'notification',
      dosage: dose.dosage || medication.dosage
    }));

    // Update medication schedule
    medication.schedule = validatedSchedule;
    medication.updatedAt = new Date();
    
    await medication.save();

    // Update scheduled notifications
    await NotificationService.updateMedicationReminders(
      userId,
      medicationId,
      medication.name,
      validatedSchedule
    );

    res.json({
      success: true,
      message: 'Reminders updated successfully',
      data: {
        medicationId,
        schedule: validatedSchedule,
        nextReminder: validatedSchedule.find(d => d.enabled) || null
      }
    });

  } catch (error) {
    logger.error('Create reminder error:', error);
    
    if (error.message.includes('Invalid time format')) {
      return res.status(400).json({
        success: false,
        error: 'Invalid time format. Use HH:MM (24-hour format)'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to create reminder'
    });
  }
});

// Toggle reminder
router.post('/:reminderId/toggle', async (req, res) => {
  try {
    const { reminderId } = req.params;
    const userId = req.user.id;
    const { enabled } = req.body;

    // Parse reminder ID (format: medicationId_index)
    const [medicationId, index] = reminderId.split('_');
    
    if (!medicationId || index === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Invalid reminder ID format'
      });
    }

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

    // Update specific reminder
    if (!medication.schedule || !medication.schedule[parseInt(index)]) {
      return res.status(404).json({
        success: false,
        error: 'Reminder not found'
      });
    }

    medication.schedule[parseInt(index)].enabled = enabled !== false;
    medication.updatedAt = new Date();
    
    await medication.save();

    // Update notifications
    await NotificationService.updateMedicationReminders(
      userId,
      medicationId,
      medication.name,
      medication.schedule
    );

    res.json({
      success: true,
      message: `Reminder ${enabled ? 'enabled' : 'disabled'} successfully`,
      data: {
        reminderId,
        enabled: medication.schedule[parseInt(index)].enabled
      }
    });

  } catch (error) {
    logger.error('Toggle reminder error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to toggle reminder'
    });
  }
});

// Test reminder (send immediately)
router.post('/:reminderId/test', async (req, res) => {
  try {
    const { reminderId } = req.params;
    const userId = req.user.id;

    // Parse reminder ID
    const [medicationId, index] = reminderId.split('_');
    
    const medication = await Medication.findOne({
      _id: medicationId,
      user: userId
    }).select('name dosage schedule');

    if (!medication || !medication.schedule || !medication.schedule[parseInt(index)]) {
      return res.status(404).json({
        success: false,
        error: 'Reminder not found'
      });
    }

    const dose = medication.schedule[parseInt(index)];
    
    // Send test notification
    const result = await NotificationService.sendMedicationReminder(
      userId,
      medicationId,
      medication.name,
      dose.dosage || medication.dosage,
      'Test Reminder'
    );

    if (!result.success) {
      return res.status(500).json({
        success: false,
        error: 'Failed to send test notification'
      });
    }

    res.json({
      success: true,
      message: 'Test reminder sent successfully',
      data: {
        medicationName: medication.name,
        timeSent: new Date().toISOString(),
        devicesReached: result.successCount || 0
      }
    });

  } catch (error) {
    logger.error('Test reminder error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to send test reminder'
    });
  }
});

// Get upcoming reminders (next 24 hours)
router.get('/upcoming', async (req, res) => {
  try {
    const userId = req.user.id;
    
    const medications = await Medication.find({
      user: userId,
      status: 'active'
    }).select('name schedule dosage');

    const now = new Date();
    const next24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    
    const upcomingReminders = [];

    medications.forEach(medication => {
      if (!medication.schedule) return;
      
      medication.schedule.forEach((dose, index) => {
        if (dose.enabled !== false) {
          const [hours, minutes] = dose.time.split(':').map(Number);
          const reminderTime = new Date(now);
          reminderTime.setHours(hours, minutes, 0, 0);
          
          // If time has passed today, check for tomorrow
          if (reminderTime < now) {
            reminderTime.setDate(reminderTime.getDate() + 1);
          }
          
          if (reminderTime <= next24Hours) {
            upcomingReminders.push({
              id: `${medication._id}_${index}`,
              medicationId: medication._id,
              medicationName: medication.name,
              dosage: dose.dosage || medication.dosage,
              time: dose.time,
              scheduledTime: reminderTime,
              relativeTime: getRelativeTime(reminderTime),
              isToday: reminderTime.getDate() === now.getDate()
            });
          }
        }
      });
    });

    // Sort by time
    upcomingReminders.sort((a, b) => a.scheduledTime - b.scheduledTime);

    res.json({
      success: true,
      data: {
        reminders: upcomingReminders,
        count: upcomingReminders.length,
        nextReminder: upcomingReminders[0] || null
      }
    });

  } catch (error) {
    logger.error('Get upcoming reminders error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get upcoming reminders'
    });
  }
});

// Get missed reminders
router.get('/missed', async (req, res) => {
  try {
    const userId = req.user.id;
    const { hours = 24 } = req.query;

    const cutoffTime = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    const medications = await Medication.find({
      user: userId,
      status: 'active',
      lastTaken: { $lt: cutoffTime }
    }).select('name dosage frequency schedule lastTaken');

    const missedReminders = medications.map(medication => {
      const nextDose = calculateNextDoseFromSchedule(medication.schedule);
      const hoursMissed = Math.floor((Date.now() - medication.lastTaken) / (60 * 60 * 1000));
      
      return {
        medicationId: medication._id,
        medicationName: medication.name,
        dosage: medication.dosage,
        frequency: medication.frequency,
        lastTaken: medication.lastTaken,
        hoursMissed,
        nextScheduledDose: nextDose,
        severity: hoursMissed > 48 ? 'high' : hoursMissed > 24 ? 'medium' : 'low'
      };
    });

    res.json({
      success: true,
      data: {
        reminders: missedReminders,
        count: missedReminders.length,
        cutoffTime,
        summary: {
          total: missedReminders.length,
          high: missedReminders.filter(r => r.severity === 'high').length,
          medium: missedReminders.filter(r => r.severity === 'medium').length,
          low: missedReminders.filter(r => r.severity === 'low').length
        }
      }
    });

  } catch (error) {
    logger.error('Get missed reminders error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get missed reminders'
    });
  }
});

// Register device token for notifications
router.post('/register-device', async (req, res) => {
  try {
    const userId = req.user.id;
    const { deviceToken, deviceInfo = {} } = req.body;

    if (!deviceToken) {
      return res.status(400).json({
        success: false,
        error: 'Device token is required'
      });
    }

    const user = await User.findById(userId);
    
    if (!user.notificationTokens) {
      user.notificationTokens = [];
    }

    // Add token if not already present
    if (!user.notificationTokens.includes(deviceToken)) {
      user.notificationTokens.push(deviceToken);
      
      // Limit to 5 devices per user
      if (user.notificationTokens.length > 5) {
        user.notificationTokens = user.notificationTokens.slice(-5);
      }
      
      await user.save();
    }

    // Store device info if provided
    if (deviceInfo.os || deviceInfo.model) {
      user.devices = user.devices || [];
      
      const existingDevice = user.devices.find(d => d.token === deviceToken);
      
      if (existingDevice) {
        existingDevice.lastSeen = new Date();
        existingDevice.info = deviceInfo;
      } else {
        user.devices.push({
          token: deviceToken,
          info: deviceInfo,
          registeredAt: new Date(),
          lastSeen: new Date()
        });
      }
      
      await user.save();
    }

    logger.info(`Device registered for user ${userId}`, {
      deviceToken: deviceToken.substring(0, 20) + '...',
      deviceCount: user.notificationTokens.length
    });

    res.json({
      success: true,
      message: 'Device registered successfully',
      data: {
        devicesRegistered: user.notificationTokens.length,
        currentDevice: {
          token: deviceToken.substring(0, 20) + '...',
          registered: true
        }
      }
    });

  } catch (error) {
    logger.error('Register device error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to register device'
    });
  }
});

// Unregister device token
router.post('/unregister-device', async (req, res) => {
  try {
    const userId = req.user.id;
    const { deviceToken } = req.body;

    if (!deviceToken) {
      return res.status(400).json({
        success: false,
        error: 'Device token is required'
      });
    }

    const user = await User.findById(userId);
    
    if (user.notificationTokens && user.notificationTokens.includes(deviceToken)) {
      user.notificationTokens = user.notificationTokens.filter(
        token => token !== deviceToken
      );
      
      // Also remove from devices array
      if (user.devices) {
        user.devices = user.devices.filter(d => d.token !== deviceToken);
      }
      
      await user.save();
    }

    logger.info(`Device unregistered for user ${userId}`, {
      deviceToken: deviceToken.substring(0, 20) + '...'
    });

    res.json({
      success: true,
      message: 'Device unregistered successfully',
      data: {
        devicesRemaining: user.notificationTokens?.length || 0
      }
    });

  } catch (error) {
    logger.error('Unregister device error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to unregister device'
    });
  }
});

// Get notification preferences
router.get('/preferences', async (req, res) => {
  try {
    const userId = req.user.id;
    
    const user = await User.findById(userId).select('preferences.notifications devices');

    const preferences = user.preferences?.notifications || {
      medicationReminders: true,
      interactionAlerts: true,
      refillAlerts: true,
      appointmentReminders: true,
      adherenceReports: true
    };

    const devices = user.devices || [];

    res.json({
      success: true,
      data: {
        preferences,
        devices: devices.map(device => ({
          id: device._id,
          lastSeen: device.lastSeen,
          info: device.info,
          isActive: Date.now() - new Date(device.lastSeen).getTime() < 7 * 24 * 60 * 60 * 1000
        })),
        summary: {
          totalDevices: devices.length,
          activeDevices: devices.filter(d => 
            Date.now() - new Date(d.lastSeen).getTime() < 7 * 24 * 60 * 60 * 1000
          ).length
        }
      }
    });

  } catch (error) {
    logger.error('Get preferences error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get notification preferences'
    });
  }
});

// Update notification preferences
router.put('/preferences', async (req, res) => {
  try {
    const userId = req.user.id;
    const { preferences } = req.body;

    if (!preferences || typeof preferences !== 'object') {
      return res.status(400).json({
        success: false,
        error: 'Preferences object is required'
      });
    }

    const user = await User.findById(userId);
    
    if (!user.preferences) {
      user.preferences = {};
    }
    
    user.preferences.notifications = {
      ...(user.preferences.notifications || {}),
      ...preferences
    };
    
    await user.save();

    res.json({
      success: true,
      message: 'Preferences updated successfully',
      data: user.preferences.notifications
    });

  } catch (error) {
    logger.error('Update preferences error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update preferences'
    });
  }
});

// Helper functions
function validateTimeFormat(time) {
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
  
  if (!timeRegex.test(time)) {
    throw new Error('Invalid time format. Use HH:MM (24-hour format)');
  }
  
  return time;
}

function calculateNextOccurrence(time) {
  const [hours, minutes] = time.split(':').map(Number);
  const now = new Date();
  const nextTime = new Date(now);
  
  nextTime.setHours(hours, minutes, 0, 0);
  
  if (nextTime < now) {
    nextTime.setDate(nextTime.getDate() + 1);
  }
  
  return nextTime;
}

function getRelativeTime(date) {
  const now = new Date();
  const diffMs = date - now;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  
  if (diffMins < 0) return 'Overdue';
  if (diffMins < 60) return `In ${diffMins} minutes`;
  if (diffHours < 24) return `In ${diffHours} hours`;
  
  const diffDays = Math.floor(diffMs / 86400000);
  return diffDays === 1 ? 'Tomorrow' : `In ${diffDays} days`;
}

function calculateNextDoseFromSchedule(schedule) {
  if (!schedule || schedule.length === 0) return null;
  
  const enabledDoses = schedule.filter(d => d.enabled !== false);
  if (enabledDoses.length === 0) return null;
  
  // Return the earliest time
  return enabledDoses.sort((a, b) => a.time.localeCompare(b.time))[0].time;
}

module.exports = router;