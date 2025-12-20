const admin = require('firebase-admin');
const logger = require('../utils/logger');
const config = require('./index');

let auth = null;
let firestore = null;
let messaging = null;

const initializeFirebase = () => {
  try {
    if (admin.apps.length === 0) {
      const serviceAccount = {
        type: 'service_account',
        project_id: config.firebase.projectId,
        private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
        private_key: config.firebase.privateKey,
        client_email: config.firebase.clientEmail,
        client_id: process.env.FIREBASE_CLIENT_ID,
        auth_uri: 'https://accounts.google.com/o/oauth2/auth',
        token_uri: 'https://oauth2.googleapis.com/token',
        auth_provider_x509_cert_url: 'https://www.googleapis.com/oauth2/v1/certs',
        client_x509_cert_url: process.env.FIREBASE_CLIENT_CERT_URL
      };

      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        databaseURL: process.env.FIREBASE_DATABASE_URL,
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET
      });

      logger.info('✅ Firebase Admin initialized');
    }

    auth = admin.auth();
    firestore = admin.firestore();
    messaging = admin.messaging();

    return { admin, auth, firestore, messaging };
  } catch (error) {
    logger.error(`❌ Firebase initialization failed: ${error.message}`);
    throw error;
  }
};

const getAuth = () => {
  if (!auth) initializeFirebase();
  return auth;
};

const getFirestore = () => {
  if (!firestore) initializeFirebase();
  return firestore;
};

const getMessaging = () => {
  if (!messaging) initializeFirebase();
  return messaging;
};

// Firebase Authentication helpers
const verifyIdToken = async (idToken) => {
  try {
    const auth = getAuth();
    const decodedToken = await auth.verifyIdToken(idToken);
    return {
      success: true,
      uid: decodedToken.uid,
      email: decodedToken.email,
      phone: decodedToken.phone_number,
      emailVerified: decodedToken.email_verified || false
    };
  } catch (error) {
    logger.error(`Firebase token verification failed: ${error.message}`);
    return {
      success: false,
      error: error.message,
      code: error.code
    };
  }
};

const createUser = async (userData) => {
  try {
    const auth = getAuth();
    const user = await auth.createUser({
      email: userData.email,
      emailVerified: false,
      phoneNumber: userData.phone,
      password: userData.password,
      displayName: userData.name,
      disabled: false
    });

    // Set custom claims if needed
    if (userData.role) {
      await auth.setCustomUserClaims(user.uid, { role: userData.role });
    }

    return {
      success: true,
      uid: user.uid,
      email: user.email,
      phone: user.phoneNumber
    };
  } catch (error) {
    logger.error(`Firebase user creation failed: ${error.message}`);
    return {
      success: false,
      error: error.message,
      code: error.code
    };
  }
};

const deleteUser = async (uid) => {
  try {
    const auth = getAuth();
    await auth.deleteUser(uid);
    return { success: true };
  } catch (error) {
    logger.error(`Firebase user deletion failed: ${error.message}`);
    return {
      success: false,
      error: error.message
    };
  }
};

const updateUser = async (uid, updates) => {
  try {
    const auth = getAuth();
    await auth.updateUser(uid, updates);
    return { success: true };
  } catch (error) {
    logger.error(`Firebase user update failed: ${error.message}`);
    return {
      success: false,
      error: error.message
    };
  }
};

// Firestore helpers
const getUserDocument = async (uid) => {
  try {
    const db = getFirestore();
    const doc = await db.collection('users').doc(uid).get();
    
    if (!doc.exists) {
      return { success: false, error: 'User document not found' };
    }
    
    return {
      success: true,
      data: doc.data(),
      id: doc.id
    };
  } catch (error) {
    logger.error(`Firestore get document failed: ${error.message}`);
    return {
      success: false,
      error: error.message
    };
  }
};

