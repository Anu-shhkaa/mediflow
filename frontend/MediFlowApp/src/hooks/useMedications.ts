import { useState, useCallback } from 'react';
import { apiService } from '../services/api';

export interface Medication {
  id: string;
  name: string;
  dosage: {
    value: number;
    unit: string;
  };
  frequency: string;
  timing: Array<{
    time: string;
    taken: boolean;
  }>;
  instructions?: string;
  startDate: string;
  endDate?: string;
  stock?: {
    current: number;
    total: number;
  };
}

export const useMedications = () => {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMedications = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await apiService.getMedications();
      setMedications(response.data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch medications');
      // Mock data for demo
      const mockMedications: Medication[] = [
        {
          id: '1',
          name: 'Paracetamol',
          dosage: { value: 500, unit: 'mg' },
          frequency: 'Twice Daily',
          timing: [
            { time: '08:00', taken: false },
            { time: '20:00', taken: true },
          ],
          instructions: 'Take after food',
          startDate: '2024-01-15',
          endDate: '2024-01-22',
          stock: { current: 10, total: 20 },
        },
        {
          id: '2',
          name: 'Amoxicillin',
          dosage: { value: 250, unit: 'mg' },
          frequency: 'Three Times Daily',
          timing: [
            { time: '08:00', taken: true },
            { time: '14:00', taken: false },
            { time: '20:00', taken: false },
          ],
          instructions: 'Avoid dairy products',
          startDate: '2024-01-14',
          endDate: '2024-01-21',
          stock: { current: 15, total: 21 },
        },
      ];
      setMedications(mockMedications);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addMedication = useCallback(async (data: Omit<Medication, 'id'>) => {
    setIsLoading(true);
    try {
      const response = await apiService.addMedication(data);
      const newMedication = response.data;
      setMedications(prev => [...prev, newMedication]);
      return newMedication;
    } catch (err: any) {
      setError(err.message || 'Failed to add medication');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const updateMedication = useCallback(async (id: string, data: Partial<Medication>) => {
    setIsLoading(true);
    try {
      const response = await apiService.updateMedication(id, data);
      const updatedMedication = response.data;
      setMedications(prev => 
        prev.map(med => med.id === id ? updatedMedication : med)
      );
      return updatedMedication;
    } catch (err: any) {
      setError(err.message || 'Failed to update medication');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const deleteMedication = useCallback(async (id: string) => {
    setIsLoading(true);
    try {
      await apiService.deleteMedication(id);
      setMedications(prev => prev.filter(med => med.id !== id));
    } catch (err: any) {
      setError(err.message || 'Failed to delete medication');
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const getMedicationById = useCallback((id: string) => {
    return medications.find(med => med.id === id);
  }, [medications]);

  return {
    medications,
    isLoading,
    error,
    fetchMedications,
    addMedication,
    updateMedication,
    deleteMedication,
    getMedicationById,
  };
};