import { apiClient } from '../client';
import type {
  ConnexionRequest,
  ConnexionResponse,
  InscriptionRequest,
  Utilisateur,
} from '../../types';

export const authService = {
  connexion: async (payload: ConnexionRequest): Promise<ConnexionResponse> => {
    const response = await apiClient.post<ConnexionResponse>('/api/auth/connexion', payload);
    return response.data;
  },

  inscription: async (payload: InscriptionRequest): Promise<Utilisateur> => {
    const response = await apiClient.post<Utilisateur>('/api/auth/inscription', payload);
    return response.data;
  },

  getMoi: async (): Promise<Utilisateur> => {
    const response = await apiClient.get<Utilisateur>('/api/utilisateurs/moi');
    return response.data;
  },
};

