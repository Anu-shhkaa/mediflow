import { createNavigationContainerRef } from '@react-navigation/native';
import { ROUTES } from './constants';

// Define proper navigation types
export type RootStackParamList = {
  [ROUTES.LOGIN]: undefined;
  [ROUTES.REGISTER]: undefined;
  [ROUTES.HOME]: undefined;
  [ROUTES.MEDICATIONS]: undefined;
  [ROUTES.MEDICATION_DETAILS]: { medicationId: string };
  [ROUTES.SCAN_PRESCRIPTION]: undefined;
  [ROUTES.VOICE_ASSISTANT]: undefined;
  [ROUTES.SETTINGS]: undefined;
  [ROUTES.FORGOT_PASSWORD]: undefined;
  [ROUTES.RESET_PASSWORD]: { token: string };
  [ROUTES.ADD_MEDICATION]: undefined;
  [ROUTES.EDIT_MEDICATION]: { medicationId: string };
  [ROUTES.AI_ASSISTANT]: undefined;
  [ROUTES.REMINDERS]: undefined;
  [ROUTES.PROFILE]: undefined;
  [ROUTES.EMERGENCY_CARD]: undefined;
  [ROUTES.ADHERENCE_REPORT]: undefined;
  [ROUTES.INTERACTION_CHECK]: undefined;
};

// Create navigation ref with proper typing
export const navigationRef = createNavigationContainerRef<RootStackParamList>();

// Type-safe navigation helper
export const navigate = <T extends keyof RootStackParamList>(
  name: T,
  params?: RootStackParamList[T]
) => {
  if (navigationRef.isReady()) {
    // Use type assertion for now to bypass strict type checking
    navigationRef.navigate(name as any, params as any);
  }
};

export const goBack = () => {
  if (navigationRef.isReady() && navigationRef.canGoBack()) {
    navigationRef.goBack();
  }
};

export const resetNavigation = <T extends keyof RootStackParamList>(
  routeName: T,
  params?: RootStackParamList[T]
) => {
  if (navigationRef.isReady()) {
    navigationRef.reset({
      index: 0,
      routes: [{ name: routeName, params } as any],
    });
  }
};

// Navigation helpers for specific screens
export const NavigationHelper = {
  toHome: () => navigate(ROUTES.HOME),
  toLogin: () => resetNavigation(ROUTES.LOGIN),
  toRegister: () => navigate(ROUTES.REGISTER),
  toScanPrescription: () => navigate(ROUTES.SCAN_PRESCRIPTION),
  toMedications: () => navigate(ROUTES.MEDICATIONS),
  toMedicationDetails: (medicationId: string) => 
    navigate(ROUTES.MEDICATION_DETAILS, { medicationId }),
  toAddMedication: () => navigate(ROUTES.ADD_MEDICATION),
  toEditMedication: (medicationId: string) => 
    navigate(ROUTES.EDIT_MEDICATION, { medicationId }),
  toVoiceAssistant: () => navigate(ROUTES.VOICE_ASSISTANT),
  toAIAssistant: () => navigate(ROUTES.AI_ASSISTANT),
  toReminders: () => navigate(ROUTES.REMINDERS),
  toProfile: () => navigate(ROUTES.PROFILE),
  toSettings: () => navigate(ROUTES.SETTINGS),
  toEmergencyCard: () => navigate(ROUTES.EMERGENCY_CARD),
  toAdherenceReport: () => navigate(ROUTES.ADHERENCE_REPORT),
  toInteractionCheck: () => navigate(ROUTES.INTERACTION_CHECK),
  toForgotPassword: () => navigate(ROUTES.FORGOT_PASSWORD),
  toResetPassword: (token: string) => navigate(ROUTES.RESET_PASSWORD, { token }),
};