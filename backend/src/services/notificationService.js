const { 
  sendPushNotification, 
  sendMulticastNotification,
  subscribeToTopic,
  sendToTopic 
} = require('../config/firebase');
const User = require('../models/User');
const Medication = require('../models/Medication');
const logger = require('../utils/logger');
const cron = require('node-cron');

class NotificationService {
  constructor() {
    this.scheduledJobs = new Map();
    this.initializeScheduledTasks();
  }

  initializeScheduledTasks() {
    // Daily medication adherence check (runs at 9 PM)
    cron.schedule('0 21 * * *', () => {
      this.checkDailyAdherence();
    });

    // Medication refill reminders (runs daily at 10 AM)
    cron.schedule('0 10 * * *', () => {
      this.checkMedicationRefills();
    });

    // Weekly adherence report (runs every Sunday at 8 PM)
    cron.schedule('0 20 * * 0', () => {
      this.sendWeeklyAdherenceReports();
    });

    logger.info('✅ Notification scheduled tasks initialized');
  }

  async sendMedicationReminder(userId, medicationId, medicationName, dosage, time) {
    try {
      const user = await User.findById(userId);
      
      if (!user || !user.notificationTokens || user.notificationTokens.length === 0) {
        logger.warn(`No notification tokens for user ${userId}`);
        return { success: false, error: 'No device tokens' };
      }

      const notification = {
        title: '💊 Medication Reminder',
        body: `Time to take ${medicationName} ${dosage}`,
        data: {
          type: 'medication_reminder',
          medicationId,
          medicationName,
          dosage,
          time: new Date().toISOString(),
          action: 'mark_as_taken'
        }
      };

      // Send to all registered devices
      const result = await sendMulticastNotification(
        user.notificationTokens,
        notification,
        {
          sound: 'default',
          priority: 'high',
          badge: '1'
        }
      );

      // Remove failed tokens
      if (result.failedTokens && result.failedTokens.length > 0) {
        await this.cleanupFailedTokens(userId, result.failedTokens);
      }

      logger.info(`Medication reminder sent for ${medicationName}`, {
        userId,
        medicationId,
        successCount: result.successCount,
        failureCount: result.failureCount
      });

      return result;

    } catch (error) {
      logger.error('Medication reminder error:', error);
      return { success: false, error: error.message };
    }
  }

  async scheduleMedicationReminders(userId, medicationId, medicationName, schedule) {
    try {
      if (!schedule || schedule.length === 0) {
        logger.warn(`No schedule provided for medication ${medicationId}`);
        return;
      }

      // Cancel existing reminders for this medication
      this.cancelMedicationReminders(userId, medicationId);

      // Schedule new reminders
      schedule.forEach((dose, index) => {
        if (dose.enabled !== false) {
          const [hours, minutes] = dose.time.split(':').map(Number);
          
          // Create cron expression for daily schedule
          const cronExpression = `${minutes} ${hours} * * *`;
          const jobId = `${userId}_${medicationId}_${index}`;

          const job = cron.schedule(cronExpression, async () => {
            await this.sendMedicationReminder(
              userId,
              medicationId,
              medicationName,
              dose.dosage || 'as prescribed',
              dose.time
            );
          }, {
            scheduled: true,
            timezone: 'Asia/Kolkata' // Adjust based on user preference
          });

          this.scheduledJobs.set(jobId, job);
          
          logger.info(`Scheduled reminder for ${medicationName} at ${dose.time}`, {
            userId,
            medicationId,
            jobId
          });
        }
      });

    } catch (error) {
      logger.error('Schedule medication reminders error:', error);
    }
  }

  async updateMedicationReminders(userId, medicationId, medicationName, newSchedule) {
    await this.cancelMedicationReminders(userId, medicationId);
    await this.scheduleMedicationReminders(userId, medicationId, medicationName, newSchedule);
  }

