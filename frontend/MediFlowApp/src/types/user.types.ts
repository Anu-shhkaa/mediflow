export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  age?: number;
  language: string;
  emergencyContact?: EmergencyContact;
  createdAt: string;
  updatedAt: string;
}

export interface EmergencyContact {
  name: string;
  phone: string;
  relationship: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone: string;
  age?: number;
  language?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  expiresIn: number;
}