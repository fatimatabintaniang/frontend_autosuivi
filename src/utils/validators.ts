export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
};

export const isValidPassword = (password: string): boolean => {
  return password.length >= 8;
};

export const isValidAnnee = (annee: number): boolean => {
  return Number.isInteger(annee) && annee >= 1950 && annee <= 2100;
};

export const isTodayOrPast = (isoDate: string): boolean => {
  if (!isoDate) return false;
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const todayStr = `${yyyy}-${mm}-${dd}`;
  return isoDate <= todayStr;
};

