import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import styles from './DashboardResponsable.module.css';

const DashboardResponsable = () => {
  const { user, logout } = useAuth();
  
  // Navigation Tabs: 'overview', 'examens', 'matieres', 'semestres'
  const [activeTab, setActiveTab] = useState('overview');
  
  // Lists from Backend
  const [examens, setExamens] = useState([]);
  const [matieres, setMatieres] = useState([]);
  const [semestres, setSemestres] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [plannings, setPlannings] = useState([]);
  
  // UI states
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [enseignants, setEnseignants] = useState([]);
  
  // Auto-generation form states
  const [anneeUniv, setAnneeUniv] = useState('2025/2026');
  const [dateDebut, setDateDebut] = useState('');
  const [dateFin, setDateFin] = useState('');
  const [generating, setGenerating] = useState(false);

  // Modals visibility
  const [showExamenModal, setShowExamenModal] = useState(false);
  const [showMatiereModal, setShowMatiereModal] = useState(false);
  const [showSemestreModal, setShowSemestreModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);

  // Modal editing targets (null for create)
  const [editExamen, setEditExamen] = useState(null);
  const [editMatiere, setEditMatiere] = useState(null);
  const [editSemestre, setEditSemestre] = useState(null);
  const [assignForm, setAssignForm] = useState({ examenId: '', enseignantId: '' });

  // Modal form states
  const [examenForm, setExamenForm] = useState({
    titre: '',
    dateExamen: '',
    heureDebut: '',
    duree: 90,
    statut: 'PLANIFIE',
    filiereId: '',
    matiereId: '',
    semestreId: ''
  });

  const [matiereForm, setMatiereForm] = useState({
    nom: '',
    code: '',
    coefficient: 1.5,
    filiereId: '',
    semestreId: ''
  });

  const [semestreForm, setSemestreForm] = useState({
    nom: '',
    filiereId: ''
  });

  // Search terms for each management tab
  const [examSearch, setExamSearch] = useState('');
  const [subjectSearch, setSubjectSearch] = useState('');
  const [semesterSearch, setSemesterSearch] = useState('');

  // Fetch all initial data
  const fetchData = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const [resEx, resMat, resSem, resFil, resPlan, resUtil] = await Promise.all([
        api.get('/examens'),
        api.get('/matieres'),
        api.get('/semestres'),
        api.get('/filieres'),
        api.get('/plannings'),
        api.get('/utilisateurs')
      ]);
      
      const toArray = (d) => Array.isArray(d) ? d : d?.content || d?.data || [];
      
      setExamens(toArray(resEx.data));
      setMatieres(toArray(resMat.data));
      setSemestres(toArray(resSem.data));
      setFilieres(toArray(resFil.data));
      setPlannings(toArray(resPlan.data));
      const users = toArray(resUtil.data);
      setEnseignants(users.filter(u => u.role === 'ENSEIGNANT' && u.active));
    } catch (err) {
      console.error(err);
      setErrorMsg('Erreur lors du chargement des données. Veuillez réessayer.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Clear messages after 5 seconds
  useEffect(() => {
    if (successMsg || errorMsg) {
      const timer = setTimeout(() => {
        setSuccessMsg('');
        if (activeTab === 'overview') setErrorMsg('');
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [successMsg, errorMsg]);

  // Dynamic Client-side Overlapping Conflict Detection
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
            // Même jour : vérifier si les horaires se chevauchent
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

  // ─── PLANNING ACTIONS ──────────────────────────────────────────

  const handleGeneratePlanning = async (e) => {
    e.preventDefault();
    if (!dateDebut || !dateFin) {
      setErrorMsg('Veuillez spécifier la date de début et de fin.');
      return;
    }
    setGenerating(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.post(`/plannings/generer?anneeUniversitaire=${encodeURIComponent(anneeUniv)}&dateDebut=${dateDebut}&dateFin=${dateFin}`);
      setSuccessMsg('Le planning d\'examens a été généré automatiquement avec succès !');
      fetchData();
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Erreur lors de la génération automatique du planning.');
    } finally {
      setGenerating(false);
    }
  };

  const handlePublishPlanning = async (planningId) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.put(`/plannings/${planningId}/publier`);
      setSuccessMsg('Le planning a été validé et publié avec succès pour tous les étudiants et administrateurs !');
      fetchData();
    } catch (err) {
      console.error(err);
      setErrorMsg('Erreur lors de la publication du planning.');
    }
  };

  const handleDeletePlanning = async (planningId) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce planning ?')) return;
    try {
      await api.delete(`/plannings/${planningId}`);
      setSuccessMsg('Planning supprimé.');
      fetchData();
    } catch (err) {
      console.error(err);
      setErrorMsg('Erreur lors de la suppression.');
    }
  };

  // ─── EXAM CRUD ──────────────────────────────────────────────────

  const openAddExamen = () => {
    setEditExamen(null);
    setExamenForm({
      titre: '',
      dateExamen: '',
      heureDebut: '',
      duree: 90,
      statut: 'PLANIFIE',
      filiereId: filieres[0]?.id || '',
      matiereId: matieres[0]?.id || '',
      semestreId: semestres[0]?.id || ''
    });
    setShowExamenModal(true);
  };

  const openEditExamen = (ex) => {
    setEditExamen(ex);
    setExamenForm({
      titre: ex.titre || '',
      dateExamen: ex.dateExamen || '',
      heureDebut: ex.heureDebut ? ex.heureDebut.substring(0, 5) : '',
      duree: ex.duree || 90,
      statut: ex.statut || 'PLANIFIE',
      filiereId: ex.filiere?.id || '',
      matiereId: ex.matiere?.id || '',
      semestreId: ex.semestre?.id || ''
    });
    setShowExamenModal(true);
  };

  const openAssignModal = (ex) => {
    setAssignForm({ examenId: ex.id, enseignantId: ex.enseignant?.id || '' });
    setShowAssignModal(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    if (!assignForm.enseignantId) {
      alert('Veuillez sélectionner un enseignant.');
      return;
    }
    try {
      await api.put(`/examens/${assignForm.examenId}/assigner?enseignantId=${assignForm.enseignantId}`);
      setSuccessMsg('Enseignant assigné avec succès.');
      setShowAssignModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Erreur lors de l\'assignation.');
    }
  };

  const handleExamenSubmit = async (e) => {
    e.preventDefault();
    if (!examenForm.titre || !examenForm.dateExamen || !examenForm.heureDebut) {
      alert('Veuillez remplir les champs obligatoires.');
      return;
    }

    // Ensure heureDebut has seconds appended for LocalTime mapping (HH:mm:00)
    let formattedTime = examenForm.heureDebut;
    if (formattedTime.split(':').length === 2) {
      formattedTime += ':00';
    }

    const payload = {
      titre: examenForm.titre,
      dateExamen: examenForm.dateExamen,
      heureDebut: formattedTime,
      duree: parseInt(examenForm.duree, 10),
      statut: examenForm.statut,
      filiere: examenForm.filiereId ? { id: parseInt(examenForm.filiereId, 10) } : null,
      matiere: examenForm.matiereId ? { id: parseInt(examenForm.matiereId, 10) } : null,
      semestre: examenForm.semestreId ? { id: parseInt(examenForm.semestreId, 10) } : null
    };

    try {
      if (editExamen) {
        await api.put(`/examens/${editExamen.id}`, payload);
        setSuccessMsg('Examen mis à jour avec succès.');
      } else {
        await api.post('/examens', payload);
        setSuccessMsg('Nouvel examen créé avec succès.');
      }
      setShowExamenModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Erreur lors de l\'enregistrement de l\'examen.');
    }
  };

  const handleDeleteExamen = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cet examen ?')) return;
    try {
      await api.delete(`/examens/${id}`);
      setSuccessMsg('Examen supprimé.');
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Erreur lors de la suppression.');
    }
  };

  // ─── MATIERE CRUD ───────────────────────────────────────────────

  const openAddMatiere = () => {
    setEditMatiere(null);
    setMatiereForm({
      nom: '',
      code: '',
      coefficient: 1.5,
      filiereId: filieres[0]?.id || '',
      semestreId: semestres[0]?.id || ''
    });
    setShowMatiereModal(true);
  };

  const openEditMatiere = (m) => {
    setEditMatiere(m);
    setMatiereForm({
      nom: m.nom || '',
      code: m.code || '',
      coefficient: m.coefficient || 1.5,
      filiereId: m.filiere?.id || '',
      semestreId: m.semestre?.id || ''
    });
    setShowMatiereModal(true);
  };

  const handleMatiereSubmit = async (e) => {
    e.preventDefault();
    if (!matiereForm.nom || !matiereForm.code) {
      alert('Veuillez remplir les champs obligatoires.');
      return;
    }

    const payload = {
      nom: matiereForm.nom,
      code: matiereForm.code,
      coefficient: parseFloat(matiereForm.coefficient),
      filiere: matiereForm.filiereId ? { id: parseInt(matiereForm.filiereId, 10) } : null,
      semestre: matiereForm.semestreId ? { id: parseInt(matiereForm.semestreId, 10) } : null
    };

    try {
      if (editMatiere) {
        await api.put(`/matieres/${editMatiere.id}`, payload);
        setSuccessMsg('Matière mise à jour avec succès.');
      } else {
        await api.post('/matieres', payload);
        setSuccessMsg('Nouvelle matière créée avec succès.');
      }
      setShowMatiereModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Erreur lors de l\'enregistrement de la matière.');
    }
  };

  const handleDeleteMatiere = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cette matière ?')) return;
    try {
      await api.delete(`/matieres/${id}`);
      setSuccessMsg('Matière supprimée.');
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Erreur lors de la suppression.');
    }
  };

  // ─── SEMESTRE CRUD ──────────────────────────────────────────────

  const openAddSemestre = () => {
    setEditSemestre(null);
    setSemestreForm({
      nom: '',
      filiereId: filieres[0]?.id || ''
    });
    setShowSemestreModal(true);
  };

  const openEditSemestre = (s) => {
    setEditSemestre(s);
    setSemestreForm({
      nom: s.nom || '',
      filiereId: s.filiere?.id || ''
    });
    setShowSemestreModal(true);
  };

  const handleSemestreSubmit = async (e) => {
    e.preventDefault();
    if (!semestreForm.nom) {
      alert('Veuillez entrer le nom du semestre.');
      return;
    }

    const payload = {
      nom: semestreForm.nom,
      filiere: semestreForm.filiereId ? { id: parseInt(semestreForm.filiereId, 10) } : null
    };

    try {
      if (editSemestre) {
        await api.put(`/semestres/${editSemestre.id}`, payload);
        setSuccessMsg('Semestre mis à jour avec succès.');
      } else {
        await api.post('/semestres', payload);
        setSuccessMsg('Nouveau semestre créé avec succès.');
      }
      setShowSemestreModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Erreur lors de l\'enregistrement du semestre.');
    }
  };

  const handleDeleteSemestre = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer ce semestre ?')) return;
    try {
      await api.delete(`/semestres/${id}`);
      setSuccessMsg('Semestre supprimé.');
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Erreur lors de la suppression.');
    }
  };

  // ─── CONDITIONAL RENDER BY TAB ──────────────────────────────────

  const renderOverview = () => {
    const publishedExamsCount = examens.filter(e => e.statut === 'PUBLIE').length;
    
    return (
      <>
        {/* KPI Stats Cards */}
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <span className={`${styles.statIcon} ${styles.blue}`}>📝</span>
              <span className={styles.statValue}>{examens.length}</span>
            </div>
            <span className={styles.statLabel}>Total Examens</span>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <span className={`${styles.statIcon} ${styles.green}`}>📢</span>
              <span className={styles.statValue}>{publishedExamsCount}</span>
            </div>
            <span className={styles.statLabel}>Examens Publiés</span>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <span className={`${styles.statIcon} ${styles.purple}`}>🗓️</span>
              <span className={styles.statValue}>{plannings.length}</span>
            </div>
            <span className={styles.statLabel}>Plannings Générés</span>
          </div>

          <div className={styles.statCard}>
            <div className={styles.statHeader}>
              <span className={`${styles.statIcon} ${conflicts.length > 0 ? styles.red : styles.green}`}>
                {conflicts.length > 0 ? '⚠️' : '🛡️'}
              </span>
              <span className={styles.statValue}>{conflicts.length}</span>
            </div>
            <span className={styles.statLabel}>Conflits Détectés</span>
          </div>
        </div>

        {/* Action Panel Grid */}
        <div className={styles.sectionGrid}>
          {/* Automatic Generation Form */}
          <div className={styles.dashboardCard}>
            <h3 className={styles.cardTitle}>⚙️ Génération Automatique de Planning</h3>
            <form onSubmit={handleGeneratePlanning} className={styles.formGrid}>
              <div className={styles.inputGroup}>
                <label>Année Universitaire</label>
                <input 
                  type="text" 
                  className={styles.input} 
                  placeholder="ex: 2025/2026" 
                  value={anneeUniv} 
                  onChange={(e) => setAnneeUniv(e.target.value)} 
                  required
                />
              </div>
              <div className={styles.inputGroup}>
                <label>Date Début</label>
                <input 
                  type="date" 
                  className={styles.input} 
                  value={dateDebut} 
                  onChange={(e) => setDateDebut(e.target.value)} 
                  required
                />
              </div>
              <div className={styles.inputGroup}>
                <label>Date Fin</label>
                <input 
                  type="date" 
                  className={styles.input} 
                  value={dateFin} 
                  onChange={(e) => setDateFin(e.target.value)} 
                  required
                />
              </div>
              <div className={`${styles.inputGroup} style={{ justifyContent: 'flex-end' }}`}>
                <button type="submit" className={styles.primaryBtn} disabled={generating}>
                  {generating ? (
                    <>
                      <div className={styles.loadingSpinner}></div>
                      Génération...
                    </>
                  ) : (
                    '🚀 Lancer l\'Algorithme'
                  )}
                </button>
              </div>
            </form>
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
        </div>

        {/* Planning Validation & Publication Control */}
        <div className={styles.dashboardCard}>
          <h3 className={styles.cardTitle}>📂 Validation & Publication des Plannings</h3>
          <div className={styles.planningList}>
            {plannings.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', padding: '1rem' }}>
                Aucun planning n'a encore été généré.
              </div>
            ) : (
              plannings.map(plan => (
                <div key={plan.id} className={styles.planningItem}>
                  <div className={styles.planningInfo}>
                    <span className={styles.planningYear}>Année Académique : {plan.anneeUniversitaire}</span>
                    <span className={styles.planningMeta}>
                      Généré le : {plan.dateGeneration} | Statut : {' '}
                      <span className={`${styles.statusBadge} ${
                        plan.statut === 'PUBLIE' ? styles.badgePublished : styles.badgePlanned
                      }`}>
                        {plan.statut === 'PUBLIE' ? 'Publié' : 'Planifié'}
                      </span>
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {plan.statut !== 'PUBLIE' && (
                      <button 
                        onClick={() => handlePublishPlanning(plan.id)}
                        className={styles.primaryBtn} 
                        style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', backgroundColor: 'var(--accent-green)' }}
                      >
                        ✅ Valider & Publier
                      </button>
                    )}
                    <button 
                      onClick={() => handleDeletePlanning(plan.id)}
                      className={styles.secondaryBtn} 
                      style={{ padding: '0.5rem', fontSize: '0.85rem' }}
                    >
                      🗑️ Supprimer
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </>
    );
  };

  const renderExamensTab = () => {
    const filtered = examens.filter(ex => 
      ex.titre?.toLowerCase().includes(examSearch.toLowerCase()) ||
      ex.matiere?.nom?.toLowerCase().includes(examSearch.toLowerCase()) ||
      ex.filiere?.nom?.toLowerCase().includes(examSearch.toLowerCase())
    );

    return (
      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <div className={styles.searchGroup}>
            <span>🔍</span>
            <input 
              type="text" 
              placeholder="Rechercher un examen..." 
              value={examSearch}
              onChange={(e) => setExamSearch(e.target.value)}
            />
          </div>
          <button onClick={openAddExamen} className={styles.primaryBtn}>
            ➕ Planifier un Examen
          </button>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Titre</th>
                <th>Matière</th>
                <th>Filière</th>
                <th>Semestre</th>
                <th>Date</th>
                <th>Heure</th>
                <th>Durée</th>
                <th>Enseignant</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(ex => (
                <tr key={ex.id}>
                  <td style={{ fontWeight: 600 }}>{ex.titre}</td>
                  <td>{ex.matiere?.nom || 'N/A'}</td>
                  <td>{ex.filiere?.nom || 'N/A'}</td>
                  <td>{ex.semestre?.nom || 'N/A'}</td>
                  <td>{ex.dateExamen || 'Non planifié'}</td>
                  <td>{ex.heureDebut ? ex.heureDebut.substring(0, 5) : 'N/A'}</td>
                  <td>{ex.duree} min</td>
                  <td>
                    {ex.enseignant ? 
                      <span style={{fontWeight: 500, color: 'var(--primary)'}}>{ex.enseignant.nom} {ex.enseignant.prenom}</span> 
                      : 
                      <span style={{color: '#ef4444', fontSize: '0.85rem'}}>Non assigné</span>
                    }
                  </td>
                  <td>
                    <span className={`${styles.statusBadge} ${
                      ex.statut === 'PUBLIE' ? styles.badgePublished : 
                      ex.statut === 'PLANIFIE' ? styles.badgePlanned : styles.badgeDraft
                    }`}>
                      {ex.statut === 'PUBLIE' ? 'Publié' : ex.statut === 'PLANIFIE' ? 'Planifié' : 'Brouillon'}
                    </span>
                  </td>
                  <td className={styles.actionsCell}>
                    <button onClick={() => openAssignModal(ex)} className={styles.iconBtn} title="Assigner un enseignant">👤</button>
                    <button onClick={() => openEditExamen(ex)} className={styles.iconBtn} title="Modifier">✏️</button>
                    <button onClick={() => handleDeleteExamen(ex.id)} className={`${styles.iconBtn} ${styles.delete}`} title="Supprimer">🗑️</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="9" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Aucun examen trouvé.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderMatieresTab = () => {
    const filtered = matieres.filter(m => 
      m.nom?.toLowerCase().includes(subjectSearch.toLowerCase()) ||
      m.code?.toLowerCase().includes(subjectSearch.toLowerCase()) ||
      m.filiere?.nom?.toLowerCase().includes(subjectSearch.toLowerCase())
    );

    return (
      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <div className={styles.searchGroup}>
            <span>🔍</span>
            <input 
              type="text" 
              placeholder="Rechercher une matière..." 
              value={subjectSearch}
              onChange={(e) => setSubjectSearch(e.target.value)}
            />
          </div>
          <button onClick={openAddMatiere} className={styles.primaryBtn}>
            ➕ Ajouter une Matière
          </button>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Code</th>
                <th>Nom</th>
                <th>Coefficient</th>
                <th>Filière</th>
                <th>Semestre</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(m => (
                <tr key={m.id}>
                  <td style={{ fontWeight: 600, color: 'var(--accent)' }}>{m.code}</td>
                  <td>{m.nom}</td>
                  <td>{m.coefficient}</td>
                  <td>{m.filiere?.nom || 'N/A'}</td>
                  <td>{m.semestre?.nom || 'N/A'}</td>
                  <td className={styles.actionsCell}>
                    <button onClick={() => openEditMatiere(m)} className={styles.iconBtn}>✏️</button>
                    <button onClick={() => handleDeleteMatiere(m.id)} className={`${styles.iconBtn} ${styles.delete}`}>🗑️</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Aucune matière trouvée.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  const renderSemestresTab = () => {
    const filtered = semestres.filter(s => 
      s.nom?.toLowerCase().includes(semesterSearch.toLowerCase()) ||
      s.filiere?.nom?.toLowerCase().includes(semesterSearch.toLowerCase())
    );

    return (
      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <div className={styles.searchGroup}>
            <span>🔍</span>
            <input 
              type="text" 
              placeholder="Rechercher un semestre..." 
              value={semesterSearch}
              onChange={(e) => setSemesterSearch(e.target.value)}
            />
          </div>
          <button onClick={openAddSemestre} className={styles.primaryBtn}>
            ➕ Ajouter un Semestre
          </button>
        </div>

        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Nom Semestre</th>
                <th>Filière</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(s => (
                <tr key={s.id}>
                  <td>#{s.id}</td>
                  <td style={{ fontWeight: 600 }}>{s.nom}</td>
                  <td>{s.filiere?.nom || 'N/A'}</td>
                  <td className={styles.actionsCell}>
                    <button onClick={() => openEditSemestre(s)} className={styles.iconBtn}>✏️</button>
                    <button onClick={() => handleDeleteSemestre(s.id)} className={`${styles.iconBtn} ${styles.delete}`}>🗑️</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Aucun semestre trouvé.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className={styles.layout}>
      {/* Sidebar Nav */}
      <div className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <div className={styles.logo}>
            <div className={styles.logoIcon}>🛡️</div>
            <span>ExamSphere</span>
          </div>
        </div>

        <div className={styles.navMenu}>
          <div 
            onClick={() => setActiveTab('overview')} 
            className={`${styles.navItem} ${activeTab === 'overview' ? styles.active : ''}`}
          >
            <span>🗓️</span> Tableau de Bord
          </div>
          <div 
            onClick={() => setActiveTab('examens')} 
            className={`${styles.navItem} ${activeTab === 'examens' ? styles.active : ''}`}
          >
            <span>✍️</span> Examens
          </div>
          <div 
            onClick={() => setActiveTab('matieres')} 
            className={`${styles.navItem} ${activeTab === 'matieres' ? styles.active : ''}`}
          >
            <span>📘</span> Matières
          </div>
          <div 
            onClick={() => setActiveTab('semestres')} 
            className={`${styles.navItem} ${activeTab === 'semestres' ? styles.active : ''}`}
          >
            <span>⏳</span> Semestres
          </div>
        </div>

        {/* User Card */}
        <div className={styles.profileCard}>
          <div className={styles.profileInfo}>
            <div className={styles.avatar}>
              {user?.prenom ? user.prenom.charAt(0) : 'R'}
            </div>
            <div className={styles.profileDetails}>
              <span className={styles.profileName}>{user?.prenom} {user?.nom}</span>
              <span className={styles.profileRole}>Responsable</span>
            </div>
          </div>
          <button onClick={logout} className={styles.logoutBtn} title="Se déconnecter">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
            </svg>
          </button>
        </div>
      </div>

      {/* Main Panel Content */}
      <div className={styles.main}>
        <div className={styles.topbar}>
          <h2 className={styles.topbarTitle}>
            {activeTab === 'overview' && 'Tableau de Bord Planification'}
            {activeTab === 'examens' && 'Planification des Examens'}
            {activeTab === 'matieres' && 'Référentiel des Matières'}
            {activeTab === 'semestres' && 'Configuration des Semestres'}
          </h2>
          <div className={styles.topbarRight}>
            <span className={styles.dateDisplay}>
              {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>
        </div>

        <div className={styles.content}>
          {successMsg && <div className={styles.successAlert}>🎉 {successMsg}</div>}
          {errorMsg && <div className={styles.errorAlert}>⚠️ {errorMsg}</div>}
          
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
              <div className={styles.loadingSpinner} style={{ width: '40px', height: '40px', borderThickness: '3px' }}></div>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && renderOverview()}
              {activeTab === 'examens' && renderExamensTab()}
              {activeTab === 'matieres' && renderMatieresTab()}
              {activeTab === 'semestres' && renderSemestresTab()}
            </>
          )}
        </div>
      </div>

      {/* EXAMEN MODAL */}
      {showExamenModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>{editExamen ? 'Modifier Examen' : 'Planifier Examen'}</h3>
              <button onClick={() => setShowExamenModal(false)} className={styles.iconBtn}>✕</button>
            </div>
            <form onSubmit={handleExamenSubmit} className={styles.modalBody}>
              <div className={styles.inputGroup}>
                <label>Titre de l'Examen *</label>
                <input 
                  type="text" 
                  className={styles.input} 
                  value={examenForm.titre}
                  onChange={(e) => setExamenForm({...examenForm, titre: e.target.value})}
                  required
                />
              </div>

              <div className={styles.formGrid}>
                <div className={styles.inputGroup}>
                  <label>Date Examen *</label>
                  <input 
                    type="date" 
                    className={styles.input}
                    value={examenForm.dateExamen}
                    onChange={(e) => setExamenForm({...examenForm, dateExamen: e.target.value})}
                    required
                  />
                </div>
                <div className={styles.inputGroup}>
                  <label>Heure Début *</label>
                  <input 
                    type="time" 
                    className={styles.input}
                    value={examenForm.heureDebut}
                    onChange={(e) => setExamenForm({...examenForm, heureDebut: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className={styles.formGrid}>
                <div className={styles.inputGroup}>
                  <label>Durée (minutes) *</label>
                  <input 
                    type="number" 
                    className={styles.input}
                    value={examenForm.duree}
                    onChange={(e) => setExamenForm({...examenForm, duree: e.target.value})}
                    required
                  />
                </div>
                <div className={styles.inputGroup}>
                  <label>Statut *</label>
                  <select 
                    className={styles.select}
                    value={examenForm.statut}
                    onChange={(e) => setExamenForm({...examenForm, statut: e.target.value})}
                  >
                    <option value="BROUILLON">Brouillon</option>
                    <option value="PLANIFIE">Planifié</option>
                    <option value="PUBLIE">Publié</option>
                    <option value="TERMINE">Terminé</option>
                  </select>
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label>Filière *</label>
                <select 
                  className={styles.select}
                  value={examenForm.filiereId}
                  onChange={(e) => setExamenForm({...examenForm, filiereId: e.target.value})}
                  required
                >
                  <option value="">Sélectionner la Filière</option>
                  {filieres.map(f => <option key={f.id} value={f.id}>{f.nom}</option>)}
                </select>
              </div>

              <div className={styles.formGrid}>
                <div className={styles.inputGroup}>
                  <label>Matière *</label>
                  <select 
                    className={styles.select}
                    value={examenForm.matiereId}
                    onChange={(e) => setExamenForm({...examenForm, matiereId: e.target.value})}
                    required
                  >
                    <option value="">Sélectionner la Matière</option>
                    {matieres
                      .filter(m => !examenForm.filiereId || m.filiere?.id === parseInt(examenForm.filiereId, 10))
                      .map(m => <option key={m.id} value={m.id}>{m.nom} ({m.code})</option>)
                    }
                  </select>
                </div>

                <div className={styles.inputGroup}>
                  <label>Semestre *</label>
                  <select 
                    className={styles.select}
                    value={examenForm.semestreId}
                    onChange={(e) => setExamenForm({...examenForm, semestreId: e.target.value})}
                    required
                  >
                    <option value="">Sélectionner le Semestre</option>
                    {semestres
                      .filter(s => !examenForm.filiereId || s.filiere?.id === parseInt(examenForm.filiereId, 10))
                      .map(s => <option key={s.id} value={s.id}>{s.nom}</option>)
                    }
                  </select>
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button type="button" onClick={() => setShowExamenModal(false)} className={styles.secondaryBtn}>Annuler</button>
                <button type="submit" className={styles.primaryBtn}>Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MATIERE MODAL */}
      {showMatiereModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>{editMatiere ? 'Modifier Matière' : 'Ajouter une Matière'}</h3>
              <button onClick={() => setShowMatiereModal(false)} className={styles.iconBtn}>✕</button>
            </div>
            <form onSubmit={handleMatiereSubmit} className={styles.modalBody}>
              <div className={styles.inputGroup}>
                <label>Nom de la Matière *</label>
                <input 
                  type="text" 
                  className={styles.input}
                  value={matiereForm.nom}
                  onChange={(e) => setMatiereForm({...matiereForm, nom: e.target.value})}
                  required
                />
              </div>

              <div className={styles.formGrid}>
                <div className={styles.inputGroup}>
                  <label>Code Unique *</label>
                  <input 
                    type="text" 
                    className={styles.input}
                    value={matiereForm.code}
                    onChange={(e) => setMatiereForm({...matiereForm, code: e.target.value})}
                    required
                  />
                </div>
                <div className={styles.inputGroup}>
                  <label>Coefficient *</label>
                  <input 
                    type="number" 
                    step="0.25"
                    className={styles.input}
                    value={matiereForm.coefficient}
                    onChange={(e) => setMatiereForm({...matiereForm, coefficient: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className={styles.inputGroup}>
                <label>Filière *</label>
                <select 
                  className={styles.select}
                  value={matiereForm.filiereId}
                  onChange={(e) => setMatiereForm({...matiereForm, filiereId: e.target.value})}
                  required
                >
                  <option value="">Sélectionner la Filière</option>
                  {filieres.map(f => <option key={f.id} value={f.id}>{f.nom}</option>)}
                </select>
              </div>

              <div className={styles.inputGroup}>
                <label>Semestre *</label>
                <select 
                  className={styles.select}
                  value={matiereForm.semestreId}
                  onChange={(e) => setMatiereForm({...matiereForm, semestreId: e.target.value})}
                  required
                >
                  <option value="">Sélectionner le Semestre</option>
                  {semestres
                    .filter(s => !matiereForm.filiereId || s.filiere?.id === parseInt(matiereForm.filiereId, 10))
                    .map(s => <option key={s.id} value={s.id}>{s.nom}</option>)
                  }
                </select>
              </div>

              <div className={styles.modalFooter}>
                <button type="button" onClick={() => setShowMatiereModal(false)} className={styles.secondaryBtn}>Annuler</button>
                <button type="submit" className={styles.primaryBtn}>Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SEMESTRE MODAL */}
      {showSemestreModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>{editSemestre ? 'Modifier Semestre' : 'Ajouter un Semestre'}</h3>
              <button onClick={() => setShowSemestreModal(false)} className={styles.iconBtn}>✕</button>
            </div>
            <form onSubmit={handleSemestreSubmit} className={styles.modalBody}>
              <div className={styles.inputGroup}>
                <label>Nom Semestre *</label>
                <input 
                  type="text" 
                  className={styles.input}
                  placeholder="ex: S1, S2, S3..."
                  value={semestreForm.nom}
                  onChange={(e) => setSemestreForm({...semestreForm, nom: e.target.value})}
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label>Filière *</label>
                <select 
                  className={styles.select}
                  value={semestreForm.filiereId}
                  onChange={(e) => setSemestreForm({...semestreForm, filiereId: e.target.value})}
                  required
                >
                  <option value="">Sélectionner la Filière</option>
                  {filieres.map(f => <option key={f.id} value={f.id}>{f.nom}</option>)}
                </select>
              </div>

              <div className={styles.modalFooter}>
                <button type="button" onClick={() => setShowSemestreModal(false)} className={styles.secondaryBtn}>Annuler</button>
                <button type="submit" className={styles.primaryBtn}>Enregistrer</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ASSIGN ENSEIGNANT MODAL */}
      {showAssignModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Assigner un Enseignant</h3>
              <button onClick={() => setShowAssignModal(false)} className={styles.iconBtn}>✕</button>
            </div>
            <form onSubmit={handleAssignSubmit} className={styles.modalBody}>
              <div className={styles.inputGroup}>
                <label>Sélectionner l'Enseignant *</label>
                <select 
                  className={styles.select}
                  value={assignForm.enseignantId}
                  onChange={(e) => setAssignForm({...assignForm, enseignantId: e.target.value})}
                  required
                >
                  <option value="">-- Choisir un enseignant --</option>
                  {enseignants.map(ens => (
                    <option key={ens.id} value={ens.id}>{ens.nom} {ens.prenom}</option>
                  ))}
                </select>
              </div>

              <div className={styles.modalFooter}>
                <button type="button" onClick={() => setShowAssignModal(false)} className={styles.secondaryBtn}>Annuler</button>
                <button type="submit" className={styles.primaryBtn}>Assigner</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardResponsable;