const updateUserDocument = async (uid, data, merge = true) => {
  try {
    const db = getFirestore();
    await db.collection('users').doc(uid).set(data, { merge });
    return { success: true };
  } catch (error) {
    logger.error(`Firestore update document failed: ${error.message}`);
    return {
      success: false,
      error: error.message
    };
  }
};

// FCM Messaging helpers
const sendPushNotification = async (token, notification, data = {}) => {
  try {
    const messaging = getMessaging();
    
    const message = {
      token,
      notification: {
        title: notification.title,
        body: notification.body,
        imageUrl: notification.imageUrl
      },
      data,
      android: {
        priority: 'high',
        notification: {
          sound: 'default',
          channelId: 'medication_reminders',
          icon: 'ic_notification',
          color: '#4CAF50'
        }
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            badge: 1
          }
        }
      },
      webpush: {
        headers: {
          Urgency: 'high'
        }
      }
    };

    const response = await messaging.send(message);
    
    return {
      success: true,
      messageId: response
    };
  } catch (error) {
    logger.error(`FCM send failed: ${error.message}`);
    
    // Handle specific error cases
    if (error.code === 'messaging/registration-token-not-registered') {
      return {
        success: false,
        error: 'Token not registered',
        shouldRemoveToken: true
      };
    }
    
    return {
      success: false,
      error: error.message
    };
  }
};

const sendMulticastNotification = async (tokens, notification, data = {}) => {
  try {
    const messaging = getMessaging();
    
    const message = {
      tokens,
      notification: {
        title: notification.title,
        body: notification.body
      },
      data,
      android: { priority: 'high' },
      apns: { payload: { aps: { sound: 'default' } } }
    };

    const response = await messaging.sendMulticast(message);
    
    // Check for failed tokens
    const failedTokens = [];
    response.responses.forEach((resp, idx) => {
      if (!resp.success) {
        failedTokens.push({
          token: tokens[idx],
          error: resp.error?.message
        });
      }
    });

    return {
      success: true,
      successCount: response.successCount,
      failureCount: response.failureCount,
      failedTokens,
      responses: response.responses
    };
  } catch (error) {
    logger.error(`FCM multicast failed: ${error.message}`);
    return {
      success: false,
      error: error.message
    };
  }
};

// Subscription to topic
const subscribeToTopic = async (tokens, topic) => {
  try {
    const messaging = getMessaging();
    const response = await messaging.subscribeToTopic(tokens, topic);
    
    return {
      success: true,
      successCount: response.successCount,
      failureCount: response.failureCount,
      errors: response.errors
    };
  } catch (error) {
    logger.error(`Topic subscription failed: ${error.message}`);
    return {
      success: false,
      error: error.message
    };
  }
};

const unsubscribeFromTopic = async (tokens, topic) => {
  try {
    const messaging = getMessaging();
    const response = await messaging.unsubscribeFromTopic(tokens, topic);
    
    return {
      success: true,
      successCount: response.successCount,
      failureCount: response.failureCount,
      errors: response.errors
    };
  } catch (error) {
    logger.error(`Topic unsubscription failed: ${error.message}`);
    return {
      success: false,
      error: error.message
    };
  }
};

// Send to topic
const sendToTopic = async (topic, notification, data = {}) => {
  try {
    const messaging = getMessaging();
    
    const message = {
      topic,
      notification: {
        title: notification.title,
        body: notification.body
      },
      data,
      android: { priority: 'high' },
      apns: { payload: { aps: { sound: 'default' } } }
    };

    const response = await messaging.send(message);
    
    return {
      success: true,
      messageId: response
    };
  } catch (error) {
    logger.error(`Topic message send failed: ${error.message}`);
    return {
      success: false,
      error: error.message
    };
  }
};

module.exports = {
  initializeFirebase,
  getAuth,
  getFirestore,
  getMessaging,
  verifyIdToken,
  createUser,
  deleteUser,
  updateUser,
  getUserDocument,
  updateUserDocument,
  sendPushNotification,
  sendMulticastNotification,
  subscribeToTopic,
  unsubscribeFromTopic,
  sendToTopic
};