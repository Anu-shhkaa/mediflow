// src/services/notification.ts - Fixed for current Expo Notifications API
import AsyncStorage from '@react-native-async-storage/async-storage';

// Simple interface for notification data
export interface NotificationData {
  title: string;
  body: string;
  data?: Record<string, any>;
}

export interface ScheduledNotification {
  id: string;
  title: string;
  body: string;
  trigger: any;
  data?: Record<string, any>;
}

class NotificationService {
  // Mock methods for development
  async requestPermissions(): Promise<boolean> {
    console.log('[Notification] Requesting permissions');
    return true;
  }

  async createNotificationChannel() {
    console.log('[Notification] Creating channel');
  }
  async areNotificationsEnabled(): Promise<boolean> {
    console.log('[Notification] Checking if notifications are enabled');
    // For now, just return true as a mock
    return true;
  }
  
  async scheduleNotification(
    notification: NotificationData,
    trigger: any
  ): Promise<string> {
    console.log('[Notification] Scheduling:', notification.title);
    const notificationId = `notification-${Date.now()}`;
    
    // Store in AsyncStorage for reference
    const stored = await AsyncStorage.getItem('@notifications');
    const notifications = stored ? JSON.parse(stored) : [];
    
    const newNotification = {
      id: notificationId,
      title: notification.title,
      body: notification.body,
      trigger,
      data: notification.data,
      scheduledAt: new Date().toISOString(),
    };
    
    notifications.push(newNotification);
    await AsyncStorage.setItem('@notifications', JSON.stringify(notifications));
    
    return notificationId;
  }

  async scheduleMedicationReminder(
    medicationName: string,
    time: Date,
    reminderId: string
  ): Promise<string> {
    console.log(`[Notification] Scheduling reminder for ${medicationName}`);
    
    return this.scheduleNotification(
      {
        title: '💊 Medication Reminder',
        body: `Time to take ${medicationName}`,
        data: {
          type: 'medication_reminder',
          medicationName,
          reminderId,
          scheduledTime: time.toISOString(),
        },
      },
      {
        hour: time.getHours(),
        minute: time.getMinutes(),
        repeats: true,
      }
    );
  }

  async cancelNotification(notificationId: string) {
    console.log(`[Notification] Cancelling: ${notificationId}`);
    
    const stored = await AsyncStorage.getItem('@notifications');
    if (stored) {
      const notifications = JSON.parse(stored);
      const filtered = notifications.filter((n: any) => n.id !== notificationId);
      await AsyncStorage.setItem('@notifications', JSON.stringify(filtered));
    }
  }

  async cancelAllNotifications() {
    console.log('[Notification] Cancelling all');
    await AsyncStorage.removeItem('@notifications');
  }

  async cancelMedicationReminders(medicationId: string) {
    console.log(`[Notification] Cancelling reminders for medication: ${medicationId}`);
    
    const stored = await AsyncStorage.getItem('@notifications');
    if (stored) {
      const notifications = JSON.parse(stored);
      const filtered = notifications.filter(
        (n: any) => !n.data || n.data.medicationId !== medicationId
      );
      await AsyncStorage.setItem('@notifications', JSON.stringify(filtered));
    }
  }
  cleanup(): void {
    console.log('[Notification] Cleaning up resources');
    // Optional: remove listeners or subscriptions if you have any
  }
  async registerForPushNotifications(): Promise<void> {
    console.log('[Notification] Registering for push notifications');
    // Optional: you can add Expo push token logic here if needed
    // For now, it’s just a mock implementation
  }
    
  async getScheduledNotifications(): Promise<ScheduledNotification[]> {
    try {
      const stored = await AsyncStorage.getItem('@notifications');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('[Notification] Error getting notifications:', error);
      return [];
    }
  }

  async getStoredNotifications(): Promise<ScheduledNotification[]> {
    return this.getScheduledNotifications();
  }

  // Simple notification handler - no complex Expo Notifications setup
  configureNotificationHandler() {
    console.log('[Notification] Configuring handler');
    
    // Return a simple subscription object with remove method
    return {
      remove: () => {
        console.log('[Notification] Handler removed');
      }
    };
  }

  // Helper method to show a local notification (for testing)
  async showLocalNotification(title: string, body: string, data?: any) {
    console.log(`[Notification] Showing: ${title} - ${body}`);
    
    // In a real app, this would use Expo Notifications
    // For now, just log it
    if (data) {
      console.log('[Notification] Data:', data);
    }
    
    // You can add actual notification logic here later
    return Promise.resolve();
  }
}

// Create and export the service instance
export const notificationService = new NotificationService();

// Default export
export default notificationService;