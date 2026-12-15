import { apiClient } from '../client';
import type { Vehicule, VehiculeRequest } from '../../types';

export const vehiculeService = {
  lister: async (): Promise<Vehicule[]> => {
    const response = await apiClient.get<Vehicule[]>('/api/vehicules');
    return response.data;
  },

  consulter: async (id: number): Promise<Vehicule> => {
    const response = await apiClient.get<Vehicule>(`/api/vehicules/${id}`);
    return response.data;
  },

  creer: async (payload: VehiculeRequest): Promise<Vehicule> => {
    const response = await apiClient.post<Vehicule>('/api/vehicules', payload);
    return response.data;
  },

  modifier: async (id: number, payload: VehiculeRequest): Promise<Vehicule> => {
    const response = await apiClient.put<Vehicule>(`/api/vehicules/${id}`, payload);
    return response.data;
  },

  supprimer: async (id: number, confirmer = true): Promise<void> => {
    await apiClient.delete(`/api/vehicules/${id}`, {
      params: { confirmer },
    });
  },
};

