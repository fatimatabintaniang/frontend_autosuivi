import { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Car,
  Bike,
  Eye,
  Edit2,
  Trash2,
  Search,
  AlertTriangle,
} from 'lucide-react';
import Modal from '../../../components/ui/Modal';
import CustomSelect from '../../../components/ui/CustomSelect';
import { vehiculeService } from '../../../api/services/vehiculeService';
import type { TypeVehicule, Vehicule, VehiculeRequest } from '../../../types';
import { TYPE_VEHICULE_LABELS } from '../../../config/constants';
import { extractApiError } from '../../../utils/formatters';
import { isValidAnnee } from '../../../utils/validators';
import './VehiculesPage.css';

export default function VehiculesPage() {
  const [vehicules, setVehicules] = useState<Vehicule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'' | TypeVehicule>('');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingVehicule, setEditingVehicule] = useState<Vehicule | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Vehicule | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadVehicules = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await vehiculeService.lister();
      setVehicules(list);
    } catch (err) {
      setError(extractApiError(err, 'Erreur lors du chargement des véhicules.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVehicules();
  }, []);

  const filteredVehicules = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vehicules.filter((v) => {
      const matchesType = !filterType || v.type === filterType;
      const matchesSearch =
        !q ||
        v.marque.toLowerCase().includes(q) ||
        v.modele.toLowerCase().includes(q) ||
        v.immatriculation.toLowerCase().includes(q);
      return matchesType && matchesSearch;
    });
  }, [vehicules, filterType, search]);

  const handleSave = async (payload: VehiculeRequest) => {
    if (editingVehicule) {
      await vehiculeService.modifier(editingVehicule.id, payload);
    } else {
      await vehiculeService.creer(payload);
    }
    setIsFormOpen(false);
    setEditingVehicule(null);
    await loadVehicules();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      await vehiculeService.supprimer(deleteTarget.id, true);
      setVehicules((prev) => prev.filter((v) => v.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setError(extractApiError(err, 'Impossible de supprimer le véhicule.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Mes Véhicules</h1>
          <p className="page-subtitle">
            Gérez votre flotte personnelle et accédez au carnet d&apos;entretien de chaque véhicule
          </p>
        </div>

        <div className="header-actions">
          <div className="search-input-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Rechercher marque, modèle, plaque..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <CustomSelect
            value={filterType}
            onChange={(val) => setFilterType(val as '' | TypeVehicule)}
            options={[
              { value: '', label: 'Tous les types' },
              { value: 'VOITURE', label: 'Voitures' },
              { value: 'MOTO', label: 'Motos' },
            ]}
          />

          <button
            className="btn-primary"
            onClick={() => {
              setEditingVehicule(null);
              setIsFormOpen(true);
            }}
          >
            <Plus size={16} />
            Ajouter un véhicule
          </button>
        </div>
      </div>

      {error && <div className="alert-banner error">{error}</div>}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Véhicule</th>
              <th>Type</th>
              <th>Immatriculation</th>
              <th>Année</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="loading-state">
                  Chargement de vos véhicules...
                </td>
              </tr>
            ) : filteredVehicules.length === 0 ? (
              <tr>
                <td colSpan={5} className="empty-state">
                  Aucun véhicule trouvé. Ajoutez votre premier véhicule pour démarrer le suivi.
                </td>
              </tr>
            ) : (
              filteredVehicules.map((v) => (
                <tr key={v.id}>
                  <td>
                    <div className="vehicule-cell">
                      <div className="vehicule-avatar">
                        {v.type === 'MOTO' ? <Bike size={18} /> : <Car size={18} />}
                      </div>
                      <div>
                        <div className="vehicule-title">
                          {v.marque} {v.modele}
                        </div>
                        
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-info">{TYPE_VEHICULE_LABELS[v.type]}</span>
                  </td>
                  <td>
                    <span className="plate-badge">{v.immatriculation}</span>
                  </td>
                  <td>{v.annee ?? '—'}</td>
                  <td>
                    <div className="actions-cell">
                      <Link
                        to={`/vehicules/${v.id}`}
                        className="btn-icon"
                        title="Ouvrir le carnet (assurances & entretien)"
                      >
                        <Eye size={16} />
                      </Link>
                      <button
                        className="btn-icon"
                        title="Modifier"
                        onClick={() => {
                          setEditingVehicule(v);
                          setIsFormOpen(true);
                        }}
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        className="btn-icon danger"
                        title="Supprimer"
                        onClick={() => setDeleteTarget(v)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <VehiculeFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingVehicule(null);
        }}
        onSubmit={handleSave}
        editingVehicule={editingVehicule}
      />

      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        className="confirmation-modal"
        hideCloseButton
      >
        <div className="confirmation-icon danger">
          <AlertTriangle size={30} />
        </div>
        <h2 className="confirmation-title">Supprimer le véhicule</h2>
        <p className="confirmation-text">
          La suppression de{' '}
          <strong>
            {deleteTarget?.marque} {deleteTarget?.modele} ({deleteTarget?.immatriculation})
          </strong>{' '}
          effacera également toutes ses assurances et interventions associées.
        </p>
        <div className="confirmation-actions">
          <button className="btn-cancel" onClick={() => setDeleteTarget(null)} disabled={deleting}>
            Annuler
          </button>
          <button className="btn-confirm danger" onClick={handleConfirmDelete} disabled={deleting}>
            {deleting ? 'Suppression...' : 'Oui, supprimer'}
          </button>
        </div>
      </Modal>
    </div>
  );
}

interface VehiculeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: VehiculeRequest) => Promise<void>;
  editingVehicule: Vehicule | null;
}

function VehiculeFormModal({ isOpen, onClose, onSubmit, editingVehicule }: VehiculeFormModalProps) {
  const [type, setType] = useState<TypeVehicule>('VOITURE');
  const [marque, setMarque] = useState('');
  const [modele, setModele] = useState('');
  const [immatriculation, setImmatriculation] = useState('');
  const [annee, setAnnee] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingVehicule) {
      setType(editingVehicule.type);
      setMarque(editingVehicule.marque);
      setModele(editingVehicule.modele);
      setImmatriculation(editingVehicule.immatriculation);
      setAnnee(editingVehicule.annee ? String(editingVehicule.annee) : '');
    } else {
      setType('VOITURE');
      setMarque('');
      setModele('');
      setImmatriculation('');
      setAnnee('');
    }
    setFormError('');
  }, [editingVehicule, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!marque.trim() || !modele.trim() || !immatriculation.trim()) {
      setFormError('La marque, le modèle et l’immatriculation sont obligatoires.');
      return;
    }

    let parsedAnnee: number | null = null;
    if (annee.trim()) {
      parsedAnnee = Number(annee.trim());
      if (!isValidAnnee(parsedAnnee)) {
        setFormError("L'année doit être comprise entre 1950 et 2100.");
        return;
      }
    }

    setSubmitting(true);
    try {
      await onSubmit({
        type,
        marque: marque.trim(),
        modele: modele.trim(),
        immatriculation: immatriculation.trim().toUpperCase(),
        annee: parsedAnnee,
      });
    } catch (err) {
      setFormError(extractApiError(err, "Erreur lors de l'enregistrement du véhicule."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingVehicule ? 'Modifier le véhicule' : 'Nouveau véhicule'}
    >
      <form onSubmit={handleSubmit}>
        {formError && <div className="alert-banner error">{formError}</div>}

        <div className="form-grid">
          <div className="form-group">
            <label>Type de véhicule</label>
            <CustomSelect
              value={type}
              onChange={(val) => setType(val as TypeVehicule)}
              options={[
                { value: 'VOITURE', label: 'Voiture' },
                { value: 'MOTO', label: 'Moto' },
              ]}
              variant="minimal"
            />
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label>Marque</label>
              <input
                type="text"
                placeholder="Ex : Toyota"
                value={marque}
                onChange={(e) => setMarque(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Modèle</label>
              <input
                type="text"
                placeholder="Ex : Corolla"
                value={modele}
                onChange={(e) => setModele(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row-2">
            <div className="form-group">
              <label>Immatriculation</label>
              <input
                type="text"
                placeholder="Ex : DK-0000-AA"
                value={immatriculation}
                onChange={(e) => setImmatriculation(e.target.value.toUpperCase())}
              />
            </div>
            <div className="form-group">
              <label>Année (facultatif)</label>
              <input
                type="number"
                min={1950}
                max={2100}
                placeholder="Ex : 2020"
                value={annee}
                onChange={(e) => setAnnee(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="submit" className="btn-primary-gradient" disabled={submitting}>
            {submitting ? 'Enregistrement...' : editingVehicule ? 'Enregistrer' : 'Ajouter'}
          </button>
          <button type="button" className="btn-cancel-link" onClick={onClose}>
            Annuler
          </button>
        </div>
      </form>
    </Modal>
  );
}

