// AdminSurveillance.jsx
import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import styles from './DashboardAdmin.module.css';

const AdminSurveillance = () => {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // 'all', 'suspect', 'termine', 'encours'
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchSessions();
    }, []);

    const fetchSessions = async () => {
        try {
            setLoading(true);
            const response = await api.get('/sessions/suspectes');
            // Trier par score de suspicion décroissant
            const rawData = Array.isArray(response.data)
                ? response.data
                : response.data?.content || response.data?.data || [];
            const sortedSessions = rawData.sort((a, b) => b.scoreSuspicion - a.scoreSuspicion);            setSessions(sortedSessions);
        } catch (err) {
            console.error('Erreur lors du chargement des sessions:', err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadgeClass = (statut) => {
        switch (statut) {
            case 'SUSPECT': return styles.statusSuspect;
            case 'EN_COURS': return styles.statusWarning;
            case 'TERMINE': return styles.statusSuccess;
            default: return styles.statusSuccess;
        }
    };

    const getStatusText = (statut) => {
        switch (statut) {
            case 'SUSPECT': return 'Suspect';
            case 'EN_COURS': return 'En cours';
            case 'TERMINE': return 'Terminé';
            default: return statut;
        }
    };

    const filteredSessions = sessions.filter(session => {
        if (filter !== 'all' && session.statut !== filter) return false;
        if (searchTerm) {
            const searchLower = searchTerm.toLowerCase();
            const userName = `${session.utilisateur?.nom} ${session.utilisateur?.prenom}`.toLowerCase();
            const examName = session.examen?.titre?.toLowerCase() || '';
            return userName.includes(searchLower) || examName.includes(searchLower);
        }
        return true;
    });

    const getScoreColor = (score) => {
        if (score >= 50) return '#ef4444'; // Rouge
        if (score >= 20) return '#f59e0b'; // Orange
        return '#10b981'; // Vert
    };

    if (loading) {
        return (
            <div className={styles.loadingState}>
                Chargement des sessions...
            </div>
        );
    }

    return (
        <div className={styles.surveillanceContainer}>
            {/* Header avec filtres */}
            <div className={styles.surveillanceHeader}>
                <h2 className={styles.sectionTitle}>Surveillance des Sessions</h2>
                <div className={styles.filterBar}>
                    <div className={styles.searchBar}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" width="18" height="18">
                            <circle cx="11" cy="11" r="8"></circle>
                            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                        </svg>
                        <input
                            type="text"
                            placeholder="Rechercher étudiant ou examen..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className={styles.filterButtons}>
                        <button
                            className={`${styles.filterBtn} ${filter === 'all' ? styles.active : ''}`}
                            onClick={() => setFilter('all')}
                        >
                            Toutes
                        </button>
                        <button
                            className={`${styles.filterBtn} ${filter === 'SUSPECT' ? styles.active : ''}`}
                            onClick={() => setFilter('SUSPECT')}
                        >
                            Suspectes
                        </button>
                        <button
                            className={`${styles.filterBtn} ${filter === 'EN_COURS' ? styles.active : ''}`}
                            onClick={() => setFilter('EN_COURS')}
                        >
                            En cours
                        </button>
                        <button
                            className={`${styles.filterBtn} ${filter === 'TERMINE' ? styles.active : ''}`}
                            onClick={() => setFilter('TERMINE')}
                        >
                            Terminées
                        </button>
                    </div>
                </div>
            </div>

            {/* Statistiques rapides */}
            <div className={styles.statsMiniGrid}>
                <div className={styles.statMiniCard}>
                    <div className={styles.statMiniValue}>{sessions.length}</div>
                    <div className={styles.statMiniLabel}>Total Sessions</div>
                </div>
                <div className={styles.statMiniCard}>
                    <div className={styles.statMiniValue} style={{ color: '#ef4444' }}>
                        {sessions.filter(s => s.statut === 'SUSPECT').length}
                    </div>
                    <div className={styles.statMiniLabel}>Suspectes</div>
                </div>
                <div className={styles.statMiniCard}>
                    <div className={styles.statMiniValue} style={{ color: '#f59e0b' }}>
                        {sessions.filter(s => s.statut === 'EN_COURS').length}
                    </div>
                    <div className={styles.statMiniLabel}>En cours</div>
                </div>
                <div className={styles.statMiniCard}>
                    <div className={styles.statMiniValue} style={{ color: '#10b981' }}>
                        {sessions.filter(s => s.statut === 'TERMINE').length}
                    </div>
                    <div className={styles.statMiniLabel}>Terminées</div>
                </div>
            </div>

            {/* Tableau des sessions */}
            <div className={styles.tableCard}>
                <div className={styles.tableHeader}>
                    <h3 className={styles.sectionTitle} style={{ marginBottom: 0 }}>
                        Détail des Sessions
                    </h3>
                    <button className={styles.actionBtn} onClick={fetchSessions} title="Rafraîchir">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20">
                            <path d="M23 4v6h-6"></path>
                            <path d="M1 20v-6h6"></path>
                            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10"></path>
                            <path d="M20.49 15a9 9 0 0 1-14.85 3.36L1 14"></path>
                        </svg>
                    </button>
                </div>

                <table className={styles.table}>
                    <thead>
                    <tr>
                        <th>Étudiant / Email</th>
                        <th>Examen</th>
                        <th>Score Suspicion</th>
                        <th>Détails Comportement</th>
                        <th>Statut</th>
                        <th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {filteredSessions.map(session => (
                        <tr key={session.id}>
                            <td>
                                <div className={styles.userCell}>
                                    <div className={styles.userAvatar}>
                                        {session.utilisateur?.prenom?.charAt(0)}{session.utilisateur?.nom?.charAt(0)}
                                    </div>
                                    <div>
                                        <div style={{ fontWeight: 600 }}>{session.utilisateur?.nom} {session.utilisateur?.prenom}</div>
                                        <div style={{ fontSize: '0.8rem', color: '#94A3B8' }}>{session.utilisateur?.email}</div>
                                    </div>
                                </div>
                            </td>
                            <td style={{ fontWeight: 500 }}>{session.examen?.titre}</td>
                            <td>
                  <span style={{
                      color: getScoreColor(session.scoreSuspicion),
                      fontWeight: 'bold',
                      fontSize: '1.1rem'
                  }}>
                    {session.scoreSuspicion}
                  </span>
                            </td>
                            <td>
                                <div className={styles.behaviorDetails}>
                    <span title="Changements d'onglet">
                      🔄 {session.nombreChangementsOnglet || 0}
                    </span>
                                    <span title="Déconnexions">
                      🔌 {session.nombreDeconnexions || 0}
                    </span>
                                    <span title="Tentatives de quitter">
                      🚪 {session.nombreTentativesQuitter || 0}
                    </span>
                                </div>
                            </td>
                            <td>
                  <span className={`${styles.statusBadge} ${getStatusBadgeClass(session.statut)}`}>
                    {getStatusText(session.statut)}
                  </span>
                            </td>
                            <td>
                                <button
                                    className={styles.actionBtn}
                                    title="Voir détails"
                                    onClick={() => {
                                        // Afficher les détails de la session
                                        console.log('Session details:', session);
                                        alert(`Session du ${new Date(session.heureConnexion).toLocaleString()}\nScore: ${session.scoreSuspicion}\nStatut: ${session.statut}`);
                                    }}
                                >
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18">
                                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                        <circle cx="12" cy="12" r="3"></circle>
                                    </svg>
                                </button>
                            </td>
                        </tr>
                    ))}
                    {filteredSessions.length === 0 && (
                        <tr>
                            <td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: '#64748B' }}>
                                Aucune session trouvée.
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminSurveillance;