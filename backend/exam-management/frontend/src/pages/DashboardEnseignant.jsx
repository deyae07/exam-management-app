import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import styles from './DashboardEnseignant.module.css';

/* ─────────────────────────────────────────────────────────────────────────────
   DashboardEnseignant
   Three sections:
     1. Mes Examens       — liste des examens assignés
     2. Gestion Questions — gestion des questions d'un examen sélectionné
     3. Copies Reçues     — notation des copies pour un examen terminé
───────────────────────────────────────────────────────────────────────────── */
const DashboardEnseignant = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // ─── Shared state ───────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState('examens');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null); // { message, type: 'success'|'error' }
  const [dashboardStats, setDashboardStats] = useState({ etudiantsSuivis: 0 });

  // ─── Examens ────────────────────────────────────────────────────────────────
  const [examens, setExamens] = useState([]);
  const [selectedExamen, setSelectedExamen] = useState(null);
  const [questionCounts, setQuestionCounts] = useState({}); // { [examenId]: count }

  // ─── Questions ──────────────────────────────────────────────────────────────
  const [questions, setQuestions] = useState([]);
  const [questionLocked, setQuestionLocked] = useState(false); // session EN_COURS ou TERMINEE

  const [questionForm, setQuestionForm] = useState({
    contenu: '', type: 'QCM', note: 1, ordre: 1,
    reponses: [{ contenu: '', correcte: false }]
  });
  const [editQuestionId, setEditQuestionId] = useState(null);
  const [showQuestionModal, setShowQuestionModal] = useState(false);

  // ─── Copies ─────────────────────────────────────────────────────────────────
  const [copies, setCopies] = useState([]);
  const [showNoterModal, setShowNoterModal] = useState(false);
  const [selectedCopie, setSelectedCopie] = useState(null);
  const [notationForm, setNotationForm] = useState({ note: 0, commentaire: '' });
  const [copieDetails, setCopieDetails] = useState(null);

  // ─── Toast helper ───────────────────────────────────────────────────────────
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // ─── Load examens ────────────────────────────────────────────────────────────
  const loadExamens = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/examens/mes-examens');
      const list = Array.isArray(res.data) ? res.data : [];
      setExamens(list);

      try {
        const statsRes = await api.get('/enseignant/dashboard-stats');
        setDashboardStats(statsRes.data);
      } catch (e) {
        console.error("Erreur stats", e);
      }

      // Fetch question counts in parallel
      const counts = {};
      await Promise.all(list.map(async (ex) => {
        try {
          const qRes = await api.get(`/questions/examen/${ex.id}`);
          counts[ex.id] = Array.isArray(qRes.data) ? qRes.data.length : 0;
        } catch {
          counts[ex.id] = 0;
        }
      }));
      setQuestionCounts(counts);
    } catch (err) {
      showToast('Erreur lors du chargement des examens.', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => { loadExamens(); }, [loadExamens]);

  // ─── Load questions for selected examen ──────────────────────────────────────
  const loadQuestions = useCallback(async (examen) => {
    if (!examen) return;
    try {
      const res = await api.get(`/questions/examen/${examen.id}`);
      setQuestions(Array.isArray(res.data) ? res.data : []);

      // Check if any session is EN_COURS or TERMINEE → lock form
      const sessRes = await api.get(`/sessions/examen/${examen.id}`).catch(() => ({ data: [] }));
      const sessions = Array.isArray(sessRes.data) ? sessRes.data : [];
      const locked = sessions.some(s => s.statut === 'EN_COURS' || s.statut === 'TERMINE');
      setQuestionLocked(locked);
    } catch (err) {
      setQuestions([]);
    }
  }, []);

  // ─── Load copies for selected examen ─────────────────────────────────────────
  const loadCopies = useCallback(async (examen) => {
    if (!examen) return;
    try {
      const res = await api.get(`/copies/examen/${examen.id}`);
      setCopies(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setCopies([]);
      showToast('Erreur lors du chargement des copies.', 'error');
    }
  }, [showToast]);

  // ─── Select an examen ────────────────────────────────────────────────────────
  const selectExamen = (examen, tab = 'questions') => {
    setSelectedExamen(examen);
    setActiveTab(tab);
    if (tab === 'questions') loadQuestions(examen);
    if (tab === 'copies') loadCopies(examen);
  };

  const viewCopieDetails = async (copieId) => {
    try {
      setLoading(true);
      const res = await api.get(`/copies/${copieId}/details`);
      setCopieDetails(res.data);
      setActiveTab('copieDetails');
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors du chargement des détails.', 'error');
    } finally {
      setLoading(false);
    }
  };

  // ─── Statut badge ────────────────────────────────────────────────────────────
  const getStatutBadge = (statut) => {
    const map = {
      PLANIFIE: { label: 'Planifié', cls: styles.badgePlanifie },
      PUBLIE:   { label: 'Publié',   cls: styles.badgePublie },
      EN_COURS: { label: 'En cours', cls: styles.badgeEnCours },
      TERMINE:  { label: 'Terminé',  cls: styles.badgeTermine },
    };
    const s = map[statut] || { label: statut, cls: styles.badgePlanifie };
    return <span className={`${styles.badge} ${s.cls}`}>{s.label}</span>;
  };

  // ─── Question form helpers ────────────────────────────────────────────────────
  const resetQuestionForm = () => {
    setQuestionForm({ contenu: '', type: 'QCM', note: 1, ordre: questions.length + 1, reponses: [{ contenu: '', correcte: false }] });
    setEditQuestionId(null);
  };

  const openAddQuestion = () => {
    resetQuestionForm();
    setShowQuestionModal(true);
  };

  const openEditQuestion = (q) => {
    setEditQuestionId(q.id);
    setQuestionForm({
      contenu: q.contenu,
      type: q.type,
      note: q.note,
      ordre: q.ordre,
      reponses: q.reponses?.length > 0
        ? q.reponses.map(r => ({ contenu: r.contenu, correcte: r.correcte }))
        : [{ contenu: '', correcte: false }]
    });
    setShowQuestionModal(true);
  };

  const handleQuestionSubmit = async (e) => {
    e.preventDefault();
    if (!questionForm.contenu.trim()) { showToast('Le contenu est obligatoire.', 'error'); return; }

    const payload = {
      examenId: selectedExamen.id,
      contenu: questionForm.contenu,
      type: questionForm.type,
      note: parseFloat(questionForm.note),
      ordre: parseInt(questionForm.ordre),
      reponses: questionForm.type === 'QCM' ? questionForm.reponses.filter(r => r.contenu.trim()) : []
    };

    try {
      if (editQuestionId) {
        await api.put(`/questions/${editQuestionId}`, payload);
        showToast('Question mise à jour.');
      } else {
        await api.post('/questions', payload);
        showToast('Question ajoutée.');
      }
      setShowQuestionModal(false);
      resetQuestionForm();
      await loadQuestions(selectedExamen);
      // Refresh count
      setQuestionCounts(prev => ({
        ...prev,
        [selectedExamen.id]: editQuestionId ? prev[selectedExamen.id] : (prev[selectedExamen.id] || 0) + 1
      }));
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors de la sauvegarde.', 'error');
    }
  };

  const handleDeleteQuestion = async (id) => {
    if (!window.confirm('Supprimer cette question ?')) return;
    try {
      await api.delete(`/questions/${id}`);
      showToast('Question supprimée.');
      await loadQuestions(selectedExamen);
      setQuestionCounts(prev => ({ ...prev, [selectedExamen.id]: Math.max(0, (prev[selectedExamen.id] || 1) - 1) }));
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors de la suppression.', 'error');
    }
  };

  // Réponses dynamiques pour QCM
  const addReponse = () => setQuestionForm(f => ({ ...f, reponses: [...f.reponses, { contenu: '', correcte: false }] }));
  const removeReponse = (i) => setQuestionForm(f => ({ ...f, reponses: f.reponses.filter((_, idx) => idx !== i) }));
  const updateReponse = (i, field, value) => setQuestionForm(f => ({
    ...f, reponses: f.reponses.map((r, idx) => idx === i ? { ...r, [field]: value } : r)
  }));

  // ─── Notation ─────────────────────────────────────────────────────────────────
  const openNoterModal = (copie) => {
    setSelectedCopie(copie);
    setNotationForm({ note: copie.note || 0, commentaire: copie.commentaire || '' });
    setShowNoterModal(true);
  };

  const handleNoterSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/copies/${selectedCopie.id}/noter`, notationForm);
      showToast('Copie notée avec succès.');
      setShowNoterModal(false);
      await loadCopies(selectedExamen);
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors de la notation.', 'error');
    }
  };

  // ─── RENDER ──────────────────────────────────────────────────────────────────

  const renderExamens = () => (
    <div className={styles.content}>
      <div>
        <div className={styles.pageTitle}>📚 Mes Examens</div>
        <div className={styles.pageSubtitle}>
          {examens.length} examen(s) vous sont assignés
        </div>
      </div>

      {/* Stats */}
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.blue}`}>👨‍🎓</div>
          <div className={styles.statInfo}>
            <div className={styles.statValue}>{dashboardStats?.etudiantsSuivis || 0}</div>
            <div className={styles.statLabel}>Étudiants suivis</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.indigo}`}>📝</div>
          <div className={styles.statInfo}>
            <div className={styles.statValue}>{examens.length}</div>
            <div className={styles.statLabel}>Examens assignés</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.green}`}>✅</div>
          <div className={styles.statInfo}>
            <div className={styles.statValue}>{Object.values(questionCounts).reduce((a, b) => a + b, 0)}</div>
            <div className={styles.statLabel}>Questions créées</div>
          </div>
        </div>
        <div className={styles.statCard}>
          <div className={`${styles.statIcon} ${styles.orange}`}>🎓</div>
          <div className={styles.statInfo}>
            <div className={styles.statValue}>{examens.filter(e => e.statut === 'TERMINE').length}</div>
            <div className={styles.statLabel}>Examens terminés</div>
          </div>
        </div>
      </div>

      {/* Exam cards */}
      {loading ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>⏳</div>
          Chargement...
        </div>
      ) : examens.length === 0 ? (
        <div className={styles.emptyState}>
          <div className={styles.emptyIcon}>📭</div>
          Aucun examen ne vous est assigné pour le moment.
        </div>
      ) : (
        <div className={styles.examGrid}>
          {examens.map(ex => (
            <div key={ex.id} className={styles.examCard}>
              <div className={styles.examCardTitle}>{ex.titre}</div>
              <div className={styles.examCardMeta}>
                📖 {ex.matiere?.nom || 'N/A'} &nbsp;·&nbsp; 🎓 {ex.filiere?.nom || 'N/A'}
              </div>
              <div className={styles.examCardMeta}>
                📅 {ex.dateExamen || 'Non définie'} &nbsp;·&nbsp; ⏱️ {ex.duree} min
              </div>
              <div className={styles.examCardFooter}>
                {getStatutBadge(ex.statut)}
                <span className={styles.examCardMeta}>
                  {questionCounts[ex.id] ?? 0} question(s)
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                <button
                  className={styles.primaryBtn}
                  style={{ flex: 1, justifyContent: 'center', fontSize: '0.8125rem' }}
                  onClick={() => selectExamen(ex, 'questions')}
                  id={`btn-questions-${ex.id}`}
                >
                  📋 Questions
                </button>
                {(ex.statut === 'TERMINE' || ex.statut === 'PUBLIE') && (
                  <button
                    className={styles.ghostBtn}
                    style={{ flex: 1, textAlign: 'center' }}
                    onClick={() => selectExamen(ex, 'copies')}
                    id={`btn-copies-${ex.id}`}
                  >
                    📄 Copies
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const renderQuestions = () => (
    <div className={styles.content}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <button className={styles.backBtn} onClick={() => setActiveTab('examens')}>
          ← Retour
        </button>
        <div>
          <div className={styles.pageTitle}>📋 Questions — {selectedExamen?.titre}</div>
          <div className={styles.pageSubtitle}>
            {selectedExamen?.matiere?.nom} · {selectedExamen?.filiere?.nom}
          </div>
        </div>
      </div>

      {questionLocked && (
        <div className={styles.disabledBanner}>
          ⚠️ Modification impossible : une session est EN_COURS ou TERMINÉE pour cet examen.
        </div>
      )}

      {/* Question list */}
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div className={styles.cardTitle}>
            📝 {questions.length} question(s)
          </div>
          {!questionLocked && (
            <button
              className={styles.primaryBtn}
              onClick={openAddQuestion}
              id="btn-add-question"
            >
              ➕ Ajouter une question
            </button>
          )}
        </div>

        {questions.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>📄</div>
            Aucune question pour cet examen. Ajoutez-en une !
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Contenu</th>
                  <th>Type</th>
                  <th>Note</th>
                  <th>Réponses</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {questions.map((q, idx) => (
                  <tr key={q.id}>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>{q.ordre}</td>
                    <td style={{ fontWeight: 600, maxWidth: 280 }}>{q.contenu}</td>
                    <td>
                      <span className={`${styles.badge} ${q.type === 'QCM' ? styles.badgePublie : styles.badgePlanifie}`}>
                        {q.type}
                      </span>
                    </td>
                    <td>{q.note} pt(s)</td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                      {q.type === 'QCM' ? `${q.reponses?.length || 0} option(s)` : '—'}
                    </td>
                    <td>
                      {!questionLocked && (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            className={styles.ghostBtn}
                            onClick={() => openEditQuestion(q)}
                            id={`btn-edit-q-${q.id}`}
                          >
                            ✏️
                          </button>
                          <button
                            className={styles.dangerBtn}
                            onClick={() => handleDeleteQuestion(q.id)}
                            id={`btn-delete-q-${q.id}`}
                          >
                            🗑️
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  const renderCopies = () => (
    <div className={styles.content}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
        <button className={styles.backBtn} onClick={() => setActiveTab('examens')}>
          ← Retour
        </button>
        <div>
          <div className={styles.pageTitle}>📄 Copies — {selectedExamen?.titre}</div>
          <div className={styles.pageSubtitle}>
            {copies.length} copie(s) reçue(s)
          </div>
        </div>
      </div>

      <div className={styles.card}>
        {copies.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>📭</div>
            Aucune copie soumise pour cet examen.
          </div>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Étudiant</th>
                  <th>Email</th>
                  <th>Note</th>
                  <th>Corrigée</th>
                  <th>Soumise le</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {copies.map(c => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 600 }}>
                      {c.etudiantPrenom} {c.etudiantNom}
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                      {c.etudiantEmail}
                    </td>
                    <td style={{ fontWeight: 600, color: c.corrigee ? 'var(--accent-green)' : 'var(--text-muted)' }}>
                      {c.corrigee ? `${c.note} / 20` : '—'}
                    </td>
                    <td>
                      <span className={`${styles.badge} ${c.corrigee ? styles.badgeOui : styles.badgeNon}`}>
                        {c.corrigee ? 'Oui' : 'Non'}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                      {c.dateSoumission ? new Date(c.dateSoumission).toLocaleString('fr-FR') : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button
                          className={styles.ghostBtn}
                          style={{ fontSize: '0.8125rem', padding: '0.375rem 0.875rem' }}
                          onClick={() => viewCopieDetails(c.id)}
                        >
                          👁️ Détails
                        </button>
                        <button
                          className={styles.primaryBtn}
                          style={{ fontSize: '0.8125rem', padding: '0.375rem 0.875rem' }}
                          onClick={() => openNoterModal(c)}
                          id={`btn-noter-${c.id}`}
                        >
                          ✏️ Noter
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  // ─── COPIE DETAILS ──────────────────────────────────────────────────────────
  const renderCopieDetails = () => {
    if (!copieDetails) return null;
    return (
      <div className={styles.content}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <button className={styles.backBtn} onClick={() => setActiveTab('copies')}>
            ← Retour aux copies
          </button>
          <div>
            <div className={styles.pageTitle}>Détail de la copie — {copieDetails.etudiantPrenom} {copieDetails.etudiantNom}</div>
            <div className={styles.pageSubtitle}>
              {copieDetails.examenTitre} · Soumise le {copieDetails.dateSoumission ? new Date(copieDetails.dateSoumission).toLocaleString('fr-FR') : '—'}
            </div>
          </div>
        </div>

        <div className={styles.detailsHeader}>
          <div className={styles.detailsInfo}>
            <span>Étudiant : <strong>{copieDetails.etudiantPrenom} {copieDetails.etudiantNom}</strong> ({copieDetails.etudiantEmail})</span>
            <span>Statut : {copieDetails.corrigee ? 'Corrigée' : 'En attente de correction'}</span>
          </div>
          {copieDetails.corrigee && (
            <div className={styles.detailsScore}>
              Note : {copieDetails.note} / 20
            </div>
          )}
        </div>

        {copieDetails.questions?.map((q, idx) => (
          <div key={q.id} className={styles.questionCard}>
            <div className={styles.questionHeader}>
              <div className={styles.questionTitle}>
                {idx + 1}. {q.contenu}
              </div>
              <div className={styles.questionMeta}>
                {q.type === 'QCM' && (
                  <span className={`${styles.badge} ${q.correct ? styles.badgeOui : styles.badgeNon}`}>
                    {q.correct ? 'Correct' : 'Incorrect'} ({q.scoreObtenu} / {q.noteQuestion} pts)
                  </span>
                )}
                {q.type !== 'QCM' && (
                  <span className={`${styles.badge} ${styles.badgePlanifie}`}>
                    Question ouverte ({q.noteQuestion} pts max)
                  </span>
                )}
              </div>
            </div>

            {q.type === 'QCM' ? (
              <div className={styles.optionList}>
                {q.options?.map((opt) => {
                  const isSelected = opt.id === q.reponseChoisieId;
                  const isCorrect = opt.correcte;
                  
                  let optionClass = styles.optionItem;
                  if (isCorrect) optionClass += ` ${styles.optionCorrect}`;
                  if (isSelected && !isCorrect) optionClass += ` ${styles.optionWrongSelected}`;
                  if (isSelected) optionClass += ` ${styles.optionSelected}`;

                  return (
                    <div key={opt.id} className={optionClass}>
                      <span style={{ fontSize: '1.2rem', width: '24px', textAlign: 'center' }}>
                        {isSelected ? '🔘' : '⚪'}
                      </span>
                      <span style={{ flex: 1 }}>{opt.contenu}</span>
                      {isCorrect && <span style={{ fontWeight: 600, color: 'inherit' }}>✓ Bonne réponse</span>}
                      {isSelected && !isCorrect && <span style={{ fontWeight: 600, color: 'inherit' }}>✗ Choix de l'étudiant</span>}
                      {isSelected && isCorrect && <span style={{ fontWeight: 600, color: 'inherit', marginLeft: '0.5rem' }}>(Choix de l'étudiant)</span>}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Réponse de l'étudiant :</div>
                <div className={styles.textAnswer}>
                  {q.texteLibre ? q.texteLibre : <span style={{ fontStyle: 'italic', color: 'var(--text-muted)' }}>Aucune réponse fournie.</span>}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  // ─── MODAL — Ajouter / Modifier question ─────────────────────────────────────
  const renderQuestionModal = () => (
    <div className={styles.modalOverlay} onClick={() => setShowQuestionModal(false)}>
      <div className={`${styles.modal} ${styles.modalLg}`} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div className={styles.modalTitle}>
            {editQuestionId ? '✏️ Modifier la question' : '➕ Nouvelle question'}
          </div>
          <button className={styles.closeBtn} onClick={() => setShowQuestionModal(false)}>×</button>
        </div>

        <form onSubmit={handleQuestionSubmit}>
          <div className={styles.formGrid}>
            <div className={`${styles.formGroup} ${styles.fullWidth}`}>
              <label className={styles.formLabel}>Contenu *</label>
              <textarea
                className={styles.formTextarea}
                placeholder="Énoncé de la question..."
                value={questionForm.contenu}
                onChange={e => setQuestionForm(f => ({ ...f, contenu: e.target.value }))}
                required
                id="question-contenu"
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Type *</label>
              <select
                className={styles.formSelect}
                value={questionForm.type}
                onChange={e => setQuestionForm(f => ({ ...f, type: e.target.value }))}
                id="question-type"
              >
                <option value="QCM">QCM</option>
                <option value="REPONSE_COURTE">Réponse courte</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Note (pts)</label>
              <input
                type="number"
                step="0.5"
                min="0"
                className={styles.formInput}
                value={questionForm.note}
                onChange={e => setQuestionForm(f => ({ ...f, note: e.target.value }))}
                id="question-note"
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Ordre</label>
              <input
                type="number"
                min="1"
                className={styles.formInput}
                value={questionForm.ordre}
                onChange={e => setQuestionForm(f => ({ ...f, ordre: e.target.value }))}
                id="question-ordre"
              />
            </div>

            {/* Réponses QCM */}
            {questionForm.type === 'QCM' && (
              <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                <label className={styles.formLabel}>Options de réponse</label>
                <div className={styles.reponsesList}>
                  {questionForm.reponses.map((r, i) => (
                    <div key={i} className={styles.reponseItem}>
                      <input
                        type="checkbox"
                        className={styles.reponseCheck}
                        checked={r.correcte}
                        onChange={e => updateReponse(i, 'correcte', e.target.checked)}
                        title="Correcte"
                        id={`reponse-check-${i}`}
                      />
                      <input
                        type="text"
                        className={`${styles.formInput} ${styles.reponseInput}`}
                        placeholder={`Option ${i + 1}...`}
                        value={r.contenu}
                        onChange={e => updateReponse(i, 'contenu', e.target.value)}
                        id={`reponse-contenu-${i}`}
                      />
                      {questionForm.reponses.length > 1 && (
                        <button
                          type="button"
                          className={styles.dangerBtn}
                          onClick={() => removeReponse(i)}
                          style={{ padding: '0.375rem 0.625rem' }}
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  className={styles.addReponseBtn}
                  onClick={addReponse}
                  style={{ marginTop: '0.5rem' }}
                >
                  ➕ Ajouter une option
                </button>
              </div>
            )}
          </div>

          <div className={styles.modalActions}>
            <button type="button" className={styles.ghostBtn} onClick={() => setShowQuestionModal(false)}>
              Annuler
            </button>
            <button type="submit" className={styles.primaryBtn} id="btn-submit-question">
              {editQuestionId ? 'Mettre à jour' : 'Ajouter'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  // ─── MODAL — Noter une copie ──────────────────────────────────────────────────
  const renderNoterModal = () => (
    <div className={styles.modalOverlay} onClick={() => setShowNoterModal(false)}>
      <div className={styles.modal} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div className={styles.modalTitle}>✏️ Noter la copie</div>
          <button className={styles.closeBtn} onClick={() => setShowNoterModal(false)}>×</button>
        </div>

        <div style={{ marginBottom: '1rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Étudiant : <strong style={{ color: 'var(--text-primary)' }}>
            {selectedCopie?.etudiantPrenom} {selectedCopie?.etudiantNom}
          </strong>
        </div>

        <form onSubmit={handleNoterSubmit}>
          <div className={styles.formGrid}>
            <div className={styles.formGroup}>
              <label className={styles.formLabel}>Note (/ 20) *</label>
              <input
                type="number"
                step="0.25"
                min="0"
                max="20"
                className={styles.formInput}
                value={notationForm.note}
                onChange={e => setNotationForm(f => ({ ...f, note: parseFloat(e.target.value) }))}
                required
                id="notation-note"
              />
            </div>
            <div className={`${styles.formGroup} ${styles.fullWidth}`}>
              <label className={styles.formLabel}>Commentaire</label>
              <textarea
                className={styles.formTextarea}
                placeholder="Observations, remarques..."
                value={notationForm.commentaire}
                onChange={e => setNotationForm(f => ({ ...f, commentaire: e.target.value }))}
                id="notation-commentaire"
              />
            </div>
          </div>

          <div className={styles.modalActions}>
            <button type="button" className={styles.ghostBtn} onClick={() => setShowNoterModal(false)}>
              Annuler
            </button>
            <button type="submit" className={styles.primaryBtn} id="btn-submit-notation">
              ✅ Valider la note
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  // ─── MAIN LAYOUT ─────────────────────────────────────────────────────────────
  return (
    <div className={styles.layout}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sidebarHeader}>
          <div className={styles.logo}>
            <div className={styles.logoIcon}>
              <svg viewBox="0 0 24 24" fill="none" width="18" height="18">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            ExamSphere
          </div>
        </div>

        <nav className={styles.navMenu}>
          <a
            className={`${styles.navItem} ${activeTab === 'examens' ? styles.active : ''}`}
            onClick={() => setActiveTab('examens')}
            id="nav-examens"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
            </svg>
            Mes Examens
          </a>

          {selectedExamen && (
            <>
              <a
                className={`${styles.navItem} ${activeTab === 'questions' ? styles.active : ''}`}
                onClick={() => { setActiveTab('questions'); loadQuestions(selectedExamen); }}
                id="nav-questions"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/>
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
                  <line x1="12" y1="17" x2="12.01" y2="17"/>
                </svg>
                Questions
              </a>

              <a
                className={`${styles.navItem} ${activeTab === 'copies' ? styles.active : ''}`}
                onClick={() => { setActiveTab('copies'); loadCopies(selectedExamen); }}
                id="nav-copies"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/>
                  <rect x="8" y="2" width="8" height="4" rx="1" ry="1"/>
                </svg>
                Copies Reçues
              </a>
            </>
          )}
        </nav>

        <div className={styles.profileCard}>
          <div className={styles.profileInfo}>
            <div className={styles.profileAvatar}>{user?.prenom?.charAt(0) || 'E'}</div>
            <div className={styles.profileDetails}>
              <span className={styles.profileName}>{user?.nom} {user?.prenom}</span>
              <span className={styles.profileRole}>Enseignant</span>
            </div>
          </div>
          <button
            className={styles.logoutBtn}
            onClick={() => { logout(); navigate('/login'); }}
            title="Déconnexion"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className={styles.main}>
        <header className={styles.topbar}>
          <div className={styles.topbarTitle}>
            {activeTab === 'examens' && '📚 Mes Examens'}
            {activeTab === 'questions' && `📋 Questions — ${selectedExamen?.titre || ''}`}
            {activeTab === 'copies' && `📄 Copies — ${selectedExamen?.titre || ''}`}
            {activeTab === 'copieDetails' && `👁️ Détail de la copie — ${copieDetails?.etudiantNom || ''}`}
          </div>
          <div className={styles.topbarRight}>
            <div className={styles.topbarAvatar}>{user?.prenom?.charAt(0) || 'E'}</div>
          </div>
        </header>

        {activeTab === 'examens' && renderExamens()}
        {activeTab === 'questions' && selectedExamen && renderQuestions()}
        {activeTab === 'copies' && selectedExamen && renderCopies()}
        {activeTab === 'copieDetails' && copieDetails && renderCopieDetails()}
      </main>

      {/* Modals */}
      {showQuestionModal && renderQuestionModal()}
      {showNoterModal && selectedCopie && renderNoterModal()}

      {/* Toast */}
      {toast && (
        <div className={`${styles.toast} ${toast.type === 'success' ? styles.toastSuccess : styles.toastError}`}>
          {toast.type === 'success' ? '✅' : '❌'} {toast.message}
        </div>
      )}
    </div>
  );
};

export default DashboardEnseignant;
