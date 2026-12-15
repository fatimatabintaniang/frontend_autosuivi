import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Users, Car, ShieldCheck, BellRing, Wrench, ArrowRight } from 'lucide-react';
import MetricCard from '../../../components/ui/MetricCard';
import CustomSelect from '../../../components/ui/CustomSelect';
import { adminService } from '../../../api/services/adminService';
import { DEFAULT_ALERT_DAYS } from '../../../config/constants';
import type { TableauDeBordAdmin } from '../../../types';
import { extractApiError, formatDate } from '../../../utils/formatters';
import './AdminDashboardPage.css';

export default function AdminDashboardPage() {
  const [data, setData] = useState<TableauDeBordAdmin | null>(null);
  const [jours, setJours] = useState<number>(DEFAULT_ALERT_DAYS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMetrics = useCallback(async (horizon: number) => {
    setLoading(true);
    setError('');
    try {
      const response = await adminService.getTableauDeBord(horizon);
      setData(response);
    } catch (err) {
      setError(extractApiError(err, 'Erreur lors du chargement des statistiques globales.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMetrics(jours);
  }, [jours, fetchMetrics]);

  if (loading && !data) {
    return <div className="loading-state">Chargement des statistiques administrateur...</div>;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2>Administration — Vue d&apos;ensemble</h2>
          <p className="page-subtitle">
            Statistiques agrégées au {formatDate(data?.date)} • Fenêtre d&apos;alerte :{' '}
            {data?.joursAlerte ?? jours} jours
          </p>
        </div>

        <div className="header-actions">
          <CustomSelect
            value={String(jours)}
            onChange={(val) => setJours(Number(val))}
            options={[
              { value: '7', label: 'Horizon : 7 jours' },
              { value: '15', label: 'Horizon : 15 jours' },
              { value: '30', label: 'Horizon : 30 jours' },
              { value: '60', label: 'Horizon : 60 jours' },
            ]}
          />
          <Link to="/admin/rappels" className="btn-primary">
            Gérer les rappels
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {error && <div className="alert-banner error">{error}</div>}

      {data && (
        <>
          <div className="metrics-grid">
            <MetricCard
              title="Comptes utilisateurs"
              value={data.utilisateurs.total}
              icon={<Users size={20} />}
              trend={`${data.utilisateurs.actifs} actifs`}
              tone="info"
            />
            <MetricCard
              title="Véhicules enregistrés"
              value={data.vehicules.total}
              icon={<Car size={20} />}
              trend={`${data.vehicules.sansAssurance} sans assurance`}
              tone={data.vehicules.sansAssurance > 0 ? 'warning' : 'positive'}
            />
            <MetricCard
              title="Assurances en cours"
              value={data.assurances.enCours}
              icon={<ShieldCheck size={20} />}
              trend={`${data.assurances.expirees} expirées`}
              tone={data.assurances.expirees > 0 ? 'negative' : 'positive'}
            />
            <MetricCard
              title="Rappels envoyés"
              value={data.rappels.envoyes}
              icon={<BellRing size={20} />}
              trend={`${data.rappels.enEchec} en échec`}
              tone={data.rappels.enEchec > 0 ? 'negative' : 'positive'}
            />
          </div>

          <div className="admin-breakdown-grid">
            <section className="glass-panel breakdown-card">
              <h3>Répartition des comptes</h3>
              <div className="breakdown-list">
                <div className="breakdown-row">
                  <span>Propriétaires</span>
                  <strong>{data.utilisateurs.proprietaires}</strong>
                </div>
                <div className="breakdown-row">
                  <span>Administrateurs</span>
                  <strong>{data.utilisateurs.administrateurs}</strong>
                </div>
                <div className="breakdown-row">
                  <span>Comptes actifs</span>
                  <span className="badge badge-success">{data.utilisateurs.actifs}</span>
                </div>
                <div className="breakdown-row">
                  <span>Comptes désactivés</span>
                  <span className="badge badge-danger">{data.utilisateurs.desactives}</span>
                </div>
              </div>
            </section>

            <section className="glass-panel breakdown-card">
              <h3>Parc véhicules &amp; entretien</h3>
              <div className="breakdown-list">
                <div className="breakdown-row">
                  <span>Voitures</span>
                  <strong>{data.vehicules.voitures}</strong>
                </div>
                <div className="breakdown-row">
                  <span>Motos</span>
                  <strong>{data.vehicules.motos}</strong>
                </div>
                <div className="breakdown-row">
                  <span>Sans aucune assurance</span>
                  <span className="badge badge-warning">{data.vehicules.sansAssurance}</span>
                </div>
                <div className="breakdown-row">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                    <Wrench size={14} /> Interventions totales
                  </span>
                  <strong>{data.interventions}</strong>
                </div>
              </div>
            </section>

            <section className="glass-panel breakdown-card">
              <h3>Couverture assurance</h3>
              <div className="breakdown-list">
                <div className="breakdown-row">
                  <span>Périodes en cours</span>
                  <span className="badge badge-success">{data.assurances.enCours}</span>
                </div>
                <div className="breakdown-row">
                  <span>Expirent sous {data.joursAlerte} jours</span>
                  <span className="badge badge-warning">{data.assurances.expirantBientot}</span>
                </div>
                <div className="breakdown-row">
                  <span>Expirées non renouvelées</span>
                  <span className="badge badge-danger">{data.assurances.expirees}</span>
                </div>
              </div>
            </section>

            <section className="glass-panel breakdown-card">
              <h3>Activité des rappels</h3>
              <div className="breakdown-list">
                <div className="breakdown-row">
                  <span>Total envoyés</span>
                  <strong>{data.rappels.envoyes}</strong>
                </div>
                <div className="breakdown-row">
                  <span>Envoyés sur 7 jours</span>
                  <span className="badge badge-info">{data.rappels.envoyesSur7Jours}</span>
                </div>
                <div className="breakdown-row">
                  <span>En échec (à retenter)</span>
                  <span
                    className={`badge ${
                      data.rappels.enEchec > 0 ? 'badge-danger' : 'badge-success'
                    }`}
                  >
                    {data.rappels.enEchec}
                  </span>
                </div>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

