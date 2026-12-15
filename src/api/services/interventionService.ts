import { apiClient } from '../client';
import type { Intervention, InterventionRequest, TypeIntervention } from '../../types';

export const interventionService = {
  historique: async (vehiculeId: number, type?: TypeIntervention): Promise<Intervention[]> => {
    const response = await apiClient.get<Intervention[]>(
      `/api/vehicules/${vehiculeId}/interventions`,
      { params: type ? { type } : undefined },
    );
    return response.data;
  },

  enregistrer: async (vehiculeId: number, payload: InterventionRequest): Promise<Intervention> => {
    const response = await apiClient.post<Intervention>(
      `/api/vehicules/${vehiculeId}/interventions`,
      payload,
    );
    return response.data;
  },
};

