import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import styles from './AdminUsers.module.css';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [viewModal, setViewModal] = useState(null);
  const [editModal, setEditModal] = useState(null);
  const [deleteModal, setDeleteModal] = useState(null);

  // Form states for Edit
  const [editForm, setEditForm] = useState({
    nom: '', prenom: '', email: '', role: '', filiereId: '', motDePasse: ''
  });

  const fetchData = async () => {
    try {
      const [usersRes, filieresRes] = await Promise.all([
        api.get('/utilisateurs'),
        api.get('/filieres')
      ]);
      setUsers(usersRes.data);
      setFilieres(filieresRes.data);
    } catch (err) {
      console.error("Erreur lors du chargement", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleActive = async (id) => {
    try {
      await api.patch(`/utilisateurs/${id}/toggle`);
      setUsers(users.map(u => u.id === id ? { ...u, active: !u.active } : u));
    } catch (err) {
      console.error("Erreur toggle actif", err);
      alert("Erreur lors de la modification du statut.");
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/utilisateurs/${deleteModal.id}`);
      setUsers(users.filter(u => u.id !== deleteModal.id));
      setDeleteModal(null);
    } catch (err) {
      console.error("Erreur suppression", err);
      alert("Erreur lors de la suppression.");
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        nom: editForm.nom,
        prenom: editForm.prenom,
        email: editForm.email,
        role: editForm.role,
        filiere: editForm.filiereId ? { id: parseInt(editForm.filiereId) } : null
      };

      if (editForm.motDePasse) {
        payload.motDePasse = editForm.motDePasse;
      }

      const res = await api.put(`/utilisateurs/${editModal.id}`, payload);
      setUsers(users.map(u => u.id === editModal.id ? res.data : u));
      setEditModal(null);
    } catch (err) {
      console.error("Erreur modification", err);
      alert("Erreur lors de la modification.");
    }
  };

  const openEditModal = (user) => {
    setEditForm({
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      role: user.role,
      filiereId: user.filiere?.id || '',
      motDePasse: '' // Empty by default, only sent if typed
    });
    setEditModal(user);
  };

  if (loading) return <div style={{ color: '#94A3B8' }}>Chargement des utilisateurs...</div>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>Gestion des Utilisateurs</h2>
      </div>

      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Utilisateur</th>
              <th>Email</th>
              <th>Rôle</th>
              <th>Filière</th>
              <th>Statut</th>
              <th style={{ textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>
                  <div className={styles.userCell}>
                    <div className={styles.userAvatar}>
                      {user.prenom?.charAt(0)}{user.nom?.charAt(0)}
                    </div>
                    <div className={styles.userName}>{user.nom} {user.prenom}</div>
                  </div>
                </td>
                <td style={{ color: '#94A3B8' }}>{user.email}</td>
                <td>
                  <span className={`${styles.roleBadge} ${user.role === 'ADMIN' ? styles.roleAdmin : styles.roleEtudiant}`}>
                    {user.role}
                  </span>
                </td>
                <td style={{ color: '#94A3B8' }}>{user.filiere ? user.filiere.nomFiliere : '-'}</td>
                <td>
                  <span className={`${styles.statusBadge} ${user.active ? styles.statusActive : styles.statusSuspended}`}>
                    {user.active ? 'Actif' : 'Suspendu'}
                  </span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div className={styles.actionButtons}>
                    <button className={styles.iconBtn} onClick={() => setViewModal(user)} title="Voir détails">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    </button>
                    <button className={styles.iconBtn} onClick={() => openEditModal(user)} title="Modifier">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    </button>
                    <button className={styles.iconBtn} onClick={() => handleToggleActive(user.id)} title={user.active ? "Suspendre" : "Activer"}>
                      {user.active ? (
                        <svg viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" width="18" height="18"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="9" x2="15" y2="15"></line><line x1="15" y1="9" x2="9" y2="15"></line></svg>
                      ) : (
                        <svg viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" width="18" height="18"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                      )}
                    </button>
                    <button className={`${styles.iconBtn} ${styles.dangerBtn}`} onClick={() => setDeleteModal(user)} title="Supprimer">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="18" height="18"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* VIEW MODAL */}
      {viewModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Détails de l'utilisateur</h3>
              <button className={styles.closeBtn} onClick={() => setViewModal(null)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="24" height="24"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Nom complet :</span>
                <span className={styles.detailValue}>{viewModal.nom} {viewModal.prenom}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Email :</span>
                <span className={styles.detailValue}>{viewModal.email}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Rôle :</span>
                <span className={styles.detailValue}>{viewModal.role}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Filière :</span>
                <span className={styles.detailValue}>{viewModal.filiere ? viewModal.filiere.nomFiliere : 'Aucune'}</span>
              </div>
              <div className={styles.detailRow}>
                <span className={styles.detailLabel}>Statut :</span>
                <span className={styles.detailValue}>{viewModal.active ? 'Actif' : 'Suspendu'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {editModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Modifier l'utilisateur</h3>
              <button className={styles.closeBtn} onClick={() => setEditModal(null)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="24" height="24"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <form onSubmit={handleEditSubmit}>
              <div className={styles.modalBody}>
                <div className={styles.formGroup}>
                  <label>Nom</label>
                  <input type="text" value={editForm.nom} onChange={e => setEditForm({...editForm, nom: e.target.value})} required />
                </div>
                <div className={styles.formGroup}>
                  <label>Prénom</label>
                  <input type="text" value={editForm.prenom} onChange={e => setEditForm({...editForm, prenom: e.target.value})} required />
                </div>
                <div className={styles.formGroup}>
                  <label>Email</label>
                  <input type="email" value={editForm.email} onChange={e => setEditForm({...editForm, email: e.target.value})} required />
                </div>
                <div className={styles.formGroup}>
                  <label>Rôle</label>
                  <select value={editForm.role} onChange={e => setEditForm({...editForm, role: e.target.value})} required>
                    <option value="ETUDIANT">Étudiant</option>
                    <option value="ADMIN">Administrateur</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Filière</label>
                  <select value={editForm.filiereId} onChange={e => setEditForm({...editForm, filiereId: e.target.value})}>
                    <option value="">Aucune</option>
                    {filieres.map(f => <option key={f.id} value={f.id}>{f.nomFiliere}</option>)}
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Réinitialiser Mot de passe (laisser vide pour ne pas modifier)</label>
                  <input type="password" placeholder="Nouveau mot de passe..." value={editForm.motDePasse} onChange={e => setEditForm({...editForm, motDePasse: e.target.value})} />
                </div>
              </div>
              <div className={styles.modalFooter}>
                <button type="button" className={styles.btnSecondary} onClick={() => setEditModal(null)}>Annuler</button>
                <button type="submit" className={styles.btnPrimary}>Sauvegarder</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {deleteModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent} style={{ maxWidth: '400px' }}>
            <div className={styles.modalBody} style={{ textAlign: 'center', padding: '2rem' }}>
              <div style={{ color: '#ef4444', marginBottom: '1rem' }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="48" height="48"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
              </div>
              <h3 style={{ margin: '0 0 0.5rem', color: '#F8FAFC' }}>Supprimer l'utilisateur ?</h3>
              <p style={{ color: '#94A3B8', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Cette action est irréversible. Toutes les données de <strong>{deleteModal.nom} {deleteModal.prenom}</strong> seront effacées.
              </p>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <button className={styles.btnSecondary} onClick={() => setDeleteModal(null)}>Annuler</button>
                <button className={styles.btnDanger} onClick={handleDelete}>Oui, supprimer</button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminUsers;
