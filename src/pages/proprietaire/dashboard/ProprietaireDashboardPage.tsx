import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Car, AlertTriangle, Clock, ShieldOff, ArrowRight } from 'lucide-react';
import MetricCard from '../../../components/ui/MetricCard';
import CustomSelect from '../../../components/ui/CustomSelect';
import { dashboardService } from '../../../api/services/dashboardService';
import type { Echeance, TableauDeBordProprietaire } from '../../../types';
import { DEFAULT_ALERT_DAYS } from '../../../config/constants';
import { extractApiError, formatDate, formatJoursRestants } from '../../../utils/formatters';
import './ProprietaireDashboardPage.css';

export default function ProprietaireDashboardPage() {
  const [data, setData] = useState<TableauDeBordProprietaire | null>(null);
  const [jours, setJours] = useState<number>(DEFAULT_ALERT_DAYS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async (horizon: number) => {
    setLoading(true);
    setError('');
    try {
      const response = await dashboardService.consulter(horizon);
      setData(response);
    } catch (err) {
      setError(extractApiError(err, 'Impossible de charger votre tableau de bord.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard(jours);
  }, [jours, fetchDashboard]);

  if (loading && !data) {
    return <div className="loading-state">Chargement du tableau de bord...</div>;
  }

  const renderEcheanceList = (items: Echeance[], emptyText: string, variant: 'danger' | 'warning') => {
    if (items.length === 0) {
      return <p className="empty-panel-text">{emptyText}</p>;
    }
    return (
      <div className="echeances-list">
        {items.map((item) => (
          <Link
            key={item.assuranceId}
            to={`/vehicules/${item.vehiculeId}`}
            className="echeance-row"
          >
            <div className="echeance-main">
              <span className="echeance-vehicule">{item.vehicule}</span>
              <span className="echeance-meta">
                {item.immatriculation} • {item.compagnie}
              </span>
            </div>
            <div className="echeance-right">
              <span className={`badge badge-${variant}`}>
                {formatJoursRestants(item.joursRestants)}
              </span>
              <span className="echeance-date">Échéance : {formatDate(item.dateFin)}</span>
            </div>
          </Link>
        ))}
      </div>
    );
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2>Tableau de bord</h2>
          <p className="page-subtitle">
            Situation au {formatDate(data?.date)} • Fenêtre d&apos;alerte : {data?.joursAlerte ?? jours} jours
          </p>
        </div>

        <div className="header-actions">
          <CustomSelect
            value={String(jours)}
            onChange={(val) => setJours(Number(val))}
            options={[
              { value: '7', label: 'Alerte : 7 jours' },
              { value: '15', label: 'Alerte : 15 jours' },
              { value: '30', label: 'Alerte : 30 jours' },
              { value: '60', label: 'Alerte : 60 jours' },
            ]}
          />
          <Link to="/vehicules" className="btn-primary">
            Mes véhicules
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {error && <div className="alert-banner error">{error}</div>}

      {data && (
        <>
          <div className="metrics-grid">
            <MetricCard
              title="Véhicules enregistrés"
              value={data.nombreVehicules}
              icon={<Car size={20} />}
              tone="info"
            />
            <MetricCard
              title="Sans assurance"
              value={data.vehiculesSansAssurance}
              icon={<ShieldOff size={20} />}
              tone={data.vehiculesSansAssurance > 0 ? 'warning' : 'positive'}
              trend={data.vehiculesSansAssurance > 0 ? 'À couvrir' : 'Couvert'}
            />
            <MetricCard
              title="Assurances expirées"
              value={data.expirees.length}
              icon={<AlertTriangle size={20} />}
              tone={data.expirees.length > 0 ? 'negative' : 'positive'}
              trend={data.expirees.length > 0 ? 'Action requise' : 'Aucune'}
            />
            <MetricCard
              title={`Expirent sous ${data.joursAlerte} j`}
              value={data.expirantBientot.length}
              icon={<Clock size={20} />}
              tone={data.expirantBientot.length > 0 ? 'warning' : 'positive'}
            />
          </div>

          <div className="dashboard-panels-grid">
            <section className="glass-panel dashboard-panel">
              <div className="panel-header">
                <h3>Assurances expirées (non renouvelées)</h3>
                <span className="badge badge-danger">{data.expirees.length}</span>
              </div>
              {renderEcheanceList(
                data.expirees,
                'Aucune assurance expirée en attente de renouvellement.',
                'danger',
              )}
            </section>

            <section className="glass-panel dashboard-panel">
              <div className="panel-header">
                <h3>Échéances proches ({data.joursAlerte} jours)</h3>
                <span className="badge badge-warning">{data.expirantBientot.length}</span>
              </div>
              {renderEcheanceList(
                data.expirantBientot,
                'Aucune assurance n’arrive à échéance dans cette période.',
                'warning',
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}

