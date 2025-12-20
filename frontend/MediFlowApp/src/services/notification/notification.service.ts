// import * as Notifications from 'expo-notifications';
// import * as Device from 'expo-device';
// import Constants from 'expo-constants';
// import { Platform } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// import { apiService } from '../api';
// import { STORAGE_KEYS, NOTIFICATION_CONFIG } from '../../config/constants';

// interface NotificationData {
//   title: string;
//   body: string;
//   data?: any;
//   sound?: boolean;
//   vibrate?: boolean[];
// }

// class NotificationService {
//   private static instance: NotificationService;
//   private expoPushToken: string | null = null;
//   private notificationListener: Notifications.Subscription | null = null;
//   private responseListener: Notifications.Subscription | null = null;

//   private constructor() {}

//   static getInstance(): NotificationService {
//     if (!NotificationService.instance) {
//       NotificationService.instance = new NotificationService();
//     }
//     return NotificationService.instance;
//   }

//   async registerForPushNotifications(): Promise<string | null> {
//     if (!Device.isDevice) {
//       console.log('Must use physical device for Push Notifications');
//       return null;
//     }

//     const { status: existingStatus } = await Notifications.getPermissionsAsync();
//     let finalStatus = existingStatus;

//     if (existingStatus !== 'granted') {
//       const { status } = await Notifications.requestPermissionsAsync();
//       finalStatus = status;
//     }

//     if (finalStatus !== 'granted') {
//       console.log('Failed to get push token for push notification!');
//       return null;
//     }

//     try {
//       const token = (await Notifications.getExpoPushTokenAsync({
//         projectId: Constants.expoConfig?.extra?.eas?.projectId,
//       })).data;
      
//       this.expoPushToken = token;
//       await this.sendTokenToServer(token);
//       return token;
//     } catch (error) {
//       console.error('Error getting push token:', error);
//       return null;
//     }
//   }

//   async sendTokenToServer(token: string): Promise<void> {
//     try {
//       await apiService.post('/notifications/register', { token });
//       await AsyncStorage.setItem('@expo_push_token', token);
//     } catch (error) {
//       console.error('Failed to send token to server:', error);
//     }
//   }

//   async scheduleMedicationReminder(
//     medicationId: string,
//     medicationName: string,
//     time: string,
//     message: string
//   ): Promise<string> {
//     const [hours, minutes] = time.split(':').map(Number);
//     const trigger = new Date();
//     trigger.setHours(hours, minutes, 0, 0);

//     // If time has already passed today, schedule for tomorrow
//     if (trigger.getTime() <= Date.now()) {
//       trigger.setDate(trigger.getDate() + 1);
//     }

//     const notificationId = await Notifications.scheduleNotificationAsync({
//       content: {
//         title: 'Medication Reminder',
//         body: `Time to take ${medicationName}: ${message}`,
//         sound: true,
//         data: {
//           type: 'medication_reminder',
//           medicationId,
//           time,
//         },
//       },
//       trigger: {
//         hour: hours,
//         minute: minutes,
//         repeats: true,
//       },
//     });

//     return notificationId;
//   }

//   async scheduleRefillReminder(
//     medicationId: string,
//     medicationName: string,
//     daysBefore: number = 3
//   ): Promise<string> {
//     const trigger = new Date();
//     trigger.setDate(trigger.getDate() + daysBefore);
//     trigger.setHours(10, 0, 0, 0); // 10 AM

//     return await Notifications.scheduleNotificationAsync({
//       content: {
//         title: 'Refill Reminder',
//         body: `${medicationName} will run out soon. Consider refilling.`,
//         sound: true,
//         data: {
//           type: 'refill_reminder',
//           medicationId,
//         },
//       },
//       trigger,
//     });
//   }

//   async cancelNotification(notificationId: string): Promise<void> {
//     await Notifications.cancelScheduledNotificationAsync(notificationId);
//   }

//   async cancelAllNotifications(): Promise<void> {
//     await Notifications.cancelAllScheduledNotificationsAsync();
//   }

//   async getAllScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
//     return await Notifications.getAllScheduledNotificationsAsync();
//   }

//   setupNotificationHandlers(
//     onReceived?: (notification: Notifications.Notification) => void,
//     onResponse?: (response: Notifications.NotificationResponse) => void
//   ): void {
//     // Clean up existing listeners
//     this.cleanup();

//     // Handle notifications received while app is foregrounded
//     this.notificationListener = Notifications.addNotificationReceivedListener(
//       (notification) => {
//         console.log('Notification received:', notification);
//         onReceived?.(notification);
//       }
//     );

//     // Handle user tapping on notification
//     this.responseListener = Notifications.addNotificationResponseReceivedListener(
//       (response) => {
//         console.log('Notification response:', response);
//         onResponse?.(response);
//       }
//     );
//   }

//   setupForegroundHandler(handler: (notification: Notifications.Notification) => void): void {
//     Notifications.setNotificationHandler({
//       handleNotification: async () => ({
//         shouldShowAlert: true,
//         shouldPlaySound: true,
//         shouldSetBadge: true,
//       }),
//     });
    
//     this.notificationListener = Notifications.addNotificationReceivedListener(handler);
//   }

//   cleanup(): void {
//     if (this.notificationListener) {
//       this.notificationListener.remove();
//       this.notificationListener = null;
//     }
    
//     if (this.responseListener) {
//       this.responseListener.remove();
//       this.responseListener = null;
//     }
//   }

//   async areNotificationsEnabled(): Promise<boolean> {
//     const settings = await Notifications.getPermissionsAsync();
//     return settings.granted || settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
//   }

//   async requestNotificationPermission(): Promise<boolean> {
//     const { status } = await Notifications.requestPermissionsAsync();
//     return status === 'granted';
//   }

//   createChannel(): void {
//     if (Platform.OS === 'android') {
//       Notifications.setNotificationChannelAsync(NOTIFICATION_CONFIG.CHANNEL_ID, {
//         name: NOTIFICATION_CONFIG.CHANNEL_NAME,
//         importance: Notifications.AndroidImportance.HIGH,
//         vibrationPattern: [0, 250, 250, 250],
//         lightColor: '#FF231F7C',
//         sound: 'default',
//         showBadge: true,
//       });
//     }
//   }

//   async sendLocalNotification(data: NotificationData): Promise<string> {
//     return await Notifications.scheduleNotificationAsync({
//       content: {
//         title: data.title,
//         body: data.body,
//         sound: data.sound ?? true,
//         data: data.data,
//         vibrate: data.vibrate ?? [0, 250, 250, 250],
//       },
//       trigger: null, // Immediate
//     });
//   }
// }

// export const notificationService = NotificationService.getInstance();