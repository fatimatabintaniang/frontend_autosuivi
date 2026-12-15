import { useEffect, useState, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Plus, RefreshCw, ShieldCheck, Wrench } from 'lucide-react';
import Modal from '../../../components/ui/Modal';
import CustomSelect from '../../../components/ui/CustomSelect';
import { vehiculeService } from '../../../api/services/vehiculeService';
import { assuranceService } from '../../../api/services/assuranceService';
import { interventionService } from '../../../api/services/interventionService';
import type {
  Assurance,
  AssuranceRequest,
  Intervention,
  InterventionRequest,
  RenouvellementRequest,
  TypeContrat,
  TypeIntervention,
  Vehicule,
} from '../../../types';
import {
  TYPE_CONTRAT_LABELS,
  TYPE_INTERVENTION_LABELS,
  TYPE_VEHICULE_LABELS,
} from '../../../config/constants';
import {
  extractApiError,
  formatCurrency,
  formatDate,
  formatJoursRestants,
  formatKilometrage,
} from '../../../utils/formatters';
import { isTodayOrPast } from '../../../utils/validators';
import './VehiculesPage.css';

type ActiveTab = 'assurances' | 'interventions';

export default function VehiculeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const vehiculeId = Number(id);

  const [vehicule, setVehicule] = useState<Vehicule | null>(null);
  const [assurances, setAssurances] = useState<Assurance[]>([]);
  const [interventions, setInterventions] = useState<Intervention[]>([]);
  const [filterType, setFilterType] = useState<'' | TypeIntervention>('');
  const [activeTab, setActiveTab] = useState<ActiveTab>('assurances');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [isAssuranceModalOpen, setIsAssuranceModalOpen] = useState(false);
  const [renewTarget, setRenewTarget] = useState<Assurance | null>(null);
  const [isInterventionModalOpen, setIsInterventionModalOpen] = useState(false);

  const loadAll = useCallback(async () => {
    if (!Number.isFinite(vehiculeId)) {
      setError('Identifiant de véhicule invalide.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const [vData, aData, iData] = await Promise.all([
        vehiculeService.consulter(vehiculeId),
        assuranceService.listerParVehicule(vehiculeId),
        interventionService.historique(vehiculeId, filterType || undefined),
      ]);
      setVehicule(vData);
      setAssurances(aData);
      setInterventions(iData);
    } catch (err) {
      setError(extractApiError(err, 'Impossible de charger les détails du véhicule.'));
    } finally {
      setLoading(false);
    }
  }, [vehiculeId, filterType]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateAssurance = async (payload: AssuranceRequest) => {
    await assuranceService.creer(vehiculeId, payload);
    setIsAssuranceModalOpen(false);
    await loadAll();
  };

  const handleRenewAssurance = async (assuranceId: number, payload: RenouvellementRequest) => {
    await assuranceService.renouveler(assuranceId, payload);
    setRenewTarget(null);
    await loadAll();
  };

  const handleCreateIntervention = async (payload: InterventionRequest) => {
    await interventionService.enregistrer(vehiculeId, payload);
    setIsInterventionModalOpen(false);
    await loadAll();
  };

  if (loading && !vehicule) {
    return <div className="loading-state">Chargement du carnet véhicule...</div>;
  }

  return (
    <div className="page-container">
      <Link to="/vehicules" className="back-link">
        <ArrowLeft size={16} />
        Retour aux véhicules
      </Link>

      {error && <div className="alert-banner error">{error}</div>}

      {vehicule && (
        <>
          <div className="page-header">
            <div>
              <h1>
                {vehicule.marque} {vehicule.modele}
              </h1>
              <p className="page-subtitle">
                {TYPE_VEHICULE_LABELS[vehicule.type]} • Immatriculation :{' '}
                <strong>{vehicule.immatriculation}</strong>
                {vehicule.annee ? ` • Année ${vehicule.annee}` : ''}
              </p>
            </div>
          </div>

          <div className="detail-tabs">
            <button
              type="button"
              className={`detail-tab ${activeTab === 'assurances' ? 'active' : ''}`}
              onClick={() => setActiveTab('assurances')}
            >
              <ShieldCheck size={17} />
              Assurances ({assurances.length})
            </button>
            <button
              type="button"
              className={`detail-tab ${activeTab === 'interventions' ? 'active' : ''}`}
              onClick={() => setActiveTab('interventions')}
            >
              <Wrench size={17} />
              Carnet d&apos;entretien ({interventions.length})
            </button>
          </div>

          {activeTab === 'assurances' ? (
            <>
              <div className="toolbar-inline">
                <span className="page-subtitle">
                  Historique complet des périodes d&apos;assurance (du plus récent au plus ancien)
                </span>
                <button className="btn-primary" onClick={() => setIsAssuranceModalOpen(true)}>
                  <Plus size={16} />
                  Ajouter une assurance
                </button>
              </div>

              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Compagnie</th>
                      <th>Contrat</th>
                      <th>Période</th>
                      <th>Statut</th>
                      <th style={{ textAlign: 'right' }}>Renouvellement</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assurances.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="empty-state">
                          Aucune période d&apos;assurance enregistrée pour ce véhicule.
                        </td>
                      </tr>
                    ) : (
                      assurances.map((a) => (
                        <tr key={a.id}>
                          <td>
                            <strong>{a.compagnie}</strong>
                          </td>
                          <td>
                            <span className="badge badge-info">
                              {TYPE_CONTRAT_LABELS[a.typeContrat]}
                            </span>
                          </td>
                          <td>
                            {formatDate(a.dateDebut)} → {formatDate(a.dateFin)}
                          </td>
                          <td>
                            {a.renouvelee ? (
                              <span className="badge badge-neutral">Renouvelée</span>
                            ) : a.expiree ? (
                              <span className="badge badge-danger">
                                {formatJoursRestants(a.joursRestants)}
                              </span>
                            ) : (
                              <span
                                className={`badge ${
                                  a.joursRestants <= 15 ? 'badge-warning' : 'badge-success'
                                }`}
                              >
                                {formatJoursRestants(a.joursRestants)}
                              </span>
                            )}
                          </td>
                          <td style={{ textAlign: 'right' }}>
                            <button
                              className="btn-secondary"
                              onClick={() => setRenewTarget(a)}
                              disabled={a.renouvelee}
                              title={
                                a.renouvelee
                                  ? 'Cette période a déjà été renouvelée'
                                  : 'Renouveler cette assurance'
                              }
                            >
                              <RefreshCw size={14} />
                              Renouveler
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <>
              <div className="toolbar-inline">
                <CustomSelect
                  value={filterType}
                  onChange={(val) => setFilterType(val as '' | TypeIntervention)}
                  options={[
                    { value: '', label: 'Tous les types' },
                    { value: 'VIDANGE', label: 'Vidange' },
                    { value: 'REVISION', label: 'Révision' },
                    { value: 'REPARATION', label: 'Réparation' },
                    { value: 'CONTROLE', label: 'Contrôle technique' },
                    { value: 'AUTRE', label: 'Autre' },
                  ]}
                />
                <button className="btn-primary" onClick={() => setIsInterventionModalOpen(true)}>
                  <Plus size={16} />
                  Enregistrer une intervention
                </button>
              </div>

              <div className="table-container">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Type</th>
                      <th>Kilométrage</th>
                      <th>Coût</th>
                      <th>Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {interventions.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="empty-state">
                          Aucune intervention enregistrée pour ces critères.
                        </td>
                      </tr>
                    ) : (
                      interventions.map((item) => (
                        <tr key={item.id}>
                          <td>{formatDate(item.date)}</td>
                          <td>
                            <span className="badge badge-info">
                              {TYPE_INTERVENTION_LABELS[item.type]}
                            </span>
                          </td>
                          <td>{formatKilometrage(item.kilometrage)}</td>
                          <td>{formatCurrency(item.cout)}</td>
                          <td>{item.description || '—'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}

      <AssuranceFormModal
        isOpen={isAssuranceModalOpen}
        onClose={() => setIsAssuranceModalOpen(false)}
        onSubmit={handleCreateAssurance}
      />

      <RenouvellementModal
        assurance={renewTarget}
        onClose={() => setRenewTarget(null)}
        onSubmit={handleRenewAssurance}
      />

      <InterventionFormModal
        isOpen={isInterventionModalOpen}
        onClose={() => setIsInterventionModalOpen(false)}
        onSubmit={handleCreateIntervention}
      />
    </div>
  );
}

function AssuranceFormModal({
  isOpen,
  onClose,
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: AssuranceRequest) => Promise<void>;
}) {
  const [compagnie, setCompagnie] = useState('');
  const [typeContrat, setTypeContrat] = useState<TypeContrat>('ANNUEL');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCompagnie('');
      setTypeContrat('ANNUEL');
      setDateDebut('');
      setDateFin('');
      setFormError('');
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!compagnie.trim() || !dateDebut || !dateFin) {
      setFormError('Tous les champs sont obligatoires.');
      return;
    }
    if (dateFin < dateDebut) {
      setFormError('La date de fin ne peut pas être antérieure à la date de début.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        compagnie: compagnie.trim(),
        typeContrat,
        dateDebut,
        dateFin,
      });
    } catch (err) {
      setFormError(extractApiError(err, "Impossible d'enregistrer l'assurance."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Nouvelle assurance">
      <form onSubmit={handleSubmit}>
        {formError && <div className="alert-banner error">{formError}</div>}
        <div className="form-grid">
          <div className="form-group">
            <label>Compagnie d&apos;assurance</label>
            <input
              type="text"
              placeholder="Ex : AXA Assurances"
              value={compagnie}
              onChange={(e) => setCompagnie(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Type de contrat</label>
            <CustomSelect
              value={typeContrat}
              onChange={(val) => setTypeContrat(val as TypeContrat)}
              options={[
                { value: 'MENSUEL', label: 'Mensuel' },
                { value: 'TRIMESTRIEL', label: 'Trimestriel' },
                { value: 'ANNUEL', label: 'Annuel' },
              ]}
              variant="minimal"
            />
          </div>
          <div className="form-row-2">
            <div className="form-group">
              <label>Date de début</label>
              <input type="date" value={dateDebut} onChange={(e) => setDateDebut(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Date de fin</label>
              <input type="date" value={dateFin} onChange={(e) => setDateFin(e.target.value)} />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button type="submit" className="btn-primary-gradient" disabled={submitting}>
            {submitting ? 'Enregistrement...' : 'Enregistrer'}
          </button>
          <button type="button" className="btn-cancel-link" onClick={onClose}>
            Annuler
          </button>
        </div>
      </form>
    </Modal>
  );
}

function RenouvellementModal({
  assurance,
  onClose,
  onSubmit,
}: {
  assurance: Assurance | null;
  onClose: () => void;
  onSubmit: (assuranceId: number, payload: RenouvellementRequest) => Promise<void>;
}) {
  const [compagnie, setCompagnie] = useState('');
  const [typeContrat, setTypeContrat] = useState<TypeContrat>('MENSUEL');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (assurance) {
      setCompagnie(assurance.compagnie);
      setTypeContrat(assurance.typeContrat);
      setDateDebut('');
      setDateFin('');
      setFormError('');
    }
  }, [assurance]);

  if (!assurance) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!dateFin) {
      setFormError('La nouvelle date de fin est obligatoire.');
      return;
    }
    if (dateDebut && dateFin < dateDebut) {
      setFormError('La date de fin ne peut pas être antérieure à la date de début.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(assurance.id, {
        dateDebut: dateDebut || undefined,
        dateFin,
        compagnie: compagnie.trim() || undefined,
        typeContrat,
      });
    } catch (err) {
      setFormError(extractApiError(err, 'Impossible de renouveler cette assurance.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={!!assurance} onClose={onClose} title="Renouveler l'assurance">
      <form onSubmit={handleSubmit}>
        {formError && <div className="alert-banner error">{formError}</div>}
        <div className="form-grid">
          <div className="form-group">
            <label>Compagnie (facultatif)</label>
            <input type="text" value={compagnie} onChange={(e) => setCompagnie(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Type de contrat</label>
            <CustomSelect
              value={typeContrat}
              onChange={(val) => setTypeContrat(val as TypeContrat)}
              options={[
                { value: 'MENSUEL', label: 'Mensuel' },
                { value: 'TRIMESTRIEL', label: 'Trimestriel' },
                { value: 'ANNUEL', label: 'Annuel' },
              ]}
              variant="minimal"
            />
          </div>
          <div className="form-row-2">
            <div className="form-group">
              <label>Date de début (sinon lendemain de la fin)</label>
              <input type="date" value={dateDebut} onChange={(e) => setDateDebut(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Nouvelle date de fin *</label>
              <input type="date" value={dateFin} onChange={(e) => setDateFin(e.target.value)} />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button type="submit" className="btn-primary-gradient" disabled={submitting}>
            {submitting ? 'Renouvellement...' : 'Valider le renouvellement'}
          </button>
          <button type="button" className="btn-cancel-link" onClick={onClose}>
            Annuler
          </button>
        </div>
      </form>
    </Modal>
  );
}

function InterventionFormModal({
  isOpen,
  onClose,
  onSubmit,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: InterventionRequest) => Promise<void>;
}) {
  const [date, setDate] = useState('');
  const [type, setType] = useState<TypeIntervention>('VIDANGE');
  const [kilometrage, setKilometrage] = useState('');
  const [cout, setCout] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDate('');
      setType('VIDANGE');
      setKilometrage('');
      setCout('');
      setDescription('');
      setFormError('');
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!date) {
      setFormError("La date de l'intervention est obligatoire.");
      return;
    }
    if (!isTodayOrPast(date)) {
      setFormError('La date ne peut pas être dans le futur.');
      return;
    }

    const kmVal = kilometrage.trim() ? Number(kilometrage) : null;
    if (kmVal !== null && kmVal < 0) {
      setFormError('Le kilométrage ne peut pas être négatif.');
      return;
    }

    const coutVal = cout.trim() ? Number(cout) : null;
    if (coutVal !== null && coutVal < 0) {
      setFormError('Le coût ne peut pas être négatif.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        date,
        type,
        kilometrage: kmVal,
        cout: coutVal,
        description: description.trim() || null,
      });
    } catch (err) {
      setFormError(extractApiError(err, "Impossible d'enregistrer l'intervention."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Nouvelle intervention">
      <form onSubmit={handleSubmit}>
        {formError && <div className="alert-banner error">{formError}</div>}
        <div className="form-grid">
          <div className="form-row-2">
            <div className="form-group">
              <label>Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Type</label>
              <CustomSelect
                value={type}
                onChange={(val) => setType(val as TypeIntervention)}
                options={[
                  { value: 'VIDANGE', label: 'Vidange' },
                  { value: 'REVISION', label: 'Révision' },
                  { value: 'REPARATION', label: 'Réparation' },
                  { value: 'CONTROLE', label: 'Contrôle technique' },
                  { value: 'AUTRE', label: 'Autre' },
                ]}
                variant="minimal"
              />
            </div>
          </div>
          <div className="form-row-2">
            <div className="form-group">
              <label>Kilométrage (facultatif)</label>
              <input
                type="number"
                min={0}
                placeholder="Ex : 85000"
                value={kilometrage}
                onChange={(e) => setKilometrage(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Coût en FCFA (facultatif)</label>
              <input
                type="number"
                min={0}
                step="0.01"
                placeholder="Ex : 35000"
                value={cout}
                onChange={(e) => setCout(e.target.value)}
              />
            </div>
          </div>
          <div className="form-group">
            <label>Description (facultatif)</label>
            <textarea
              rows={3}
              maxLength={1000}
              placeholder="Détails de l'entretien effectué..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>
        <div className="modal-footer">
          <button type="submit" className="btn-primary-gradient" disabled={submitting}>
            {submitting ? 'Enregistrement...' : 'Enregistrer'}
          </button>
          <button type="button" className="btn-cancel-link" onClick={onClose}>
            Annuler
          </button>
        </div>
      </form>
    </Modal>
  );
}

