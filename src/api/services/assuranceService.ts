import { apiClient } from '../client';
import type { Assurance, AssuranceRequest, RenouvellementRequest } from '../../types';

export const assuranceService = {
  listerParVehicule: async (vehiculeId: number): Promise<Assurance[]> => {
    const response = await apiClient.get<Assurance[]>(`/api/vehicules/${vehiculeId}/assurances`);
    return response.data;
  },

  creer: async (vehiculeId: number, payload: AssuranceRequest): Promise<Assurance> => {
    const response = await apiClient.post<Assurance>(`/api/vehicules/${vehiculeId}/assurances`, payload);
    return response.data;
  },

  renouveler: async (assuranceId: number, payload: RenouvellementRequest): Promise<Assurance> => {
    const response = await apiClient.post<Assurance>(`/api/assurances/${assuranceId}/renouvellement`, payload);
    return response.data;
  },
};

