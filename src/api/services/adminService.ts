import { apiClient } from '../client';
import { DEFAULT_ALERT_DAYS } from '../../config/constants';
import type { CompteAdmin, RapportRappels, TableauDeBordAdmin } from '../../types';

export const adminService = {
  getTableauDeBord: async (jours = DEFAULT_ALERT_DAYS): Promise<TableauDeBordAdmin> => {
    const response = await apiClient.get<TableauDeBordAdmin>('/api/admin/tableau-de-bord', {
      params: { jours },
    });
    return response.data;
  },

  listerUtilisateurs: async (): Promise<CompteAdmin[]> => {
    const response = await apiClient.get<CompteAdmin[]>('/api/admin/utilisateurs');
    return response.data;
  },

  desactiverUtilisateur: async (id: number): Promise<CompteAdmin> => {
    const response = await apiClient.post<CompteAdmin>(`/api/admin/utilisateurs/${id}/desactivation`);
    return response.data;
  },

  executerRappels: async (date?: string): Promise<RapportRappels> => {
    const response = await apiClient.post<RapportRappels>('/api/admin/rappels/executer', null, {
      params: date ? { date } : undefined,
    });
    return response.data;
  },
};

