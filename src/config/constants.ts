import type { TypeContrat, TypeIntervention, TypeVehicule } from '../types';

export const TOKEN_STORAGE_KEY = 'autosuivi_jwt_token';
export const THEME_STORAGE_KEY = 'app-theme';
export const DEFAULT_ALERT_DAYS = 15;

export const TYPE_VEHICULE_LABELS: Record<TypeVehicule, string> = {
  VOITURE: 'Voiture',
  MOTO: 'Moto',
};

export const TYPE_CONTRAT_LABELS: Record<TypeContrat, string> = {
  MENSUEL: 'Mensuel',
  TRIMESTRIEL: 'Trimestriel',
  ANNUEL: 'Annuel',
};

export const TYPE_INTERVENTION_LABELS: Record<TypeIntervention, string> = {
  VIDANGE: 'Vidange',
  REVISION: 'Révision',
  REPARATION: 'Réparation',
  CONTROLE: 'Contrôle technique',
  AUTRE: 'Autre',
};

