import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import { notificationService } from '../services/notification';
import { NOTIFICATION_CONFIG } from '../config/constants';

interface Reminder {
  id: string;
  title: string;
  body: string;
  time: string;
  medicationId?: string;
  data?: any;
}

interface UseNotificationsReturn {
  reminders: Reminder[];
  upcomingReminders: Reminder[];
  isPermissionGranted: boolean;
  isLoading: boolean;
  scheduleMedicationReminder: (
    medicationId: string,
    medicationName: string,
    time: string,
    message?: string
  ) => Promise<string>;
  cancelReminder: (notificationId: string) => Promise<void>;
  cancelAllReminders: () => Promise<void>;
  requestPermission: () => Promise<boolean>;
  checkPermission: () => Promise<boolean>;
}

export const useNotifications = (): UseNotificationsReturn => {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [upcomingReminders, setUpcomingReminders] = useState<Reminder[]>([]);
  const [isPermissionGranted, setIsPermissionGranted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initializeNotifications();
    
    return () => {
      notificationService.cleanup();
    };
  }, []);

  const initializeNotifications = async () => {
    try {
      // Create notification channel (Android)
      await notificationService.createNotificationChannel();
      
      // Check if notifications are enabled
      const hasPermission = await notificationService.areNotificationsEnabled();

  
      setIsPermissionGranted(hasPermission);
      
      if (hasPermission) {
        // Register for push notifications (void)
        await notificationService.registerForPushNotifications();
        
        // Load existing reminders
        await loadScheduledReminders();
      }
    } catch (error) {
      console.error('Notification initialization error:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const loadScheduledReminders = async () => {
    try {
      const scheduled = await notificationService.getScheduledNotifications();
      
      const reminderList: Reminder[] = scheduled.map(notification => ({
        id: notification.id,
        title: notification.title,
        body: notification.body,
        time: extractTimeFromTrigger(notification.trigger),
        medicationId: notification.data?.medicationId,
        data: notification.data,
      }));
      
      
      setReminders(reminderList);
      filterUpcomingReminders(reminderList);
    } catch (error) {
      console.error('Load reminders error:', error);
    }
  };

  const extractTimeFromTrigger = (trigger: any): string => {
    if ('hour' in trigger && 'minute' in trigger) {
      return `${String(trigger.hour).padStart(2, '0')}:${String(trigger.minute).padStart(2, '0')}`;
    }
    return '08:00';
  };
  

  const filterUpcomingReminders = (reminderList: Reminder[]) => {
    const now = new Date();
    const upcoming = reminderList.filter(reminder => {
      const [hours, minutes] = reminder.time.split(':').map(Number);
      const reminderTime = new Date();
      reminderTime.setHours(hours, minutes, 0, 0);
      
      // If time has passed today, check for tomorrow
      if (reminderTime <= now) {
        reminderTime.setDate(reminderTime.getDate() + 1);
      }
      
      // Show reminders within next 24 hours
      return reminderTime.getTime() - now.getTime() <= 24 * 60 * 60 * 1000;
    });
    
    setUpcomingReminders(upcoming);
  };

  const scheduleMedicationReminder = useCallback(async (
    medicationId: string,
    medicationName: string,
    time: string,
    message: string = 'Take as prescribed'
  ): Promise<string> => {
    if (!isPermissionGranted) {
      const granted = await requestPermission();
      if (!granted) {
        throw new Error('Notification permission not granted');
      }
    }

    try {
      const reminderTime = new Date();
      const [hours, minutes] = time.split(':').map(Number);
      reminderTime.setHours(hours, minutes, 0, 0);
      
      const notificationId = await notificationService.scheduleMedicationReminder(
        medicationName,
        reminderTime,
        medicationId
      );
      
      
      const newReminder: Reminder = {
        id: notificationId,
        title: 'Medication Reminder',
        body: `Time to take ${medicationName}: ${message}`,
        time,
        medicationId,
      };
      
      setReminders(prev => {
        const updated = [...prev, newReminder];
        filterUpcomingReminders(updated);
        return updated;
      });
      
      return notificationId;
    } catch (error) {
      console.error('Schedule reminder error:', error);
      throw error;
    }
  }, [isPermissionGranted]);

  const cancelReminder = async (notificationId: string): Promise<void> => {
    try {
      await notificationService.cancelNotification(notificationId);
      
      setReminders(prev => {
        const updated = prev.filter(r => r.id !== notificationId);
        filterUpcomingReminders(updated);
        return updated;
      });
    } catch (error) {
      console.error('Cancel reminder error:', error);
      throw error;
    }
  };

  const cancelAllReminders = async (): Promise<void> => {
    try {
      await notificationService.cancelAllNotifications();
      setReminders([]);
      setUpcomingReminders([]);
    } catch (error) {
      console.error('Cancel all reminders error:', error);
      throw error;
    }
  };

  const requestPermission = async (): Promise<boolean> => {
    try {
      const granted = await notificationService.requestPermissions();
      setIsPermissionGranted(granted);
      
      if (granted) {
        await notificationService.createNotificationChannel();
        Alert.alert('Success', 'Notifications enabled successfully');
      }
      
      return granted;
    } catch (error) {
      console.error('Request permission error:', error);
      return false;
    }
  };

  const checkPermission = async (): Promise<boolean> => {
    const granted = await notificationService.requestPermissions();
    setIsPermissionGranted(granted);
    return granted;
  };

  return {
    reminders,
    upcomingReminders,
    isPermissionGranted,
    isLoading,
    scheduleMedicationReminder,
    cancelReminder,
    cancelAllReminders,
    requestPermission,
    checkPermission,
  };
};