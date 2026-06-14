import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './LoginPage.module.css';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(email, motDePasse);
      if (user.role === 'ETUDIANT') {
        navigate('/dashboardEtudiant');
      } else if (user.role === 'ADMIN') {
        navigate('/dashboardAdmin');
      } else if (user.role === 'RESPONSABLE') {
        navigate('/dashboardResponsable');
      } else if (user.role === 'ENSEIGNANT') {
        navigate('/dashboardEnseignant');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(
        err.response?.data?.message || 
        'Échec de la connexion. Veuillez vérifier vos identifiants.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      {/* Left Panel */}
      <div className={styles.leftPanel}>
        <div className={styles.leftContent}>
          {/* Logo */}
          <div className={styles.logoContainer}>
            <div className={styles.logoShield}>
              <svg viewBox="0 0 24 24" fill="none" className={styles.shieldIcon}>
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 14l-4-2.5v-3L12 6l4 2.5v3L12 14z" fill="currentColor"/>
              </svg>
            </div>
            <div className={styles.logoText}>
              <span className={styles.logoMain}>Exam<span className={styles.logoHighlight}>Sphere</span></span>
              <span className={styles.logoSub}>University Solutions</span>
            </div>
          </div>

          {/* Main Title */}
          <div className={styles.titleSection}>
            <h1 className={styles.mainTitle}>
              <span>Gérez.</span>
              <span>Évaluez.</span>
              <span>Réussissez.</span>
            </h1>
            <div className={styles.titleUnderline}></div>
            <p className={styles.mainSubtitle}>
              La plateforme intelligente pour une gestion moderne et sécurisée des examens universitaires.
            </p>
          </div>

          {/* Feature Cards */}
          <div className={styles.featuresRow}>
            <div className={styles.featureCard}>
              <div className={styles.featureIconWrapper}>
                <svg viewBox="0 0 24 24" fill="none" className={styles.featureIcon}>
                  <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className={styles.featureText}>
                <span className={styles.featureTitle}>Sécurisé</span>
                <span className={styles.featureDesc}>Données 100% protégées</span>
              </div>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureIconWrapper}>
                <svg viewBox="0 0 24 24" fill="none" className={styles.featureIcon}>
                  <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className={styles.featureText}>
                <span className={styles.featureTitle}>Disponible</span>
                <span className={styles.featureDesc}>Accès garanti 24/7</span>
              </div>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureIconWrapper}>
                <svg viewBox="0 0 24 24" fill="none" className={styles.featureIcon}>
                  <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <div className={styles.featureText}>
                <span className={styles.featureTitle}>Intelligent</span>
                <span className={styles.featureDesc}>Statistiques en temps réel</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className={styles.rightPanel}>
        <div className={styles.loginCard}>
          <div className={styles.loginHeader}>
            <div className={styles.lockIconWrapper}>
              <svg viewBox="0 0 24 24" fill="none" className={styles.lockIcon}>
                <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h2 className={styles.loginTitle}>Connexion</h2>
            <p className={styles.loginSubtitle}>Accédez à votre espace sécurisé</p>
          </div>

          {error && <div className={styles.error}>{error}</div>}

          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.inputGroup}>
              <label htmlFor="email">Adresse email</label>
              <div className={styles.inputWrapper}>
                <svg viewBox="0 0 24 24" fill="none" className={styles.inputIcon}>
                  <path d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={loading}
                  className={styles.input}
                  placeholder="Entrez votre adresse email"
                />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="motDePasse">Mot de passe</label>
              <div className={styles.inputWrapper}>
                <svg viewBox="0 0 24 24" fill="none" className={styles.inputIcon}>
                  <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="motDePasse"
                  value={motDePasse}
                  onChange={(e) => setMotDePasse(e.target.value)}
                  required
                  disabled={loading}
                  className={styles.input}
                  placeholder="Entrez votre mot de passe"
                />
                <button 
                  type="button" 
                  className={styles.eyeBtn}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <svg viewBox="0 0 24 24" fill="none" className={styles.eyeIcon}>
                    {showPassword ? (
                      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    ) : (
                      <path d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    )}
                  </svg>
                </button>
              </div>
            </div>

            <div className={styles.formOptions}>
              <label className={styles.checkboxLabel}>
                <input type="checkbox" className={styles.checkbox} />
                <span className={styles.checkboxText}>Se souvenir de moi</span>
              </label>
              <a href="#" className={styles.forgotLink}>Mot de passe oublié ?</a>
            </div>

            <button type="submit" disabled={loading} className={styles.primaryBtn}>
              {loading ? 'Connexion en cours...' : 'Se connecter'}
            </button>

            <div className={styles.divider}>
              <span>ou</span>
            </div>

            <button type="button" className={styles.secondaryBtn}>
              <svg viewBox="0 0 24 24" fill="none" className={styles.institutionIcon}>
                <path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11m16-11v11M8 14v3m4-3v3m4-3v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Connexion via votre institution
            </button>
          </form>

          <div className={styles.footerText}>
            Vous n'avez pas de compte ? <a href="#">Contactez l'administrateur</a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
