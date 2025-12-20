export interface Medication {
  id: string;
  userId: string;
  name: string;
  genericName?: string;
  dosage: Dosage;
  frequency: string;
  timing: Timing[];
  duration?: Duration;
  instructions?: string;
  startDate: string;
  endDate?: string;
  stock?: Stock;
  reminders?: Reminder[];
  interactions?: Interaction[];
  prescriptionId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Dosage {
  value: number;
  unit: string;
  form?: string; // tablet, capsule, liquid, etc.
}

export interface Timing {
  time: string; // "08:00", "14:00", "20:00"
  label?: string; // "Morning", "Afternoon", "Night"
  taken: boolean;
  takenAt?: string;
}

export interface Duration {
  value: number;
  unit: 'days' | 'weeks' | 'months';
}

export interface Stock {
  current: number;
  total: number;
 lastRefill?: string; // Make optional with ?
  refillThreshold?: number;
}

export interface Reminder {
  id: string;
  time: string;
  enabled: boolean;
  type: 'notification' | 'alarm' | 'both';
  sound?: string;
  vibrate?: boolean;
}

export interface Interaction {
  type: 'food-drug' | 'drug-drug' | 'drug-alcohol';
  substance: string;
  severity: 'low' | 'medium' | 'high';
  description: string;
  recommendation: string;
  source: string;
}

export interface Prescription {
  id: string;
  userId: string;
  imageUrl: string;
  extractedText: string;
  medications: Medication[];
  doctorName?: string;
  date: string;
  status: 'active' | 'completed' | 'cancelled';
  confidence: number;
  language: string;
  createdAt: string;
}

export interface MedicationSchedule {
  medicationId: string;
  medicationName: string;
  dosage: string;
  time: string;
  taken: boolean;
}
