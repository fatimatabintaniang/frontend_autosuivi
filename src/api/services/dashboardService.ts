import { apiClient } from '../client';
import { DEFAULT_ALERT_DAYS } from '../../config/constants';
import type { TableauDeBordProprietaire } from '../../types';

export const dashboardService = {
  consulter: async (jours = DEFAULT_ALERT_DAYS): Promise<TableauDeBordProprietaire> => {
    const response = await apiClient.get<TableauDeBordProprietaire>('/api/tableau-de-bord', {
      params: { jours },
    });
    return response.data;
  },
};

