import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, User as UserIcon, ArrowRight, Car, ShieldCheck, Wrench } from 'lucide-react';
import { authService } from '../../api/services/authService';
import { useAuth } from '../../contexts/AuthContext';
import { extractApiError } from '../../utils/formatters';
import { isValidEmail, isValidPassword } from '../../utils/validators';
import './LoginPage.css';
import carHeroImage from '../../assets/images/car-hero.jpg';

type AuthMode = 'login' | 'register';

export default function LoginPage() {
  const [mode, setMode] = useState<AuthMode>('login');
  const [nom, setNom] = useState('');
  const [prenom, setPrenom] = useState('');
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [confirmMotDePasse, setConfirmMotDePasse] = useState('');
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuth();

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError('');
    setSuccessMessage('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!email.trim()) {
      setError('Veuillez renseigner votre adresse e-mail.');
      return;
    }
    if (!isValidEmail(email)) {
      setError("Le format de l'adresse e-mail est invalide.");
      return;
    }
    if (!motDePasse) {
      setError('Veuillez renseigner votre mot de passe.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await authService.connexion({ email: email.trim(), motDePasse });
      login(response);
      navigate('/');
    } catch (err) {
      setError(extractApiError(err, 'Adresse e-mail ou mot de passe incorrect.'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!prenom.trim()) {
      setError('Veuillez renseigner votre prénom.');
      return;
    }
    if (!nom.trim()) {
      setError('Veuillez renseigner votre nom.');
      return;
    }
    if (!email.trim() || !isValidEmail(email)) {
      setError("Le format de l'adresse e-mail est invalide.");
      return;
    }
    if (!isValidPassword(motDePasse)) {
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }
    if (motDePasse !== confirmMotDePasse) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    setIsLoading(true);
    try {
      await authService.inscription({
        nom: nom.trim(),
        prenom: prenom.trim(),
        email: email.trim(),
        motDePasse,
      });
      setNom('');
      setPrenom('');
      setMotDePasse('');
      setConfirmMotDePasse('');
      setMode('login');
      setSuccessMessage('Compte créé avec succès ! Vous pouvez maintenant vous connecter.');
    } catch (err) {
      setError(extractApiError(err, "Impossible de créer le compte."));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-split-container">
      <div className="login-image-section animate-fade-in">
        <img src={carHeroImage} alt="Véhicule AutoSuivi" className="bg-image" />
        <div className="image-overlay" />
        <div className="hero-glow" aria-hidden="true" />
        <div className="hero-content">
          <div className="hero-badge hero-stagger-1">
            <Car size={16} />
            <span>Plateforme AutoSuivi</span>
          </div>
          <h2 className="hero-stagger-2">Gardez le contrôle total sur vos véhicules.</h2>
          <p className="hero-stagger-3">
            Centralisez votre carnet d&apos;entretien, suivez vos périodes d&apos;assurance et
            recevez des rappels automatiques avant chaque échéance.
          </p>
          <div className="hero-features hero-stagger-4">
            <div className="hero-feature-item">
              <Wrench size={18} />
              <span>Historique complet des interventions et coûts</span>
            </div>
            <div className="hero-feature-item">
              <ShieldCheck size={18} />
              <span>Suivi des contrats d&apos;assurance et renouvellements</span>
            </div>
          </div>
        </div>
      </div>

      <div className="login-form-section">
        <svg width="0" height="0" className="svg-clip" aria-hidden="true">
          <defs>
            <clipPath id="wave-clip" clipPathUnits="objectBoundingBox">
              <path d="M 0.15 0 C 0.35 0.35, 0.0 0.65, 0.15 1 L 1 1 L 1 0 Z" />
            </clipPath>
          </defs>
        </svg>

        <div className="login-form-content">
          <div className="login-header stagger-1">
            <div className="logo-container">
              <Car size={32} color="#1d5794" />
            </div>
            <h1>AutoSuivi</h1>
            <p>Carnet d&apos;entretien &amp; suivi d&apos;assurance</p>
            <span className="subtitle-info">
              {mode === 'login'
                ? 'Connectez-vous pour accéder à votre espace'
                : 'Créez votre compte propriétaire en quelques secondes'}
            </span>
          </div>

          <div className="auth-mode-tabs stagger-2">
            <button
              type="button"
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Connexion
            </button>
            <button
              type="button"
              className={`auth-tab ${mode === 'register' ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Inscription
            </button>
          </div>

          {mode === 'login' ? (
            <form key="login" onSubmit={handleLogin} className="login-form form-switch-in">
              {error && <div className="error-message">{error}</div>}
              {successMessage && <div className="success-message">{successMessage}</div>}

              <div className="input-group stagger-3">
                <div className="input-wrapper">
                  <Mail className="input-icon" size={18} />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="exemple@domaine.com"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="input-group stagger-4">
                <div className="input-wrapper">
                  <Lock className="input-icon" size={18} />
                  <input
                    id="password"
                    type="password"
                    value={motDePasse}
                    onChange={(e) => setMotDePasse(e.target.value)}
                    placeholder="••••••••••••"
                    autoComplete="current-password"
                  />
                </div>
              </div>

              <button type="submit" className="btn-login stagger-5" disabled={isLoading}>
                {isLoading ? (
                  'Connexion...'
                ) : (
                  <>
                    Se connecter
                    <ArrowRight className="login-btn-icon" size={18} />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form key="register" onSubmit={handleRegister} className="login-form form-switch-in">
              {error && <div className="error-message">{error}</div>}

              <div className="input-row-2">
                <div className="input-group">
                  <div className="input-wrapper">
                    <UserIcon className="input-icon" size={16} />
                    <input
                      type="text"
                      value={prenom}
                      onChange={(e) => setPrenom(e.target.value)}
                      placeholder="Prénom"
                      autoComplete="given-name"
                    />
                  </div>
                </div>
                <div className="input-group">
                  <div className="input-wrapper">
                    <UserIcon className="input-icon" size={16} />
                    <input
                      type="text"
                      value={nom}
                      onChange={(e) => setNom(e.target.value)}
                      placeholder="Nom"
                      autoComplete="family-name"
                    />
                  </div>
                </div>
              </div>

              <div className="input-group">
                <div className="input-wrapper">
                  <Mail className="input-icon" size={18} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Adresse e-mail"
                    autoComplete="email"
                  />
                </div>
              </div>

              <div className="input-group">
                <div className="input-wrapper">
                  <Lock className="input-icon" size={18} />
                  <input
                    type="password"
                    value={motDePasse}
                    onChange={(e) => setMotDePasse(e.target.value)}
                    placeholder="Mot de passe (8 car. min)"
                    autoComplete="new-password"
                  />
                </div>
              </div>

              <div className="input-group">
                <div className="input-wrapper">
                  <Lock className="input-icon" size={18} />
                  <input
                    type="password"
                    value={confirmMotDePasse}
                    onChange={(e) => setConfirmMotDePasse(e.target.value)}
                    placeholder="Confirmer le mot de passe"
                    autoComplete="new-password"
                  />
                </div>
              </div>

              <button type="submit" className="btn-login" disabled={isLoading}>
                {isLoading ? (
                  'Création...'
                ) : (
                  <>
                    Créer mon compte
                    <ArrowRight className="login-btn-icon" size={18} />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

