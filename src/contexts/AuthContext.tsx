import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { ConnexionResponse, Utilisateur } from '../types';
import { authService } from '../api/services/authService';
import { TOKEN_STORAGE_KEY } from '../config/constants';

interface AuthContextType {
  user: Utilisateur | null;
  loading: boolean;
  login: (authData: ConnexionResponse) => void;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Utilisateur | null>(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setUser(null);
      return;
    }
    try {
      const userData = await authService.getMoi();
      setUser(userData);
    } catch {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      await refreshUser();
      setLoading(false);
    };
    initAuth();
  }, [refreshUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      setUser(null);
    };
    window.addEventListener('autosuivi:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('autosuivi:unauthorized', handleUnauthorized);
  }, []);

  const login = (authData: ConnexionResponse) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, authData.jeton);
    setUser(authData.utilisateur);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

