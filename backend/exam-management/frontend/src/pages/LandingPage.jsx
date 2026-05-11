import React from 'react';
import { useNavigate } from 'react-router-dom';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

        :root {
          --bg-main: #0F172A;
          --bg-card: #111827;
          --primary: #2563EB;
          --primary-hover: #1D4ED8;
          --accent: #3B82F6;
          --text-main: #F8FAFC;
          --text-muted: #94A3B8;
          --border-color: rgba(255, 255, 255, 0.08);
          --glass-bg: rgba(30, 41, 59, 0.4);
        }

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        body {
          font-family: 'Inter', sans-serif;
          background-color: var(--bg-main);
          color: var(--text-main);
          line-height: 1.6;
          overflow-x: hidden;
        }

        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 5%;
        }

        .btn-primary {
          background: linear-gradient(135deg, var(--primary), var(--accent));
          color: white;
          height: 44px;
          padding: 0 1.5rem;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 600;
          border: none;
          cursor: pointer;
          transition: all 0.3s ease;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
        }

        .btn-primary:hover {
          box-shadow: 0 6px 20px rgba(37, 99, 235, 0.5);
          transform: translateY(-2px);
        }

        .btn-secondary {
          background: transparent;
          color: var(--text-main);
          height: 44px;
          padding: 0 1.5rem;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 500;
          border: 1px solid rgba(255, 255, 255, 0.15);
          cursor: pointer;
          transition: all 0.2s ease;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .btn-secondary:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.3);
        }

        .section-title {
          font-size: 42px;
          font-weight: 800;
          text-align: center;
          margin-bottom: 1.5rem;
          letter-spacing: -1px;
          color: var(--text-main);
        }

        .section-subtitle {
          text-align: center;
          color: var(--text-muted);
          font-size: 18px;
          max-width: 600px;
          margin: 0 auto 3rem;
          line-height: 1.6;
        }

        /* Navbar */
        .navbar {
          position: fixed;
          top: 0;
          width: 100%;
          height: 70px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 5%;
          z-index: 1000;
          background: rgba(15, 23, 42, 0.9);
          backdrop-filter: blur(16px);
          border-bottom: 1px solid var(--border-color);
        }

        .nav-logo {
          font-size: 22px;
          font-weight: 800;
          letter-spacing: -0.5px;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          color: var(--text-main);
        }

        .nav-logo-icon {
          width: 36px;
          height: 36px;
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.2);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--accent);
          font-weight: bold;
          font-size: 18px;
        }

        .nav-links {
          display: flex;
          gap: 2rem;
        }

        .nav-links a {
          color: var(--text-muted);
          text-decoration: none;
          font-size: 14px;
          font-weight: 500;
          transition: 0.2s;
        }

        .nav-links a:hover {
          color: var(--text-main);
        }

        /* Hero Section */
        .hero {
          padding: 140px 0 80px;
          position: relative;
          text-align: center;
          overflow: hidden;
        }

        .hero-bg {
          position: absolute;
          top: -20%;
          left: 50%;
          transform: translateX(-50%);
          width: 800px;
          height: 800px;
          background: radial-gradient(circle, rgba(37, 99, 235, 0.1) 0%, rgba(15, 23, 42, 0) 60%);
          z-index: -1;
          pointer-events: none;
        }

        .hero-title {
          font-size: 52px;
          font-weight: 800;
          line-height: 1.2;
          letter-spacing: -1.5px;
          margin-bottom: 1.5rem;
          max-width: 800px;
          margin-left: auto;
          margin-right: auto;
          color: var(--text-main);
        }

        .hero-subtitle {
          font-size: 18px;
          color: var(--text-muted);
          max-width: 550px;
          margin: 0 auto 2.5rem;
          line-height: 1.6;
        }

        .hero-cta {
          display: flex;
          gap: 1rem;
          justify-content: center;
          margin-bottom: 4rem;
        }

        .hero-dashboard-preview {
          position: relative;
          max-width: 900px;
          margin: 0 auto;
          background: var(--bg-card);
          border-radius: 20px;
          border: 1px solid var(--border-color);
          box-shadow: 0 20px 40px -12px rgba(0, 0, 0, 0.4);
          overflow: hidden;
          padding: 1.5rem;
        }

        .stats-row {
          display: flex;
          justify-content: space-around;
          gap: 2rem;
          margin-bottom: 2rem;
        }

        .stat-item {
          flex: 1;
          text-align: center;
          padding: 1.25rem;
          background: rgba(37, 99, 235, 0.05);
          border-radius: 16px;
          border: 1px solid var(--border-color);
        }

        .stat-value {
          font-size: 32px;
          font-weight: 800;
          color: var(--accent);
        }

        .stat-label {
          font-size: 14px;
          color: var(--text-muted);
          margin-top: 0.5rem;
        }

        .dashboard-mock {
          width: 100%;
          background: var(--bg-main);
          border-radius: 16px;
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .dash-top {
          display: flex;
          gap: 1rem;
          height: 100px;
        }
        
        .dash-card {
          flex: 1;
          background: var(--bg-card);
          border-radius: 12px;
          border: 1px solid var(--border-color);
          padding: 1rem;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .dash-card .card-label {
          color: var(--text-muted);
          font-size: 12px;
          margin-bottom: 6px;
        }

        .dash-card .card-value {
          font-size: 28px;
          font-weight: 800;
          color: var(--accent);
        }

        .dash-bottom {
          display: flex;
          gap: 1rem;
          height: 200px;
        }

        .dash-chart {
          flex: 2.5;
          background: var(--bg-card);
          border-radius: 12px;
          border: 1px solid var(--border-color);
          display: flex;
          align-items: flex-end;
          padding: 1rem;
          gap: 1rem;
        }

        .dash-side {
          flex: 1;
          background: var(--bg-card);
          border-radius: 12px;
          border: 1px solid var(--border-color);
          padding: 1rem;
        }

        /* Acteurs Section */
        .actors {
          padding: 80px 0;
          background: linear-gradient(180deg, var(--bg-main) 0%, rgba(17, 24, 39, 0.5) 100%);
        }

        .actors-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1.5rem;
        }

        .actor-card {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 16px;
          padding: 1.75rem;
          transition: 0.3s ease;
        }

        .actor-card:hover {
          transform: translateY(-3px);
          border-color: rgba(59, 130, 246, 0.3);
        }

        .actor-icon {
          width: 48px;
          height: 48px;
          border-radius: 14px;
          background: rgba(37, 99, 235, 0.1);
          color: var(--accent);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 22px;
          margin-bottom: 1.5rem;
        }

        .actor-card h3 {
          font-size: 20px;
          font-weight: 700;
          margin-bottom: 1rem;
          color: var(--text-main);
        }

        .actor-card ul {
          list-style: none;
          color: var(--text-muted);
          font-size: 13px;
        }

        .actor-card ul li {
          margin-bottom: 0.6rem;
          display: flex;
          align-items: center;
          gap: 0.6rem;
        }

        .actor-card ul li::before {
          content: '•';
          color: var(--accent);
          font-size: 16px;
        }

        /* Features Section */
        .features {
          padding: 80px 0;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1.5rem;
        }

        .feature-item {
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: 16px;
          padding: 1.75rem;
          transition: 0.3s;
        }

        .feature-item:hover {
          transform: translateY(-3px);
          border-color: rgba(59, 130, 246, 0.3);
        }

        .feature-icon-wrapper {
          margin-bottom: 1rem;
          font-size: 28px;
        }

        .feature-item h3 {
          font-size: 18px;
          margin-bottom: 0.75rem;
          font-weight: 600;
          color: var(--text-main);
        }

        .feature-item p {
          color: var(--text-muted);
          font-size: 14px;
          line-height: 1.5;
        }

        /* Security Section */
        .security {
          padding: 80px 0;
          background: radial-gradient(circle at center, rgba(139, 92, 246, 0.05) 0%, var(--bg-main) 70%);
        }

        .security-content {
          display: flex;
          align-items: center;
          gap: 4rem;
        }

        .sec-text {
          flex: 1;
        }

        .sec-text h2 {
          font-size: 36px;
          font-weight: 800;
          margin-bottom: 1rem;
          color: var(--text-main);
          letter-spacing: -1px;
        }

        .sec-text p {
          color: var(--text-muted);
          margin-bottom: 2rem;
          font-size: 16px;
          line-height: 1.6;
        }

        .sec-list {
          list-style: none;
        }

        .sec-list li {
          margin-bottom: 1rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-weight: 500;
          font-size: 15px;
          color: var(--text-muted);
        }

        .sec-list li::before {
          content: '✓';
          color: var(--accent);
          font-weight: bold;
        }

        .sec-visual {
          flex: 1;
          height: 320px;
          background: var(--bg-card);
          border-radius: 20px;
          border: 1px solid rgba(139, 92, 246, 0.2);
          position: relative;
          overflow: hidden;
        }

        .cyber-line {
          position: absolute;
          width: 200%;
          height: 2px;
          background: linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.6), transparent);
          top: 50%;
          left: -50%;
          animation: scan 4s linear infinite;
        }

        @keyframes scan {
          0% { transform: translateY(-120px); }
          100% { transform: translateY(120px); }
        }

        .terminal {
          padding: 2rem;
          color: #8B5CF6;
          opacity: 0.8;
          font-family: monospace;
          font-size: 12px;
          line-height: 1.8;
        }

        /* Dashboard Preview */
        .dashboard-preview {
          padding: 80px 0;
        }

        .dashboard-img-container {
          background: var(--bg-card);
          border-radius: 20px;
          border: 1px solid var(--border-color);
          padding: 1rem;
        }

        /* Footer - Clean version without ExamSphere */
        .footer {
          border-top: 1px solid var(--border-color);
          padding: 2.5rem 0;
          background: var(--bg-main);
        }

        .footer-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1.5rem;
        }

        .footer-links {
          display: flex;
          gap: 2.5rem;
        }

        .footer-links a {
          color: var(--text-muted);
          text-decoration: none;
          font-size: 13px;
          font-weight: 500;
          transition: 0.2s;
        }

        .footer-links a:hover {
          color: var(--text-main);
        }

        .footer-copyright {
          color: var(--text-muted);
          font-size: 12px;
        }

        /* Responsive */
        @media (max-width: 1024px) {
          .actors-grid { grid-template-columns: repeat(2, 1fr); }
          .features-grid { grid-template-columns: repeat(2, 1fr); }
          .security-content { flex-direction: column; gap: 3rem; }
          .hero-title { font-size: 42px; }
          .section-title { font-size: 36px; }
        }

        @media (max-width: 768px) {
          .nav-links { display: none; }
          .actors-grid { grid-template-columns: 1fr; }
          .features-grid { grid-template-columns: 1fr; }
          .footer-content { flex-direction: column; text-align: center; }
          .footer-links { justify-content: center; flex-wrap: wrap; gap: 1.5rem; }
          .hero-cta { flex-direction: column; align-items: center; }
          .hero-title { font-size: 32px; }
          .stats-row { flex-direction: column; gap: 1rem; }
        }
      `}</style>

      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-logo">
          <div className="nav-logo-icon">E</div>
          ExamSphere
        </div>
        <div className="nav-links">
          <a href="#">Accueil</a>
          <a href="#features">Fonctionnalités</a>
          <a href="#acteurs">Acteurs</a>
          <a href="#securite">Sécurité</a>
        </div>
        <div className="nav-buttons">
          <button className="btn-primary" onClick={() => navigate('/login')}>Commencer</button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg"></div>
        <div className="container">
          <h1 className="hero-title">La plateforme intelligente de gestion des examens universitaires</h1>
          <p className="hero-subtitle">Planification, examens en ligne, surveillance intelligente et gestion académique dans une seule solution.</p>
          <div className="hero-cta">
            <button className="btn-primary" onClick={() => navigate('/login')}>Commencer maintenant</button>
            <button className="btn-secondary">Voir démonstration</button>
          </div>

          <div className="hero-dashboard-preview">
            <div className="stats-row">
              <div className="stat-item">
                <div className="stat-value">98%</div>
                <div className="stat-label">Taux de présence</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">🛡️</div>
                <div className="stat-label">Surveillance Active</div>
              </div>
              <div className="stat-item">
                <div className="stat-value">0</div>
                <div className="stat-label">Conflits détectés</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Acteurs Section */}
      <section id="acteurs" className="actors">
        <div className="container">
          <h2 className="section-title">Acteurs du système</h2>
          <p className="section-subtitle">Des espaces dédiés et sécurisés pour chaque profil utilisateur.</p>

          <div className="actors-grid">
            <div className="actor-card">
              <div className="actor-icon">🎓</div>
              <h3>Étudiant</h3>
              <ul>
                <li>Passer examens en ligne</li>
                <li>Consulter convocations</li>
                <li>Voir emploi du temps</li>
                <li>Soumettre réponses</li>
              </ul>
            </div>
            <div className="actor-card">
              <div className="actor-icon">👨‍🏫</div>
              <h3>Enseignant</h3>
              <ul>
                <li>Créer questions</li>
                <li>Corriger copies</li>
                <li>Publier notes</li>
                <li>Consulter statistiques</li>
              </ul>
            </div>
            <div className="actor-card">
              <div className="actor-icon">🛡️</div>
              <h3>Administrateur</h3>
              <ul>
                <li>Gérer utilisateurs</li>
                <li>Gérer filières et matières</li>
                <li>Statistiques globales</li>
                <li>Superviser la plateforme</li>
              </ul>
            </div>
            <div className="actor-card">
              <div className="actor-icon">📋</div>
              <h3>Responsable</h3>
              <ul>
                <li>Générer planning</li>
                <li>Créer examens</li>
                <li>Détecter conflits</li>
                <li>Valider planning</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features">
        <div className="container">
          <h2 className="section-title">Fonctionnalités premium</h2>
          <p className="section-subtitle">Une suite d'outils performants pour moderniser votre gestion académique.</p>

          <div className="features-grid">
            <div className="feature-item">
              <div className="feature-icon-wrapper">⚙️</div>
              <h3>Gestion intelligente</h3>
              <p>Algorithmes avancés pour l'optimisation des créneaux et des salles d'examen.</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon-wrapper">⚠️</div>
              <h3>Détection de conflits</h3>
              <p>Alertes automatiques en cas de superposition d'horaires pour un même étudiant.</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon-wrapper">👁️</div>
              <h3>Surveillance anti-triche</h3>
              <p>Score de suspicion en temps réel basé sur les changements d'onglets et déconnexions.</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon-wrapper">📧</div>
              <h3>Notifications email</h3>
              <p>Envoi de convocations et de rappels automatisés à toutes les parties prenantes.</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon-wrapper">📊</div>
              <h3>Statistiques live</h3>
              <p>Tableaux de bord analytiques détaillés pour les responsables et administrateurs.</p>
            </div>
            <div className="feature-item">
              <div className="feature-icon-wrapper">🔐</div>
              <h3>Sécurité JWT</h3>
              <p>Authentification robuste et gestion des rôles stricte pour protéger les données.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section id="securite" className="security">
        <div className="container security-content">
          <div className="sec-text">
            <h2>Sécurité & Intégrité</h2>
            <p>Notre architecture garantit la confidentialité des sujets d'examen et l'authenticité des résultats grâce à des protocoles de surveillance avancés.</p>
            <ul className="sec-list">
              <li>Détection d'activité suspecte</li>
              <li>Contrôle strict des sessions d'examen</li>
              <li>Surveillance en temps réel des étudiants</li>
              <li>Protection des données universitaires (RGPD)</li>
            </ul>
          </div>
          <div className="sec-visual">
            <div className="cyber-line"></div>
            <div className="terminal">
              [SYS] SECURE_CONNECTION_ESTABLISHED<br />
              [SYS] JWT_TOKEN_VALIDATED<br />
              [MONITOR] SESSION_TRACKING_ACTIVE<br />
              [AI] ANTI_CHEAT_ALGORITHM_RUNNING...<br />
              <br />
              &gt; STATUS: SECURE 🟢
            </div>
          </div>
        </div>
      </section>

      {/* Footer - Clean version without ExamSphere */}
      <footer className="footer">
        <div className="container footer-content">
          <div className="footer-links">
            <a href="#">Confidentialité</a>
            <a href="#">Conditions d'utilisation</a>
            <a href="#">Support</a>
            <a href="#">Contact</a>
          </div>
          <div className="footer-copyright">© 2026 ExamSphere. Tous droits réservés.</div>
        </div>
      </footer>
    </>
  );
};

export default LandingPage;