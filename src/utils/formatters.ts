import axios from 'axios';

export const formatDate = (isoDate?: string | null): string => {
  if (!isoDate) return '—';
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatCurrency = (amount?: number | null): string => {
  if (amount === null || amount === undefined) return '—';
  return `${amount.toLocaleString('fr-FR')} FCFA`;
};

export const formatKilometrage = (km?: number | null): string => {
  if (km === null || km === undefined) return '—';
  return `${km.toLocaleString('fr-FR')} km`;
};

export const formatJoursRestants = (jours: number): string => {
  if (jours < 0) {
    const abs = Math.abs(jours);
    return `Expirée depuis ${abs} j`;
  }
  if (jours === 0) return "Expire aujourd'hui";
  return `${jours} j restant${jours > 1 ? 's' : ''}`;
};

export const extractApiError = (error: unknown, fallback = 'Une erreur est survenue.'): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (data && typeof data === 'object') {
      if ('message' in data && typeof data.message === 'string') {
        return data.message;
      }
      const fieldMessages = Object.values(data).filter((v): v is string => typeof v === 'string');
      if (fieldMessages.length > 0) {
        return fieldMessages.join(' • ');
      }
    }
    if (error.response?.status === 401) {
      return 'Session expirée ou authentification requise.';
    }
    if (error.response?.status === 403) {
      return 'Accès non autorisé ou compte désactivé.';
    }
  }
  return fallback;
};

