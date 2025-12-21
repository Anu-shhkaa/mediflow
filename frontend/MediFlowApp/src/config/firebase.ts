// Firebase configuration for MediFlow
// Note: For hackathon, we can use mock data instead of real Firebase

export const firebaseConfig = {
  // These are sample configs - replace with your actual Firebase config
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "AIzaSyC8Q7WamVzMeHi1vYY8Plim-y6N6B90klI",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "mediflow-7ae56.firebaseapp.com",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "mediflow-7ae56",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "mediflow-7ae56.firebasestorage.app",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "736805649390",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "1:736805649390:android:912d3bd1f4167285912cff",
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-TMZ0YHKFXW"
};
import { initializeApp } from 'firebase/app';
// @ts-ignore: getReactNativePersistence exists in the RN bundle
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
const app = initializeApp(firebaseConfig);

// export const auth = getAuth(app);
export const firestore = getFirestore(app);
export const storage = getStorage(app);
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage), // ✅ correct
});

// Example: register user
import { createUserWithEmailAndPassword } from 'firebase/auth';

const registerUser = async (email: string, password: string) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  return userCredential.user;
};

// Mock Firebase functions for hackathon demo
// export const mockFirebase = {
//   // Mock authentication
//   auth: {
//     signInWithEmailAndPassword: async (email: string, password: string) => {
//       await new Promise(resolve => setTimeout(resolve, 1000));
//       return {
//         user: {
//           uid: 'user_123',
//           email,
//           displayName: 'Demo User',
//         },
//       };
//     },
    
//     createUserWithEmailAndPassword: async (email: string, password: string) => {
//       await new Promise(resolve => setTimeout(resolve, 1000));
//       return {
//         user: {
//           uid: 'user_' + Date.now(),
//           email,
//           displayName: 'New User',
//         },
//       };
//     },
    
//     signOut: async () => {
//       await new Promise(resolve => setTimeout(resolve, 500));
//       return true;
//     },
    
//     currentUser: {
//       uid: 'user_123',
//       email: 'demo@mediflow.com',
//       displayName: 'Demo User',
//     },
//   },
  
//   // Mock Firestore
//   firestore: {
//     collection: (path: string) => ({
//       doc: (id: string) => ({
//         get: async () => ({
//           exists: true,
//           data: () => ({ id, name: 'Medication Data' }),
//         }),
//         set: async (data: any) => ({ id, ...data }),
//         update: async (data: any) => ({ id, ...data }),
//       }),
//       add: async (data: any) => ({ id: 'doc_' + Date.now(), ...data }),
//       where: () => ({
//         get: async () => ({
//           docs: [],
//         }),
//       }),
//     }),
//   },
  
//   // Mock storage
//   storage: {
//     ref: (path: string) => ({
//       put: async (file: any) => ({
//         ref: { fullPath: path },
//         metadata: { size: file.size || 0 },
//       }),
//       getDownloadURL: async () => `https://example.com/${path}`,
//     }),
//   },
// };

// // Use mock for hackathon, real Firebase for production
// export const useFirebase = () => {
//   const isDemo = process.env.EXPO_PUBLIC_USE_MOCK === 'true' || true;
//   return isDemo ? mockFirebase : null; // In real app, import and initialize real Firebase
// };