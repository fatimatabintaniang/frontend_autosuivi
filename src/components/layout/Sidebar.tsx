import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Car,
  ShieldCheck,
  Wrench,
  Users,
  BellRing,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
  isSidebarOpen: boolean;
  handleLogout: () => void;
}

export default function Sidebar({ isSidebarOpen, handleLogout }: SidebarProps) {
  const { user } = useAuth();
  const location = useLocation();
  const isAdmin = user?.role === 'ADMINISTRATEUR';

  return (
    <aside className={`sidebar ${!isSidebarOpen ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <NavLink to="/" className="brand-badge">
          <div className="brand-icon-box">
            <Car size={22} />
          </div>
          <div className="brand-text">
            <span className="brand-name">AutoSuivi</span>
            <span className="brand-tagline">Suivi véhicules</span>
          </div>
        </NavLink>
      </div>

      <nav className="sidebar-nav">
        {isAdmin ? (
          <>
            <NavLink
              to="/"
              className={() =>
                location.pathname === '/' || location.pathname === '/admin/dashboard'
                  ? 'nav-item active'
                  : 'nav-item'
              }
              data-tooltip={!isSidebarOpen ? 'Tableau de bord' : undefined}
            >
              <LayoutDashboard size={17} />
              <span>Dashboard</span>
            </NavLink>
            <NavLink
              to="/admin/utilisateurs"
              className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}
              data-tooltip={!isSidebarOpen ? 'Utilisateurs' : undefined}
            >
              <Users size={17} />
              <span>Utilisateurs</span>
            </NavLink>
            <NavLink
              to="/admin/rappels"
              className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}
              data-tooltip={!isSidebarOpen ? 'Rappels' : undefined}
            >
              <BellRing size={17} />
              <span>Rappels</span>
            </NavLink>
          </>
        ) : (
          <>
            <NavLink
              to="/"
              className={() => (location.pathname === '/' ? 'nav-item active' : 'nav-item')}
              data-tooltip={!isSidebarOpen ? 'Tableau de bord' : undefined}
            >
              <LayoutDashboard size={17} />
              <span>Dashboard</span>
            </NavLink>
            <NavLink
              to="/vehicules"
              className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}
              data-tooltip={!isSidebarOpen ? 'Véhicules' : undefined}
            >
              <Car size={17} />
              <span>Véhicules</span>
            </NavLink>
            <NavLink
              to="/assurances"
              className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}
              data-tooltip={!isSidebarOpen ? 'Assurances' : undefined}
            >
              <ShieldCheck size={17} />
              <span>Assurances</span>
            </NavLink>
            <NavLink
              to="/interventions"
              className={({ isActive }) => (isActive ? 'nav-item active' : 'nav-item')}
              data-tooltip={!isSidebarOpen ? 'Entretien' : undefined}
            >
              <Wrench size={17} />
              <span>Entretien</span>
            </NavLink>
          </>
        )}
      </nav>

      <div className="sidebar-footer">
        <button
          className="btn-logout-full"
          onClick={handleLogout}
          title={isSidebarOpen ? 'Se déconnecter' : undefined}
          data-tooltip={!isSidebarOpen ? 'Se déconnecter' : undefined}
        >
          <LogOut size={16} />
          <span>Déconnexion</span>
        </button>
      </div>
    </aside>
  );
}

