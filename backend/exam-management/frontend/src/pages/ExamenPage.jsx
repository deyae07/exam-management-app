import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import styles from './ExamenPage.module.css';

const ExamenPage = () => {
  const { examenId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [examen, setExamen] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const sessionRef = useRef(null);

  // Keep a ref to the latest session state to avoid stale closure in event listeners
  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  useEffect(() => {
    const initExamen = async () => {
      try {
        setLoading(true);
        // GET /examens/{examenId}
        const exRes = await api.get(`/examens/${examenId}`);
        setExamen(exRes.data);
        
        // POST /sessions/demarrer?utilisateurId=...&examenId=...
        const sessRes = await api.post(`/sessions/demarrer?utilisateurId=${user.id}&examenId=${examenId}`);
        setSession(sessRes.data);
      } catch (err) {
        console.error(err);
        setError("Erreur lors de l'initialisation de l'examen.");
      } finally {
        setLoading(false);
      }
    };
    if (examenId && user?.id) {
      initExamen();
    }
  }, [examenId, user?.id]);

  useEffect(() => {
    const logEvent = async (typeEvenement) => {
      const currentSession = sessionRef.current;
      if (currentSession && currentSession.statut !== 'TERMINE') {
        try {
          const res = await api.post(`/sessions/${currentSession.id}/evenement?typeEvenement=${typeEvenement}`);
          setSession(res.data);
        } catch (err) {
          console.error("Erreur lors de l'enregistrement de l'événement:", err);
        }
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        logEvent('CHANGEMENT_ONGLET');
      }
    };

    const handleWindowBlur = () => {
      logEvent('DECONNEXION');
    };

    const handleBeforeUnload = (e) => {
      logEvent('TENTATIVE_QUITTER');
      e.preventDefault();
      e.returnValue = ''; // Browsers require this to show a confirmation dialog
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  const handleTerminer = async () => {
    if (sessionRef.current) {
      try {
        setLoading(true);
        await api.post(`/sessions/${sessionRef.current.id}/terminer`);
        navigate('/login');
      } catch (err) {
        console.error(err);
        setError("Erreur lors de la soumission de l'examen.");
        setLoading(false);
      }
    }
  };

  if (loading && !examen) return <div className={styles.container}>Chargement de l'examen...</div>;
  if (error) return <div className={styles.container}><div className={styles.alertBanner}>{error}</div></div>;

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        {session?.flagSuspect && (
          <div className={styles.alertBanner}>
            ⚠️ Activité suspecte détectée ! Votre session a été signalée à l'administrateur.
          </div>
        )}
        
        <div className={styles.header}>
          <h1 className={styles.title}>{examen?.titre}</h1>
          <div className={styles.userInfo}>
            Étudiant: {user?.prenom} {user?.nom}
          </div>
        </div>

        <div className={styles.details}>
          <div className={styles.detailItem}>
            <strong>Date:</strong> {examen?.dateExamen}
          </div>
          <div className={styles.detailItem}>
            <strong>Heure de début:</strong> {examen?.heureDebut}
          </div>
          <div className={styles.detailItem}>
            <strong>Durée:</strong> {examen?.duree} minutes
          </div>
        </div>

        <div className={styles.liveScore}>
          <strong>Score de suspicion en direct:</strong> 
          <span className={session?.flagSuspect ? styles.scoreDanger : styles.scoreNormal}>
            {session?.scoreSuspicion || 0}
          </span>
        </div>

        <div className={styles.actions}>
          <button 
            className={styles.button} 
            onClick={handleTerminer}
            disabled={loading}
          >
            {loading ? 'Soumission...' : "Terminer l'examen"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExamenPage;
