import { Menu, Sun, Moon } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface HeaderProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (isOpen: boolean) => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;
}

export default function Header({
  isSidebarOpen,
  setIsSidebarOpen,
  theme,
  toggleTheme,
}: HeaderProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMINISTRATEUR';

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          className="btn-burger"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          title="Menu"
          aria-label="Basculer le menu"
        >
          <Menu size={20} />
        </button>
        <div className="header-greeting">
          <h1>Bienvenue, {user?.prenom}</h1>
          <p>
            {isAdmin
              ? 'Supervision globale de la plateforme AutoSuivi'
              : "Suivez l'entretien et les échéances d'assurance de vos véhicules"}
          </p>
        </div>
      </div>

      <div className="header-actions-right">
        <button
          className="theme-toggle-header"
          onClick={toggleTheme}
          title="Changer le thème"
          aria-label="Changer le thème"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="header-profile">
          <div className="avatar">
            {(user?.prenom?.[0] || 'U').toUpperCase()}
            {(user?.nom?.[0] || '').toUpperCase()}
          </div>
          <div className="user-info-text">
            <span className="user-name">
              {user?.prenom} {user?.nom}
            </span>
            <span className="user-role">
              {isAdmin ? 'Administrateur' : 'Propriétaire'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}

