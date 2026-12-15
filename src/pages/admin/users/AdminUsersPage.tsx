import { useEffect, useState, useMemo } from 'react';
import { ShieldAlert, Shield, Eye, XCircle, AlertTriangle, Search } from 'lucide-react';
import CustomSelect from '../../../components/ui/CustomSelect';
import Modal from '../../../components/ui/Modal';
import { adminService } from '../../../api/services/adminService';
import { useAuth } from '../../../contexts/AuthContext';
import type { CompteAdmin, Role } from '../../../types';
import { extractApiError } from '../../../utils/formatters';
import './AdminUsersPage.css';

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<CompteAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<'' | Role>('');
  const [filterStatus, setFilterStatus] = useState<'' | 'active' | 'inactive'>('');

  const [viewingUser, setViewingUser] = useState<CompteAdmin | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<CompteAdmin | null>(null);
  const [deactivating, setDeactivating] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await adminService.listerUtilisateurs();
      setUsers(list);
    } catch (err) {
      setError(extractApiError(err, 'Erreur lors du chargement des utilisateurs.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      const matchesRole = !filterRole || u.role === filterRole;
      const matchesStatus =
        !filterStatus ||
        (filterStatus === 'active' && u.actif) ||
        (filterStatus === 'inactive' && !u.actif);
      const matchesSearch =
        !q ||
        u.nom.toLowerCase().includes(q) ||
        u.prenom.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      return matchesRole && matchesStatus && matchesSearch;
    });
  }, [users, filterRole, filterStatus, search]);

  const handleConfirmDeactivate = async () => {
    if (!confirmTarget) return;
    setDeactivating(true);
    setError('');
    try {
      const updated = await adminService.desactiverUtilisateur(confirmTarget.id);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setConfirmTarget(null);
    } catch (err) {
      setError(extractApiError(err, 'Impossible de désactiver ce compte.'));
    } finally {
      setDeactivating(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Gestion des Utilisateurs</h1>
          <p className="page-subtitle">
            Consultation des comptes enregistrés et désactivation des accès
          </p>
        </div>

        <div className="header-actions">
          <div className="admin-search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Nom, prénom ou e-mail..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <CustomSelect
            value={filterRole}
            onChange={(val) => setFilterRole(val as '' | Role)}
            options={[
              { value: '', label: 'Tous les rôles' },
              { value: 'PROPRIETAIRE', label: 'Propriétaires' },
              { value: 'ADMINISTRATEUR', label: 'Administrateurs' },
            ]}
          />

          <CustomSelect
            value={filterStatus}
            onChange={(val) => setFilterStatus(val as '' | 'active' | 'inactive')}
            options={[
              { value: '', label: 'Tous les statuts' },
              { value: 'active', label: 'Actifs' },
              { value: 'inactive', label: 'Désactivés' },
            ]}
          />
        </div>
      </div>

      {error && <div className="alert-banner error">{error}</div>}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Utilisateur</th>
              <th>Rôle</th>
              <th>Statut</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="loading-state">
                  Chargement des comptes...
                </td>
              </tr>
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={4} className="empty-state">
                  Aucun utilisateur ne correspond à ces critères.
                </td>
              </tr>
            ) : (
              filteredUsers.map((u) => {
                const isSelf = currentUser?.id === u.id;
                return (
                  <tr key={u.id}>
                    <td>
                      <div className="user-info">
                        <div className="user-avatar">
                          {u.prenom.charAt(0).toUpperCase()}
                          {u.nom.charAt(0).toUpperCase()}
                        </div>
                        <div className="user-details">
                          <span className="user-name">
                            {u.prenom} {u.nom} {isSelf ? '(Vous)' : ''}
                          </span>
                          <span className="user-email">{u.email}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          u.role === 'ADMINISTRATEUR' ? 'badge-info' : 'badge-neutral'
                        }`}
                      >
                        {u.role === 'ADMINISTRATEUR' ? (
                          <ShieldAlert size={12} />
                        ) : (
                          <Shield size={12} />
                        )}
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${u.actif ? 'badge-success' : 'badge-danger'}`}>
                        {u.actif ? 'Actif' : 'Désactivé'}
                      </span>
                    </td>
                    <td>
                      <div className="actions-cell">
                        <button
                          className="btn-icon"
                          onClick={() => setViewingUser(u)}
                          title="Voir le profil"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          className="btn-icon danger"
                          disabled={!u.actif || isSelf}
                          onClick={() => setConfirmTarget(u)}
                          title={
                            isSelf
                              ? 'Impossible de désactiver votre propre compte'
                              : u.actif
                                ? 'Désactiver le compte'
                                : 'Compte déjà désactivé'
                          }
                        >
                          <XCircle size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={!!viewingUser}
        onClose={() => setViewingUser(null)}
        title="Détails du compte"
      >
        {viewingUser && (
          <div className="profile-modal-body">
            <div className="profile-header-box">
              <div className="user-avatar large">
                {viewingUser.prenom.charAt(0).toUpperCase()}
                {viewingUser.nom.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3>
                  {viewingUser.prenom} {viewingUser.nom}
                </h3>
                <span>ID #{viewingUser.id}</span>
              </div>
            </div>

            <div className="detail-row">
              <span>E-mail</span>
              <strong>{viewingUser.email}</strong>
            </div>
            <div className="detail-row">
              <span>Rôle</span>
              <span
                className={`badge ${
                  viewingUser.role === 'ADMINISTRATEUR' ? 'badge-info' : 'badge-neutral'
                }`}
              >
                {viewingUser.role}
              </span>
            </div>
            <div className="detail-row">
              <span>Statut</span>
              <span className={`badge ${viewingUser.actif ? 'badge-success' : 'badge-danger'}`}>
                {viewingUser.actif ? 'Actif' : 'Désactivé'}
              </span>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn-primary-gradient"
                onClick={() => setViewingUser(null)}
              >
                Fermer
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={!!confirmTarget}
        onClose={() => setConfirmTarget(null)}
        className="confirmation-modal"
        hideCloseButton
      >
        <div className="confirmation-icon danger">
          <AlertTriangle size={30} />
        </div>
        <h2 className="confirmation-title">Désactiver le compte</h2>
        <p className="confirmation-text">
          <strong>
            {confirmTarget?.prenom} {confirmTarget?.nom}
          </strong>{' '}
          ne pourra plus se connecter et ses rappels ne seront plus envoyés.
        </p>
        <div className="confirmation-actions">
          <button
            className="btn-cancel"
            onClick={() => setConfirmTarget(null)}
            disabled={deactivating}
          >
            Annuler
          </button>
          <button
            className="btn-confirm danger"
            onClick={handleConfirmDeactivate}
            disabled={deactivating}
          >
            {deactivating ? 'Traitement...' : 'Oui, désactiver'}
          </button>
        </div>
      </Modal>
    </div>
  );
}