  cancelMedicationReminders(userId, medicationId) {
    // Cancel all jobs for this medication
    const jobPrefix = `${userId}_${medicationId}_`;
    
    for (const [jobId, job] of this.scheduledJobs.entries()) {
      if (jobId.startsWith(jobPrefix)) {
        job.stop();
        this.scheduledJobs.delete(jobId);
        
        logger.info(`Cancelled reminder job: ${jobId}`);
      }
    }
  }

  async sendMissedDoseNotification(userId, medicationName, dosage) {
    try {
      const user = await User.findById(userId);
      
      if (!user || !user.notificationTokens || user.notificationTokens.length === 0) {
        return;
      }

      const notification = {
        title: '⏰ Missed Dose Alert',
        body: `You missed your dose of ${medicationName}. Take it as soon as you remember.`,
        data: {
          type: 'missed_dose',
          medicationName,
          dosage,
          time: new Date().toISOString(),
          action: 'mark_as_taken_late'
        }
      };

      await sendMulticastNotification(user.notificationTokens, notification);

      logger.info(`Missed dose notification sent for ${medicationName}`, {
        userId
      });

    } catch (error) {
      logger.error('Missed dose notification error:', error);
    }
  }

  async sendRefillReminder(userId, medicationName, daysLeft) {
    try {
      const user = await User.findById(userId);
      
      if (!user || !user.notificationTokens || user.notificationTokens.length === 0) {
        return;
      }

      let title, body;
      
      if (daysLeft <= 0) {
        title = '🔄 Out of Medication';
        body = `${medicationName} is out of stock. Please refill immediately.`;
      } else if (daysLeft <= 3) {
        title = '⚠️ Low Stock Alert';
        body = `${medicationName} is running low (${daysLeft} days left). Time to refill.`;
      } else {
        title = '📋 Refill Reminder';
        body = `${medicationName} needs refill soon (${daysLeft} days left).`;
      }

      const notification = {
        title,
        body,
        data: {
          type: 'refill_reminder',
          medicationName,
          daysLeft,
          time: new Date().toISOString(),
          action: 'refill_medication'
        }
      };

      await sendMulticastNotification(user.notificationTokens, notification);

      logger.info(`Refill reminder sent for ${medicationName}`, {
        userId,
        daysLeft
      });

    } catch (error) {
      logger.error('Refill reminder error:', error);
    }
  }

  async sendInteractionAlert(userId, medications, severity, description) {
    try {
      const user = await User.findById(userId);
      
      if (!user || !user.notificationTokens || user.notificationTokens.length === 0) {
        return;
      }

      const severityEmoji = {
        high: '🚨',
        medium: '⚠️',
        low: 'ℹ️'
      }[severity] || 'ℹ️';

      const notification = {
        title: `${severityEmoji} Medication Interaction Alert`,
        body: `Potential ${severity} interaction between ${medications.join(' and ')}: ${description.substring(0, 100)}...`,
        data: {
          type: 'interaction_alert',
          medications,
          severity,
          description,
          time: new Date().toISOString(),
          action: 'view_interactions'
        }
      };

      await sendMulticastNotification(user.notificationTokens, notification);

      logger.info(`Interaction alert sent for ${medications.join(', ')}`, {
        userId,
        severity
      });

    } catch (error) {
      logger.error('Interaction alert error:', error);
    }
  }

  async sendEmergencyAlert(userId, message) {
    try {
      const user = await User.findById(userId);
      
      if (!user || !user.notificationTokens || user.notificationTokens.length === 0) {
        return;
      }

      const notification = {
        title: '🚨 Emergency Alert',
        body: message,
        data: {
          type: 'emergency_alert',
          time: new Date().toISOString(),
          action: 'emergency_assistant'
        }
      };

      await sendMulticastNotification(user.notificationTokens, notification, {
        priority: 'max',
        ttl: 3600,
        collapseKey: 'emergency'
      });

      logger.warn(`Emergency alert sent to user ${userId}`, {
        message: message.substring(0, 50)
      });

    } catch (error) {
      logger.error('Emergency alert error:', error);
    }
  }

