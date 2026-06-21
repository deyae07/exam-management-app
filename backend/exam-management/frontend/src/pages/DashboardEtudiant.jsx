import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import styles from './DashboardEtudiant.module.css';
import NotificationBell from '../components/NotificationBell';

const STATUS_LABELS = {
  EN_ATTENTE: { label: 'En attente', className: styles.badgeAttente },
  EN_COURS: { label: 'En cours', className: styles.badgeCours },
  TERMINEE: { label: 'Terminé', className: styles.badgeTermine },
};

const DashboardEtudiant = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('examens');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const [examens, setExamens] = useState([]);
  const [resultats, setResultats] = useState([]);

  const [passageMode, setPassageMode] = useState(false);
  const [selectedExamen, setSelectedExamen] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [reponses, setReponses] = useState({});
  const [session, setSession] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const timerRef = useRef(null);
  const sessionRef = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadExamens = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/examens/mes-examens/etudiant');
      setExamens(Array.isArray(res.data) ? res.data : []);
    } catch {
      showToast('Erreur lors du chargement des examens.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  const loadResultats = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/copies/mes-resultats');
      setResultats(Array.isArray(res.data) ? res.data : []);
    } catch {
      showToast('Erreur lors du chargement des résultats.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (activeTab === 'examens') loadExamens();
    else if (activeTab === 'resultats') loadResultats();
  }, [activeTab, loadExamens, loadResultats]);

  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  const logEvent = useCallback(async (typeEvenement) => {
    const currentSession = sessionRef.current;
    if (currentSession && currentSession.statut !== 'TERMINE') {
      try {
        const res = await api.post(
          `/sessions/${currentSession.id}/evenement?typeEvenement=${typeEvenement}`
        );
        setSession(res.data);
      } catch (err) {
        console.error('Erreur événement session:', err);
      }
    }
  }, []);

  useEffect(() => {
    if (!passageMode) return undefined;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') logEvent('CHANGEMENT_ONGLET');
    };
    const handleBlur = () => logEvent('DECONNEXION');
    const handleBeforeUnload = (e) => {
      logEvent('TENTATIVE_QUITTER');
      e.preventDefault();
      e.returnValue = '';
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [passageMode, logEvent]);

  const soumettreCopie = useCallback(async () => {
    if (!selectedExamen || submitting) return;
    setSubmitting(true);
    try {
      const reponsesList = questions.map((q) => ({
        questionId: q.id,
        reponseChoisieId: q.type === 'QCM' ? reponses[q.id] : null,
        texteLibre: q.type === 'REPONSE_COURTE' ? (reponses[q.id] || '') : null,
      }));

      await api.post('/copies/soumettre', {
        examenId: selectedExamen.id,
        reponses: reponsesList,
      });

      setSubmitted(true);
      showToast('Copie soumise avec succès !');
      if (timerRef.current) clearInterval(timerRef.current);
    } catch (err) {
      const msg = err.response?.data?.message || 'Erreur lors de la soumission.';
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  }, [selectedExamen, submitting, questions, reponses, showToast]);

  const soumettreRef = useRef(soumettreCopie);
  useEffect(() => { soumettreRef.current = soumettreCopie; }, [soumettreCopie]);

  useEffect(() => {
    if (!passageMode || submitted) return undefined;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          soumettreRef.current();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [passageMode, submitted]);

  const handlePasserExamen = async (examen) => {
    setLoading(true);
    try {
      const sessRes = await api.post(
        `/sessions/demarrer?utilisateurId=${user.id}&examenId=${examen.id}`
      );
      setSession(sessRes.data);

      const qRes = await api.get(`/questions/examen/${examen.id}/passer`);
      const qs = Array.isArray(qRes.data) ? qRes.data : [];

      setSelectedExamen(examen);
      setQuestions(qs);
      setReponses({});
      setTimeLeft(examen.duree * 60);
      setSubmitted(false);
      setPassageMode(true);
      setActiveTab('passage');
    } catch (err) {
      const msg = err.response?.data?.message || "Impossible de démarrer l'examen.";
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRetourDashboard = () => {
    setPassageMode(false);
    setSelectedExamen(null);
    setQuestions([]);
    setReponses({});
    setSession(null);
    setSubmitted(false);
    setActiveTab('examens');
    loadExamens();
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getBadgeInfo = (ex) => {
    if (ex.statutSession === 'TERMINE') {
      if (ex.copieSoumise) return { label: 'Déjà soumis', className: styles.badgeBlue || 'bg-blue-500/20 text-blue-400 border border-blue-500/30' };
      return { label: 'Terminé', className: styles.badgeTermine };
    }
    
    if (ex.statutSession === 'ACCESSIBLE') {
      return { label: 'En cours', className: styles.badgeCours };
    }

    // BLOQUE
    const todayStr = new Date().toISOString().split('T')[0];
    if (ex.dateExamen === todayStr) {
      return { label: "En attente d'ouverture", className: styles.badgeAttente };
    }
    return { label: `Planifié — ${ex.dateExamen} à ${ex.heureDebut}`, className: styles.badgeTermine };
  };

  const renderExamens = () => (
    <div className={styles.card}>
      <h2 className={styles.cardTitle}>Mes examens</h2>
      {loading ? (
        <div className={styles.loading}>Chargement...</div>
      ) : examens.length === 0 ? (
        <div className={styles.empty}>Aucun examen disponible pour votre filière et semestre.</div>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Examen</th>
              <th>Matière</th>
              <th>Date</th>
              <th>Heure</th>
              <th>Durée</th>
              <th>Session</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {examens.map((ex) => {
              const badge = getBadgeInfo(ex);
              const isAccessible = ex.statutSession === 'ACCESSIBLE';
              const isTermine = ex.statutSession === 'TERMINE';
              const isBloque = ex.statutSession === 'BLOQUE';

              return (
                <tr key={ex.id} className={isBloque ? styles.rowDisabled : ''}>
                  <td>{ex.titre}</td>
                  <td>{ex.matiereNom}</td>
                  <td>{ex.dateExamen}</td>
                  <td>{ex.heureDebut}</td>
                  <td>{ex.duree} min</td>
                  <td>
                    <span className={`${styles.badge} ${badge.className}`}>
                      {badge.label}
                    </span>
                  </td>
                  <td>
                    {isAccessible && (
                      <button
                        className={`${styles.btn} ${styles.btnPrimary}`}
                        disabled={loading}
                        onClick={() => handlePasserExamen(ex)}
                      >
                        Passer l'examen
                      </button>
                    )}
                    {isTermine && (
                      <span className={`${styles.badge} ${styles.badgeTermine}`}>
                        {ex.copieSoumise ? 'Déjà soumis' : 'Terminé'}
                      </span>
                    )}
                    {isBloque && <span className={styles.badge}>—</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );

  const renderPassage = () => {
    if (submitted) {
      return (
        <div className={`${styles.card} ${styles.confirmation}`}>
          <div className={styles.confirmationIcon}>✅</div>
          <h2 className={styles.cardTitle}>Copie soumise avec succès</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            Votre copie a été enregistrée. Les questions à réponse courte seront corrigées par votre enseignant.
          </p>
          <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={handleRetourDashboard}>
            Retour au dashboard
          </button>
        </div>
      );
    }

    return (
      <div className={styles.examPassage}>
        <div className={styles.pageHeader}>
          <h2 className={styles.pageTitle}>{selectedExamen?.titre}</h2>
          <p className={styles.pageSubtitle}>
            {selectedExamen?.matiereNom} — Durée : {selectedExamen?.duree} minutes
          </p>
        </div>

        <div className={`${styles.timer} ${timeLeft <= 300 ? styles.timerDanger : ''}`}>
          <span>Temps restant</span>
          <span>{formatTime(timeLeft)}</span>
        </div>

        {session?.flagSuspect && (
          <div className={styles.card} style={{ borderColor: 'rgba(239,68,68,0.3)', marginBottom: '1rem' }}>
            ⚠️ Activité suspecte détectée. Votre session a été signalée.
          </div>
        )}

        {questions.map((q, idx) => (
          <div key={q.id} className={styles.questionBlock}>
            <div className={styles.questionTitle}>
              Question {idx + 1} — {q.contenu}
            </div>
            <div className={styles.questionMeta}>
              Type : {q.type === 'QCM' ? 'QCM' : 'Réponse courte'} — {q.note} pt(s)
            </div>

            {q.type === 'QCM' ? (
              <div className={styles.radioGroup}>
                {(q.reponses || []).map((r) => (
                  <label key={r.id} className={styles.radioLabel}>
                    <input
                      type="radio"
                      name={`question-${q.id}`}
                      value={r.id}
                      checked={reponses[q.id] === r.id}
                      onChange={() => setReponses((prev) => ({ ...prev, [q.id]: r.id }))}
                    />
                    {r.contenu}
                  </label>
                ))}
              </div>
            ) : (
              <textarea
                className={styles.textarea}
                placeholder="Saisissez votre réponse..."
                value={reponses[q.id] || ''}
                onChange={(e) => setReponses((prev) => ({ ...prev, [q.id]: e.target.value }))}
              />
            )}
          </div>
        ))}

        <div className={styles.actions}>
          <button
            className={`${styles.btn} ${styles.btnPrimary}`}
            onClick={soumettreCopie}
            disabled={submitting}
          >
            {submitting ? 'Soumission...' : 'Soumettre la copie'}
          </button>
          <button
            className={`${styles.btn} ${styles.btnSecondary}`}
            onClick={handleRetourDashboard}
            disabled={submitting}
          >
            Annuler
          </button>
        </div>
      </div>
    );
  };

  const renderResultats = () => (
    <div className={styles.card}>
      <h2 className={styles.cardTitle}>Mes résultats</h2>
      {loading ? (
        <div className={styles.loading}>Chargement...</div>
      ) : resultats.length === 0 ? (
        <div className={styles.empty}>Aucun résultat disponible pour le moment.</div>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Examen</th>
              <th>Matière</th>
              <th>Note</th>
              <th>Commentaire enseignant</th>
              <th>Date soumission</th>
            </tr>
          </thead>
          <tbody>
            {resultats.map((r) => (
              <tr key={r.id}>
                <td>{r.examenTitre}</td>
                <td>{r.matiereNom}</td>
                <td>
                  {r.corrigee ? (
                    <strong>{r.note}/20</strong>
                  ) : (
                    <span className={`${styles.badge} ${styles.badgeAttente}`}>
                      En attente de correction
                    </span>
                  )}
                </td>
                <td>{r.corrigee ? (r.commentaire || '—') : '—'}</td>
                <td>{r.dateSoumission}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <div className={styles.logo}>
            <div className={styles.logoIcon}>📚</div>
            ExamSphere
          </div>
        </div>
        <nav className={styles.navMenu}>
          <button
            className={`${styles.navItem} ${activeTab === 'examens' ? styles.navItemActive : ''}`}
            onClick={() => { setPassageMode(false); setActiveTab('examens'); }}
          >
            Mes examens
          </button>
          <button
            className={`${styles.navItem} ${activeTab === 'resultats' ? styles.navItemActive : ''}`}
            onClick={() => { setPassageMode(false); setActiveTab('resultats'); }}
          >
            Mes résultats
          </button>
        </nav>
        <div className={styles.sidebarFooter}>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            {user?.prenom} {user?.nom}
          </p>
          <button className={styles.logoutBtn} onClick={handleLogout}>
            Déconnexion
          </button>
        </div>
      </aside>

      <main className={styles.main}>
        <div className={styles.pageHeader} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className={styles.pageTitle}>Espace Étudiant</h1>
            <p className={styles.pageSubtitle}>Bienvenue, {user?.prenom} {user?.nom}</p>
          </div>
          <NotificationBell />
        </div>

        {passageMode ? renderPassage() : (
          <>
            {activeTab === 'examens' && renderExamens()}
            {activeTab === 'resultats' && renderResultats()}
          </>
        )}
      </main>

      {toast && (
        <div className={`${styles.toast} ${toast.type === 'error' ? styles.toastError : styles.toastSuccess}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
};

export default DashboardEtudiant;
