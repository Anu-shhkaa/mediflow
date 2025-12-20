// Firebase configuration for MediFlow
// Note: For hackathon, we can use mock data instead of real Firebase

export const firebaseConfig = {
  // These are sample configs - replace with your actual Firebase config
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "AIzaSySampleKey1234567890",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "mediflow-2025.firebaseapp.com",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "mediflow-2025",
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "mediflow-2025.appspot.com",
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "1234567890",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "1:1234567890:web:abcdef123456",
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-ABCDEF1234"
};

// Mock Firebase functions for hackathon demo
export const mockFirebase = {
  // Mock authentication
  auth: {
    signInWithEmailAndPassword: async (email: string, password: string) => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return {
        user: {
          uid: 'user_123',
          email,
          displayName: 'Demo User',
        },
      };
    },
    
    createUserWithEmailAndPassword: async (email: string, password: string) => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return {
        user: {
          uid: 'user_' + Date.now(),
          email,
          displayName: 'New User',
        },
      };
    },
    
    signOut: async () => {
      await new Promise(resolve => setTimeout(resolve, 500));
      return true;
    },
    
    currentUser: {
      uid: 'user_123',
      email: 'demo@mediflow.com',
      displayName: 'Demo User',
    },
  },
  
  // Mock Firestore
  firestore: {
    collection: (path: string) => ({
      doc: (id: string) => ({
        get: async () => ({
          exists: true,
          data: () => ({ id, name: 'Medication Data' }),
        }),
        set: async (data: any) => ({ id, ...data }),
        update: async (data: any) => ({ id, ...data }),
      }),
      add: async (data: any) => ({ id: 'doc_' + Date.now(), ...data }),
      where: () => ({
        get: async () => ({
          docs: [],
        }),
      }),
    }),
  },
  
  // Mock storage
  storage: {
    ref: (path: string) => ({
      put: async (file: any) => ({
        ref: { fullPath: path },
        metadata: { size: file.size || 0 },
      }),
      getDownloadURL: async () => `https://example.com/${path}`,
    }),
  },
};

// Use mock for hackathon, real Firebase for production
export const useFirebase = () => {
  const isDemo = process.env.EXPO_PUBLIC_USE_MOCK === 'true' || true;
  return isDemo ? mockFirebase : null; // In real app, import and initialize real Firebase
};