  async sendAppointmentReminder(userId, appointmentDetails) {
    try {
      const user = await User.findById(userId);
      
      if (!user || !user.notificationTokens || user.notificationTokens.length === 0) {
        return;
      }

      const { title, date, time, location, doctor } = appointmentDetails;
      
      const notification = {
        title: '📅 Appointment Reminder',
        body: `${title} with ${doctor} at ${time} on ${date}`,
        data: {
          type: 'appointment_reminder',
          ...appointmentDetails,
          time: new Date().toISOString(),
          action: 'view_appointment'
        }
      };

      await sendMulticastNotification(user.notificationTokens, notification);

      logger.info(`Appointment reminder sent for ${title}`, {
        userId,
        appointmentDate: date
      });

    } catch (error) {
      logger.error('Appointment reminder error:', error);
    }
  }

  async sendWelcomeNotification(userId) {
    try {
      const user = await User.findById(userId);
      
      if (!user || !user.notificationTokens || user.notificationTokens.length === 0) {
        return;
      }

      const notification = {
        title: '🎉 Welcome to MediFlow!',
        body: 'Your health companion is ready to help you manage medications safely.',
        data: {
          type: 'welcome',
          time: new Date().toISOString(),
          action: 'explore_app'
        }
      };

      await sendMulticastNotification(user.notificationTokens, notification);

      logger.info(`Welcome notification sent to user ${userId}`);

    } catch (error) {
      logger.error('Welcome notification error:', error);
    }
  }

  async checkDailyAdherence() {
    try {
      logger.info('Starting daily adherence check...');
      
      // Find users with active medications
      const users = await User.find({
        'preferences.notifications.medicationReminders': true
      }).select('_id notificationTokens');

      let processedCount = 0;
      
      for (const user of users) {
        const medications = await Medication.find({
          user: user._id,
          status: 'active',
          lastTaken: { 
            $lt: new Date(new Date().setHours(0, 0, 0, 0)) 
          }
        }).select('name dosage frequency');

        if (medications.length > 0 && user.notificationTokens && user.notificationTokens.length > 0) {
          const missedMeds = medications.map(m => m.name).join(', ');
          
          const notification = {
            title: '📊 Daily Adherence Summary',
            body: `You have ${medications.length} medication(s) to take today: ${missedMeds}`,
            data: {
              type: 'daily_adherence',
              missedCount: medications.length,
              medications: medications.map(m => m.name),
              time: new Date().toISOString(),
              action: 'view_medications'
            }
          };

          await sendMulticastNotification(user.notificationTokens, notification);
          processedCount++;
        }
      }

      logger.info(`Daily adherence check completed. Processed ${processedCount} users.`);

    } catch (error) {
      logger.error('Daily adherence check error:', error);
    }
  }

  async checkMedicationRefills() {
    try {
      logger.info('Starting medication refill check...');
      
      const medications = await Medication.find({
        status: 'active',
        'stock.current': { $gt: 0 }
      }).populate('user', 'notificationTokens preferences.notifications.refillAlerts');

      let reminderCount = 0;
      
      for (const medication of medications) {
        if (!medication.user || 
            !medication.user.preferences?.notifications?.refillAlerts ||
            !medication.user.notificationTokens ||
            medication.user.notificationTokens.length === 0) {
          continue;
        }

        const dailyUsage = this.calculateDailyUsage(medication);
        const daysLeft = dailyUsage > 0 ? Math.floor(medication.stock.current / dailyUsage) : 0;
        
        // Send reminder if 3 days or less remaining
        if (daysLeft <= 3) {
          await this.sendRefillReminder(
            medication.user._id,
            medication.name,
            daysLeft
          );
          reminderCount++;
        }
      }

      logger.info(`Refill check completed. Sent ${reminderCount} reminders.`);

    } catch (error) {
      logger.error('Medication refill check error:', error);
    }
  }

