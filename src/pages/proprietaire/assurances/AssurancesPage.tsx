import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import CustomSelect from '../../../components/ui/CustomSelect';
import { vehiculeService } from '../../../api/services/vehiculeService';
import { assuranceService } from '../../../api/services/assuranceService';
import type { Assurance, Vehicule } from '../../../types';
import { TYPE_CONTRAT_LABELS } from '../../../config/constants';
import { extractApiError, formatDate, formatJoursRestants } from '../../../utils/formatters';

interface AssuranceWithVehicule extends Assurance {
  vehiculeLabel: string;
  immatriculation: string;
}

export default function AssurancesPage() {
  const [vehicules, setVehicules] = useState<Vehicule[]>([]);
  const [selectedVehiculeId, setSelectedVehiculeId] = useState<string>('');
  const [assurances, setAssurances] = useState<AssuranceWithVehicule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const vList = await vehiculeService.lister();
      setVehicules(vList);

      const targets = selectedVehiculeId
        ? vList.filter((v) => String(v.id) === selectedVehiculeId)
        : vList;

      const responses = await Promise.all(
        targets.map(async (v) => {
          const items = await assuranceService.listerParVehicule(v.id);
          return items.map((a) => ({
            ...a,
            vehiculeLabel: `${v.marque} ${v.modele}`,
            immatriculation: v.immatriculation,
          }));
        }),
      );

      setAssurances(responses.flat());
    } catch (err) {
      setError(extractApiError(err, 'Erreur lors du chargement des assurances.'));
    } finally {
      setLoading(false);
    }
  }, [selectedVehiculeId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Assurances</h1>
          <p className="page-subtitle">
            Vue consolidée de toutes vos périodes d&apos;assurance par véhicule
          </p>
        </div>

        <div className="header-actions">
          <CustomSelect
            value={selectedVehiculeId}
            onChange={setSelectedVehiculeId}
            options={[
              { value: '', label: 'Tous les véhicules' },
              ...vehicules.map((v) => ({
                value: String(v.id),
                label: `${v.marque} ${v.modele} (${v.immatriculation})`,
              })),
            ]}
          />
        </div>
      </div>

      {error && <div className="alert-banner error">{error}</div>}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Véhicule</th>
              <th>Compagnie</th>
              <th>Contrat</th>
              <th>Période</th>
              <th>Statut</th>
              <th style={{ textAlign: 'right' }}>Détails</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="loading-state">
                  Chargement des assurances...
                </td>
              </tr>
            ) : assurances.length === 0 ? (
              <tr>
                <td colSpan={6} className="empty-state">
                  Aucune assurance enregistrée. Ouvrez un véhicule pour ajouter un contrat.
                </td>
              </tr>
            ) : (
              assurances.map((a) => (
                <tr key={a.id}>
                  <td>
                    <strong>{a.vehiculeLabel}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {a.immatriculation}
                    </div>
                  </td>
                  <td>{a.compagnie}</td>
                  <td>
                    <span className="badge badge-info">{TYPE_CONTRAT_LABELS[a.typeContrat]}</span>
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
                  <td>
                    <div className="actions-cell">
                      <Link
                        to={`/vehicules/${a.vehiculeId}`}
                        className="btn-icon"
                        title="Gérer sur la fiche véhicule"
                      >
                        <Eye size={16} />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

