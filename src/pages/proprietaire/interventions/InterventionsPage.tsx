import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import CustomSelect from '../../../components/ui/CustomSelect';
import { vehiculeService } from '../../../api/services/vehiculeService';
import { interventionService } from '../../../api/services/interventionService';
import type { Intervention, TypeIntervention, Vehicule } from '../../../types';
import { TYPE_INTERVENTION_LABELS } from '../../../config/constants';
import {
  extractApiError,
  formatCurrency,
  formatDate,
  formatKilometrage,
} from '../../../utils/formatters';

interface InterventionWithVehicule extends Intervention {
  vehiculeLabel: string;
  immatriculation: string;
}

export default function InterventionsPage() {
  const [vehicules, setVehicules] = useState<Vehicule[]>([]);
  const [selectedVehiculeId, setSelectedVehiculeId] = useState<string>('');
  const [filterType, setFilterType] = useState<'' | TypeIntervention>('');
  const [interventions, setInterventions] = useState<InterventionWithVehicule[]>([]);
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
          const items = await interventionService.historique(v.id, filterType || undefined);
          return items.map((item) => ({
            ...item,
            vehiculeLabel: `${v.marque} ${v.modele}`,
            immatriculation: v.immatriculation,
          }));
        }),
      );

      const merged = responses.flat().sort((a, b) => b.date.localeCompare(a.date));
      setInterventions(merged);
    } catch (err) {
      setError(extractApiError(err, "Erreur lors du chargement de l'historique d'entretien."));
    } finally {
      setLoading(false);
    }
  }, [selectedVehiculeId, filterType]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Carnet d&apos;Entretien</h1>
          <p className="page-subtitle">
            Historique global de vos vidanges, révisions, réparations et contrôles techniques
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
        </div>
      </div>

      {error && <div className="alert-banner error">{error}</div>}

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Véhicule</th>
              <th>Type</th>
              <th>Kilométrage</th>
              <th>Coût</th>
              <th>Description</th>
              <th style={{ textAlign: 'right' }}>Fiche</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="loading-state">
                  Chargement des interventions...
                </td>
              </tr>
            ) : interventions.length === 0 ? (
              <tr>
                <td colSpan={7} className="empty-state">
                  Aucune intervention enregistrée. Ouvrez un véhicule pour en ajouter une.
                </td>
              </tr>
            ) : (
              interventions.map((item) => (
                <tr key={item.id}>
                  <td>{formatDate(item.date)}</td>
                  <td>
                    <strong>{item.vehiculeLabel}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {item.immatriculation}
                    </div>
                  </td>
                  <td>
                    <span className="badge badge-info">{TYPE_INTERVENTION_LABELS[item.type]}</span>
                  </td>
                  <td>{formatKilometrage(item.kilometrage)}</td>
                  <td>{formatCurrency(item.cout)}</td>
                  <td>{item.description || '—'}</td>
                  <td>
                    <div className="actions-cell">
                      <Link
                        to={`/vehicules/${item.vehiculeId}`}
                        className="btn-icon"
                        title="Ouvrir le véhicule"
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