  async sendWeeklyAdherenceReports() {
    try {
      logger.info('Starting weekly adherence report generation...');
      
      const users = await User.find({
        'preferences.notifications.medicationReminders': true
      }).select('_id personalInfo.name notificationTokens');

      let reportCount = 0;
      
      for (const user of users) {
        if (!user.notificationTokens || user.notificationTokens.length === 0) {
          continue;
        }

        const medications = await Medication.find({
          user: user._id,
          status: 'active'
        }).select('name adherence');

        if (medications.length === 0) continue;

        const totalAdherence = medications.reduce((sum, med) => 
          sum + (med.adherence?.percentage || 0), 0
        );
        const averageAdherence = Math.round(totalAdherence / medications.length);

        const notification = {
          title: '📈 Weekly Adherence Report',
          body: `Your medication adherence this week: ${averageAdherence}%`,
          data: {
            type: 'weekly_report',
            averageAdherence,
            medicationCount: medications.length,
            time: new Date().toISOString(),
            action: 'view_adherence_report'
          }
        };

        await sendMulticastNotification(user.notificationTokens, notification);
        reportCount++;
      }

      logger.info(`Weekly reports sent to ${reportCount} users.`);

    } catch (error) {
      logger.error('Weekly adherence report error:', error);
    }
  }

  async cleanupFailedTokens(userId, failedTokens) {
    try {
      await User.findByIdAndUpdate(userId, {
        $pull: { 
          notificationTokens: { 
            $in: failedTokens.map(t => t.token) 
          } 
        }
      });

      logger.info(`Cleaned up ${failedTokens.length} failed tokens for user ${userId}`);

    } catch (error) {
      logger.error('Cleanup failed tokens error:', error);
    }
  }

  calculateDailyUsage(medication) {
    const frequency = medication.frequency?.toLowerCase() || '';
    let dailyDoses = 1;
    
    if (frequency.includes('twice') || frequency === 'bd') dailyDoses = 2;
    else if (frequency.includes('three') || frequency === 'tds') dailyDoses = 3;
    else if (frequency.includes('four') || frequency === 'qid') dailyDoses = 4;
    
    const doseQuantity = medication.dosage?.quantity || 1;
    return dailyDoses * doseQuantity;
  }

  // Manual notification sending (for testing/admin purposes)
  async sendCustomNotification(userId, title, body, data = {}) {
    try {
      const user = await User.findById(userId);
      
      if (!user || !user.notificationTokens || user.notificationTokens.length === 0) {
        return { success: false, error: 'No device tokens' };
      }

      const notification = {
        title,
        body,
        data: {
          ...data,
          type: 'custom',
          time: new Date().toISOString()
        }
      };

      const result = await sendMulticastNotification(user.notificationTokens, notification);

      logger.info(`Custom notification sent to user ${userId}`, {
        title,
        successCount: result.successCount
      });

      return result;

    } catch (error) {
      logger.error('Custom notification error:', error);
      return { success: false, error: error.message };
    }
  }

  // Batch notification for multiple users
  async sendBatchNotification(userIds, title, body, data = {}) {
    try {
      const users = await User.find({ 
        _id: { $in: userIds },
        notificationTokens: { $exists: true, $ne: [] }
      }).select('notificationTokens');

      let totalSuccess = 0;
      let totalFailure = 0;
      
      for (const user of users) {
        const result = await sendMulticastNotification(
          user.notificationTokens,
          { title, body },
          { ...data, userId: user._id.toString() }
        );
        
        totalSuccess += result.successCount || 0;
        totalFailure += result.failureCount || 0;
      }

      logger.info(`Batch notification sent to ${users.length} users`, {
        totalSuccess,
        totalFailure
      });

      return {
        success: true,
        usersProcessed: users.length,
        totalSuccess,
        totalFailure
      };

    } catch (error) {
      logger.error('Batch notification error:', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = new NotificationService();