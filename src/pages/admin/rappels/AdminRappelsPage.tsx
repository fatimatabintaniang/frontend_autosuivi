import { useEffect, useState } from 'react';
import { BellRing, Play, CheckCircle2, XCircle, SkipForward } from 'lucide-react';
import MetricCard from '../../../components/ui/MetricCard';
import { adminService } from '../../../api/services/adminService';
import type { RapportRappels, TableauDeBordAdmin } from '../../../types';
import { extractApiError, formatDate } from '../../../utils/formatters';
import './AdminRappelsPage.css';

export default function AdminRappelsPage() {
  const [stats, setStats] = useState<TableauDeBordAdmin | null>(null);
  const [dateSimulee, setDateSimulee] = useState('');
  const [rapport, setRapport] = useState<RapportRappels | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');

  const loadStats = async () => {
    try {
      const data = await adminService.getTableauDeBord();
      setStats(data);
    } catch (err) {
      setError(extractApiError(err, 'Impossible de charger les indicateurs de rappels.'));
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleExecuter = async (e: React.FormEvent) => {
    e.preventDefault();
    setRunning(true);
    setError('');
    try {
      const result = await adminService.executerRappels(dateSimulee || undefined);
      setRapport(result);
      await loadStats();
    } catch (err) {
      setError(extractApiError(err, "Erreur lors de l'exécution des rappels."));
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Rappels Automatiques</h1>
          <p className="page-subtitle">
            Déclenchement manuel du traitement quotidien des échéances (J-15, J-7, J-3)
          </p>
        </div>
      </div>

      {error && <div className="alert-banner error">{error}</div>}

      {stats && (
        <div className="metrics-grid">
          <MetricCard
            title="Total rappels envoyés"
            value={stats.rappels.envoyes}
            icon={<BellRing size={20} />}
            tone="info"
          />
          <MetricCard
            title="Envoyés sur 7 jours"
            value={stats.rappels.envoyesSur7Jours}
            icon={<CheckCircle2 size={20} />}
            tone="positive"
          />
          <MetricCard
            title="Rappels en échec"
            value={stats.rappels.enEchec}
            icon={<XCircle size={20} />}
            tone={stats.rappels.enEchec > 0 ? 'negative' : 'positive'}
          />
        </div>
      )}

      <div className="rappels-grid">
        <section className="glass-panel rappels-card">
          <h3>Exécuter le traitement</h3>
          <p className="rappels-help">
            Lance le planificateur pour la date choisie (ou la date du jour si le champ reste vide).
            Les rappels déjà envoyés pour une échéance donnée ne sont jamais renvoyés en double.
          </p>

          <form onSubmit={handleExecuter} className="rappels-form">
            <div className="form-group">
              <label htmlFor="dateSimulee">Date de référence (optionnelle)</label>
              <input
                id="dateSimulee"
                type="date"
                value={dateSimulee}
                onChange={(e) => setDateSimulee(e.target.value)}
              />
            </div>

            <div className="rappels-actions">
              <button type="submit" className="btn-primary" disabled={running}>
                <Play size={16} />
                {running ? 'Exécution en cours...' : 'Lancer les rappels'}
              </button>
              {dateSimulee && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setDateSimulee('')}
                >
                  Réinitialiser la date
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="glass-panel rappels-card">
          <h3>Dernier bilan d&apos;exécution</h3>
          {!rapport ? (
            <p className="rappels-help">
              Aucune exécution manuelle lancée durant cette session. Cliquez sur{' '}
              <strong>Lancer les rappels</strong> pour obtenir un rapport détaillé.
            </p>
          ) : (
            <div className="rapport-results">
              <div className="rapport-date">
                Date traitée : <strong>{formatDate(rapport.date)}</strong>
              </div>
              <div className="rapport-counters">
                <div className="rapport-pill success">
                  <CheckCircle2 size={18} />
                  <div>
                    <strong>{rapport.envoyes}</strong>
                    <span>Envoyés</span>
                  </div>
                </div>
                <div className="rapport-pill danger">
                  <XCircle size={18} />
                  <div>
                    <strong>{rapport.echecs}</strong>
                    <span>Échecs</span>
                  </div>
                </div>
                <div className="rapport-pill neutral">
                  <SkipForward size={18} />
                  <div>
                    <strong>{rapport.ignores}</strong>
                    <span>Ignorés</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

