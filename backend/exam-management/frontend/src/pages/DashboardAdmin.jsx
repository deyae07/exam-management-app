import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import AdminUsers from './AdminUsers';
import AdminFilieres from './AdminFilieres';
import styles from './DashboardAdmin.module.css';
import AdminMatieres from "./AdminMatieres.jsx";
import AdminSurveillance from './AdminSurveillance';


const DashboardAdmin = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sessions, setSessions] = useState([]);
  const [examens, setExamens] = useState([]);
  const [stats, setStats] = useState({
    utilisateurs: 0,
    examensProgrammes: 0,
    examensTermines: 0,
    filieres: 0,
    planning: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Exécuter toutes les requêtes en parallèle
        const [resSessions, resUtils, resExamens, resFilieres,resMatieres] = await Promise.all([
          api.get('/sessions/suspectes'),
          api.get('/utilisateurs'),
          api.get('/examens'),
          api.get('/filieres'),
          api.get('/matieres')
        ]);

        // 1. Sessions suspectes
        const sessionsData = Array.isArray(resSessions.data)
            ? resSessions.data
            : [];

        const sortedSessions = sessionsData.sort(
            (a, b) => b.scoreSuspicion - a.scoreSuspicion
        );

        setSessions(sortedSessions);

        // 2. Statistiques et Planning
        const now = new Date();
        const rawExamens = Array.isArray(resExamens.data)
            ? resExamens.data
            : [];

        setExamens(rawExamens);

        const programmes = rawExamens.filter(e => {
          if (e.statut === 'TERMINE') return false;
          const examDateTime = new Date(`${e.dateExamen}T${e.heureDebut || '00:00'}`);
          const durationMs = (e.duree || 0) * 60000;
          return new Date(examDateTime.getTime() + durationMs) >= now;
        });
        const termines = rawExamens.filter(e => {
          if (e.statut === 'TERMINE') return true;
          const examDateTime = new Date(`${e.dateExamen}T${e.heureDebut || '00:00'}`);
          const durationMs = (e.duree || 0) * 60000;
          return new Date(examDateTime.getTime() + durationMs) < now;
        });

        // Trier les examens à venir par date croissante
        const planning = programmes
          .sort((a, b) => new Date(a.dateExamen) - new Date(b.dateExamen))
          .slice(0, 4); // Prendre les 4 prochains examens

        const usersArray = Array.isArray(resUtils.data) ? resUtils.data : [];
        const filieresArray = Array.isArray(resFilieres.data) ? resFilieres.data : [];

        setStats({
          utilisateurs: usersArray.filter(u => u.active).length,
          examensProgrammes: programmes.length,
          examensTermines: termines.length,
          filieres: filieresArray.filter(f => f.active).length,
          planning: planning
        });

      } catch (err) {
        console.error(err);
        setError("Erreur lors du chargement des données. Veuillez vérifier la connexion au serveur.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const detectConflicts = (examsList) => {
    const list = [];
    const scheduledExams = examsList.filter(e => e.dateExamen && e.heureDebut);

    for (let i = 0; i < scheduledExams.length; i++) {
      for (let j = i + 1; j < scheduledExams.length; j++) {
        const a = scheduledExams[i];
        const b = scheduledExams[j];

        if (a.filiere?.id === b.filiere?.id) {
          const dateA = new Date(a.dateExamen);
          const dateB = new Date(b.dateExamen);
          dateA.setHours(12, 0, 0, 0);
          dateB.setHours(12, 0, 0, 0);
          const diffTime = Math.abs(dateB - dateA);
          const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

          if (diffDays === 0) {
            const timeToMin = (tStr) => {
              if (!tStr) return 0;
              const parts = tStr.split(':');
              return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
            };

            const startA = timeToMin(a.heureDebut);
            const endA = startA + a.duree;
            const startB = timeToMin(b.heureDebut);
            const endB = startB + b.duree;

            if (startA < endB && startB < endA) {
              list.push({
                id: `${a.id}-${b.id}-overlap`,
                examA: a,
                examB: b,
                message: `Double emploi : "${a.titre}" (${a.heureDebut.substring(0,5)}) et "${b.titre}" (${b.heureDebut.substring(0,5)}) programmés le ${a.dateExamen} pour la filière ${a.filiere?.nom || 'N/A'}.`
              });
            } else {
              list.push({
                id: `${a.id}-${b.id}-sameday`,
                examA: a,
                examB: b,
                message: `Pas de 2 examens le même jour : "${a.titre}" et "${b.titre}" programmés le ${a.dateExamen} pour la filière ${a.filiere?.nom || 'N/A'}.`
              });
            }
          } else if (diffDays < 2) {
            list.push({
              id: `${a.id}-${b.id}-delay`,
              examA: a,
              examB: b,
              message: `Délai minimum de 2 jours non respecté entre "${a.titre}" (${a.dateExamen}) et "${b.titre}" (${b.dateExamen}) pour la filière ${a.filiere?.nom || 'N/A'}.`
            });
          }
        }
      }
    }
    return list;
  };

  const conflicts = detectConflicts(examens);

  const getStatusBadgeClass = (statut) => {
    switch (statut) {
      case 'SUSPECT': return styles.statusSuspect;
      case 'EN_COURS': return styles.statusWarning;
      case 'TERMINE': return styles.statusSuccess;
      default: return styles.statusSuccess;
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (loading) return <div className={styles.loadingState}>Chargement de l'interface SaaS...</div>;

  const currentDate = new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className={styles.layout}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <div className={styles.logo}>
            <div className={styles.logoIcon}>
              <svg viewBox="0 0 24 24" fill="none" width="20" height="20">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            ExamSphere
          </div>
        </div>

        <nav className={styles.navMenu}>
          <a className={`${styles.navItem} ${activeTab === 'dashboard' ? styles.active : ''}`} onClick={() => setActiveTab('dashboard')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
            Dashboard
          </a>
          <a className={`${styles.navItem} ${activeTab === 'utilisateurs' ? styles.active : ''}`} onClick={() => setActiveTab('utilisateurs')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
            Utilisateurs
          </a>

          <a className={styles.navItem} onClick={() => setActiveTab('matieres')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>
            Matières
          </a>
          <a className={styles.navItem} onClick={() => setActiveTab('filieres')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
            Filières
          </a>
          <a className={styles.navItem} onClick={() => setActiveTab('surveillance')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
              <path d="M12 8v4"></path>
              <path d="M12 16h.01"></path>
            </svg>
            Surveillance
          </a>
          <a className={styles.navItem} onClick={() => setActiveTab('parametres')}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
            Paramètres
          </a>
        </nav>

        <div className={styles.adminProfileCard}>
          <div className={styles.adminInfo}>
            <div className={styles.adminAvatar}>{user?.prenom?.charAt(0) || 'A'}</div>
            <div className={styles.adminDetails}>
              <span className={styles.adminName}>{user?.nom} {user?.prenom}</span>
              <span className={styles.adminRole}>Administrateur</span>
            </div>
          </div>
          <button className={styles.logoutIconButton} onClick={handleLogout} title="Déconnexion">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={styles.main}>
        {/* Topbar */}
        <header className={styles.topbar}>
          <div className={styles.searchBar}>
            <svg viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" width="18" height="18"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input type="text" placeholder="Rechercher..." />
          </div>

          <div className={styles.topbarRight}>
            <div className={styles.dateDisplay}>{currentDate}</div>
            <div className={styles.iconBtn}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
              <span className={styles.badge}></span>
            </div>
            <div className={styles.avatar}>
              {user?.prenom?.charAt(0) || 'A'}
            </div>
          </div>
        </header>

        {/* Content Area */}
        {activeTab === 'dashboard' ? (
          <div className={styles.content}>
            {error && <div className={styles.errorState}>{error}</div>}

            <div className={styles.sectionTitle}>Aperçu Global</div>

            {/* Stats Cards */}
            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <div className={styles.statHeader}>
                  <div>
                    <div className={styles.statLabel}>Utilisateurs Actifs</div>
                    <div className={styles.statValue}>{stats.utilisateurs}</div>
                  </div>
                  <div className={`${styles.statIcon} ${styles.blue}`}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="24" height="24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                  </div>
                </div>
                <svg className={styles.statChart} viewBox="0 0 100 30" preserveAspectRatio="none">
                  <path d="M0,30 L0,20 Q20,5 40,25 T80,10 T100,20 L100,30 Z" fill="rgba(59, 130, 246, 0.2)" />
                  <path d="M0,20 Q20,5 40,25 T80,10 T100,20" fill="none" stroke="#3B82F6" strokeWidth="2" />
                </svg>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statHeader}>
                  <div>
                    <div className={styles.statLabel}>Examens Programmés</div>
                    <div className={styles.statValue}>{stats.examensProgrammes}</div>
                  </div>
                  <div className={`${styles.statIcon} ${styles.purple}`}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="24" height="24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                  </div>
                </div>
                <svg className={styles.statChart} viewBox="0 0 100 30" preserveAspectRatio="none">
                  <path d="M0,30 L0,15 Q25,25 50,10 T100,15 L100,30 Z" fill="rgba(139, 92, 246, 0.2)" />
                  <path d="M0,15 Q25,25 50,10 T100,15" fill="none" stroke="#8B5CF6" strokeWidth="2" />
                </svg>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statHeader}>
                  <div>
                    <div className={styles.statLabel}>Filières Actives</div>
                    <div className={styles.statValue}>{stats.filieres}</div>
                  </div>
                  <div className={`${styles.statIcon} ${styles.orange}`}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="24" height="24"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>
                  </div>
                </div>
                <svg className={styles.statChart} viewBox="0 0 100 30" preserveAspectRatio="none">
                  <path d="M0,30 L0,25 Q30,5 60,15 T100,5 L100,30 Z" fill="rgba(245, 158, 11, 0.2)" />
                  <path d="M0,25 Q30,5 60,15 T100,5" fill="none" stroke="#F59E0B" strokeWidth="2" />
                </svg>
              </div>

              <div className={styles.statCard}>
                <div className={styles.statHeader}>
                  <div>
                    <div className={styles.statLabel}>Examens Terminés</div>
                    <div className={styles.statValue}>{stats.examensTermines}</div>
                  </div>
                  <div className={`${styles.statIcon} ${styles.green}`}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="24" height="24"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                  </div>
                </div>
                <svg className={styles.statChart} viewBox="0 0 100 30" preserveAspectRatio="none">
                  <path d="M0,30 L0,10 Q20,20 40,5 T80,25 T100,10 L100,30 Z" fill="rgba(16, 185, 129, 0.2)" />
                  <path d="M0,10 Q20,20 40,5 T80,25 T100,10" fill="none" stroke="#10B981" strokeWidth="2" />
                </svg>
              </div>
            </div>

            {/* Analytics & Planning Row */}
            <div className={styles.middleGrid}>
              <div className={styles.analyticsCard}>
                <h3 className={styles.sectionTitle}>Activité Plateforme</h3>
                <div className={styles.chartPlaceholder}>
                  {[40, 60, 45, 80, 55, 90, 70, 65, 85, 50, 75, 100].map((h, i) => (
                    <div key={i} style={{ flex: 1, height: `${h}%`, background: 'var(--primary)', backgroundColor: '#3B82F6', borderRadius: '4px 4px 0 0', opacity: 0.8 }}></div>
                  ))}
                </div>
              </div>

              <div className={styles.planningCard}>
                <h3 className={styles.sectionTitle}>Planning Examens</h3>

                {stats.planning.length > 0 ? (
                  stats.planning.map(exam => {
                    const d = new Date(exam.dateExamen);
                    return (
                      <div key={exam.id} className={styles.planItem}>
                        <div className={styles.planDate}>
                          <span className={styles.planDay}>{d.getDate()}</span>
                          <span className={styles.planMonth}>{d.toLocaleString('fr-FR', { month: 'short' })}</span>
                        </div>
                        <div className={styles.planDetails}>
                          <h4>{exam.titre}</h4>
                          <p>{exam.heureDebut} • {exam.duree} minutes</p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div style={{ color: '#94A3B8', textAlign: 'center', marginTop: '3rem' }}>
                    Aucun examen programmé.
                  </div>
                )}
              </div>
            </div>

            {/* Real-time Conflict Diagnostics */}
            <div className={styles.dashboardCard}>
              <h3 className={styles.cardTitle}>🔍 Diagnostics de Conflits d'Horaires</h3>
              <div className={styles.alertList}>
                {conflicts.length === 0 ? (
                  <div className={styles.emptyAlerts}>
                    🛡️ Aucun conflit de planification détecté sur les examens programmés !
                  </div>
                ) : (
                  conflicts.map(conf => {
                    let title = "Conflit de planification";
                    if (conf.id.endsWith("-overlap")) title = "Double emploi / Chevauchement";
                    else if (conf.id.endsWith("-sameday")) title = "Deux examens le même jour";
                    else if (conf.id.endsWith("-delay")) title = "Délai de 2 jours non respecté";

                    return (
                      <div key={conf.id} className={styles.alertItem}>
                        <span className={styles.alertIcon}>⚠️</span>
                        <div className={styles.alertContent}>
                          <span className={styles.alertTitle}>{title}</span>
                          <span className={styles.alertDesc}>{conf.message}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Suspicious Sessions Table (Utilisateurs récents) */}
            <div className={styles.tableCard}>
              <div className={styles.tableHeader}>
                <h3 className={styles.sectionTitle} style={{ marginBottom: 0 }}>Surveillance : Sessions Suspectes</h3>
                <button className={styles.actionBtn}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                </button>
              </div>

              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Étudiant / Email</th>
                    <th>Examen</th>
                    <th>Score Suspicion</th>
                    <th>Statut</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.map(s => (
                    <tr key={s.id}>
                      <td>
                        <div className={styles.userCell}>
                          <div className={styles.userAvatar}>
                            {s.utilisateur?.prenom?.charAt(0)}{s.utilisateur?.nom?.charAt(0)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600 }}>{s.utilisateur?.nom} {s.utilisateur?.prenom}</div>
                            <div style={{ fontSize: '0.8rem', color: '#94A3B8' }}>{s.utilisateur?.email || 'email@universite.edu'}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ fontWeight: 500 }}>{s.examen?.titre}</td>
                      <td>
                        <span style={{ color: s.scoreSuspicion > 50 ? '#ef4444' : '#f59e0b', fontWeight: 'bold' }}>
                          {s.scoreSuspicion}
                        </span>
                      </td>
                      <td>
                        <span className={`${styles.statusBadge} ${getStatusBadgeClass(s.statut)}`}>
                          {s.statut}
                        </span>
                      </td>
                      <td>
                        <button className={styles.actionBtn} title="Voir détails">
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {sessions.length === 0 && (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: '#64748B' }}>
                        Aucune activité suspecte détectée pour le moment.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>
        ) : activeTab === 'utilisateurs' ? (
          <div className={styles.content}>
            <AdminUsers />
          </div>
        ) : activeTab === 'filieres' ? (
          <div className={styles.content}>
            <AdminFilieres />
          </div>
        ) : activeTab === 'matieres' ? (
            <div className={styles.content}>
              <AdminMatieres />
            </div>
        ) : activeTab === 'surveillance' ? (
            <div className={styles.content}>
              <AdminSurveillance />
            </div>
        ) : (
          <div className={styles.content}>
            <div style={{ textAlign: 'center', color: '#64748b', marginTop: '10rem', fontSize: '1.2rem' }}>
              Section en construction...
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default DashboardAdmin;
