import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const AdminUsers = () => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    nom: '', prenom: '', email: '', role: 'ETUDIANT', filiereId: '', semestreId: '', motDePasse: '', active: true
  });

  const [users, setUsers] = useState([]);
  const [filieres, setFilieres] = useState([]);
  const [semestres, setSemestres] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [usersRes, filieresRes, semestresRes] = await Promise.all([
        api.get('/utilisateurs'),
        api.get('/filieres'),
        api.get('/semestres')
      ]);
      setUsers(Array.isArray(usersRes.data) ? usersRes.data : usersRes.data?.content || []);
      setFilieres(Array.isArray(filieresRes.data) ? filieresRes.data : filieresRes.data?.content || []);
      setSemestres(Array.isArray(semestresRes.data) ? semestresRes.data : semestresRes.data?.content || []);
    } catch (err) {
      console.error('Erreur lors du chargement des données:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const hasAdmin = users.some(u => u.role === 'ADMIN');

  // Filters
  const filteredUsers = users.filter(u => {
    const fullName = `${u.nom || ''} ${u.prenom || ''}`.toLowerCase();
    const matchesSearch = fullName.includes(searchQuery.toLowerCase()) ||
                          (u.email || '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = filterRole ? u.role === filterRole : true;
    const matchesStatus = filterStatus ? (filterStatus === 'active' ? u.active : !u.active) : true;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const getRoleStyle = (role) => {
    switch(role) {
      case 'ADMIN': return 'bg-red-500/20 text-red-400 border border-red-500/30';
      case 'RESPONSABLE': return 'bg-orange-500/20 text-orange-400 border border-orange-500/30';
      case 'ENSEIGNANT': return 'bg-purple-500/20 text-purple-400 border border-purple-500/30';
      case 'ETUDIANT': return 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border border-slate-500/30';
    }
  };

  const getRoleLabel = (role) => {
    switch(role) {
      case 'ADMIN': return 'Administrateur';
      case 'RESPONSABLE': return 'Resp. Examens';
      case 'ENSEIGNANT': return 'Professeur';
      case 'ETUDIANT': return 'Étudiant';
      default: return role || '—';
    }
  };

  const handleToggleActive = async (id) => {
    const userToToggle = users.find(u => u.id === id);
    if (userToToggle && userToToggle.role === 'ADMIN' && userToToggle.active) {
      alert("Impossible de suspendre le compte Administrateur principal.");
      return;
    }
    try {
      await api.patch(`/utilisateurs/${id}/toggle`);
      fetchData();
    } catch (err) {
      console.error('Erreur toggle actif:', err);
      alert('Erreur lors de la modification du statut');
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      // Find the filiere object to send the correct structure
      const filiereObj = filieres.find(f => f.id === parseInt(formData.filiereId)) || null;
      const semestreObj = semestres.find(s => s.id === parseInt(formData.semestreId)) || null;

      const newUser = {
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
        motDePasse: formData.motDePasse,
        role: formData.role,
        filiere: filiereObj,
        semestre: semestreObj,
        active: true
      };

      await api.post('/auth/register', newUser);
      setShowAddModal(false);
      resetForm();
      fetchData();
    } catch (err) {
      console.error('Erreur création utilisateur:', err);
      alert(err.response?.data || 'Erreur lors de la création de l\'utilisateur');
    }
  };

  const handleEditUser = async (e) => {
    e.preventDefault();
    try {
      const filiereObj = filieres.find(f => f.id === parseInt(formData.filiereId)) || null;
      const semestreObj = semestres.find(s => s.id === parseInt(formData.semestreId)) || null;
      const updatedUser = {
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
        role: formData.role,
        filiere: filiereObj,
        semestre: semestreObj,
        active: formData.active
      };
      if (formData.motDePasse) {
        updatedUser.motDePasse = formData.motDePasse;
      }
      await api.put(`/utilisateurs/${selectedUser.id}`, updatedUser);
      setShowEditModal(false);
      setSelectedUser(null);
      fetchData();
    } catch (err) {
      console.error('Erreur modification utilisateur:', err);
      alert('Erreur lors de la modification de l\'utilisateur');
    }
  };

  const handleDeleteUser = async () => {
    if (selectedUser.role === 'ADMIN') {
      alert("Impossible de supprimer le compte Administrateur principal.");
      setShowDeleteModal(false);
      return;
    }
    try {
      await api.delete(`/utilisateurs/${selectedUser.id}`);
      setShowDeleteModal(false);
      setSelectedUser(null);
      fetchData();
    } catch (err) {
      console.error('Erreur suppression utilisateur:', err);
      alert('Erreur lors de la suppression de l\'utilisateur');
    }
  };

  const openEdit = (user) => {
    setSelectedUser(user);
    setFormData({
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      role: user.role,
      filiereId: user.filiere ? user.filiere.id : '',
      semestreId: user.semestre ? user.semestre.id : '',
      motDePasse: '',
      active: user.active
    });
    setShowEditModal(true);
  };

  const openDelete = (user) => {
    if (user.role === 'ADMIN') {
      alert("Impossible de supprimer le compte Administrateur principal.");
      return;
    }
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  const openView = (user) => {
    setSelectedUser(user);
    setShowViewModal(true);
  };

  const resetForm = () => {
    setFormData({ nom: '', prenom: '', email: '', role: 'ETUDIANT', filiereId: '', semestreId: '', motDePasse: '', active: true });
  };

  return (
    <div className="flex flex-col gap-6 animate-[fadeIn_0.3s_ease]">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-2xl font-bold text-[#F8FAFC]">Gestion des Utilisateurs</h2>
          <button
            onClick={() => { resetForm(); setShowAddModal(true); }}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 shadow-lg shadow-blue-500/20 shrink-0"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>
            Nouvel Utilisateur
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 bg-[#1E293B] p-4 rounded-2xl border border-white/5 shadow-md">
          <div className="relative flex-1 max-w-md">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input
              type="text"
              placeholder="Rechercher par nom ou email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-[#0F172A] border border-white/10 rounded-xl text-[#F8FAFC] placeholder-[#94A3B8] focus:outline-none focus:border-[#3B82F6] transition-colors"
              style={{ paddingLeft: '2.5rem' }}
            />
          </div>
          <div className="flex gap-4">
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="bg-[#0F172A] border border-white/10 rounded-xl px-4 py-2.5 text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6] transition-colors"
            >
              <option value="">Tous les rôles</option>
              <option value="ADMIN">Administrateur</option>
              <option value="RESPONSABLE">Resp. Examens</option>
              <option value="ENSEIGNANT">Professeur</option>
              <option value="ETUDIANT">Étudiant</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-[#0F172A] border border-white/10 rounded-xl px-4 py-2.5 text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6] transition-colors"
            >
              <option value="">Tous les statuts</option>
              <option value="active">Actif</option>
              <option value="suspended">Suspendu</option>
            </select>
          </div>
        </div>
      </div>



      {/* Table */}
      <div className="bg-[#1E293B] border border-white/5 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-[#0F172A]/30">
                <th className="py-4 px-6 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Utilisateur</th>
                <th className="py-4 px-6 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Rôle</th>
                <th className="py-4 px-6 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Filière</th>
                <th className="py-4 px-6 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider text-center">Statut</th>
                <th className="py-4 px-6 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredUsers.map(user => (
                <tr key={user.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-5 px-6">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-500/20 flex items-center justify-center font-bold shrink-0">
                        {user.prenom?.[0]}{user.nom?.[0]}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-[#F8FAFC]">{user.nom || '—'} {user.prenom || ''}</span>
                        <span className="text-sm text-[#94A3B8]">{user.email || '—'}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-5 px-6">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${getRoleStyle(user.role)}`}>
                      {getRoleLabel(user.role)}
                    </span>
                  </td>
                  <td className="py-5 px-6 text-sm text-[#94A3B8]">
                    {user.filiere?.nom || '—'}
                  </td>
                  <td className="py-5 px-6 text-center">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                      user.active ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-orange-500/10 text-orange-500 border-orange-500/20'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${user.active ? 'bg-green-500' : 'bg-orange-500'}`}></span>
                      {user.active ? 'Actif' : 'Suspendu'}
                    </span>
                  </td>
                  <td className="py-5 px-6">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openView(user)} className="p-2 text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/10 rounded-lg transition-colors" title="Voir détails">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                      </button>
                      <button onClick={() => openEdit(user)} className="p-2 text-[#94A3B8] hover:text-[#3B82F6] hover:bg-blue-500/10 rounded-lg transition-colors" title="Modifier">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                      </button>
                      <button onClick={() => handleToggleActive(user.id)} className={`p-2 rounded-lg transition-colors ${user.active ? 'text-[#94A3B8] hover:text-orange-500 hover:bg-orange-500/10' : 'text-orange-500 bg-orange-500/10 hover:bg-orange-500/20'}`} title={user.active ? "Suspendre" : "Activer"}>
                        {user.active ? (
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="9" y1="9" x2="15" y2="15"></line><line x1="15" y1="9" x2="9" y2="15"></line></svg>
                        ) : (
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                        )}
                      </button>
                      <button onClick={() => openDelete(user)} className="p-2 text-[#94A3B8] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors" title="Supprimer">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-[#94A3B8]">
                    Aucun utilisateur trouvé.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODALS */}

      {/* ADD / EDIT MODAL */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-[#0F172A]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease]">
          <div className="bg-[#1E293B] border border-white/10 rounded-2xl w-full max-w-2xl shadow-2xl flex flex-col overflow-hidden">
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-[#0F172A]/30">
              <h3 className="text-xl font-bold text-[#F8FAFC]">{showAddModal ? 'Nouvel Utilisateur' : 'Modifier Utilisateur'}</h3>
              <button onClick={() => {setShowAddModal(false); setShowEditModal(false)}} className="text-[#94A3B8] hover:text-[#F8FAFC] transition-colors p-1 rounded-lg hover:bg-white/5">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <form onSubmit={showAddModal ? handleAddUser : handleEditUser}>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-[#94A3B8]">Nom</label>
                  <input type="text" required value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} className="bg-[#0F172A] border border-white/10 rounded-xl px-4 py-2.5 text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6]" placeholder="Doe" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-[#94A3B8]">Prénom</label>
                  <input type="text" required value={formData.prenom} onChange={e => setFormData({...formData, prenom: e.target.value})} className="bg-[#0F172A] border border-white/10 rounded-xl px-4 py-2.5 text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6]" placeholder="John" />
                </div>
                <div className="flex flex-col gap-2 md:col-span-2">
                  <label className="text-sm font-medium text-[#94A3B8]">Email</label>
                  <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="bg-[#0F172A] border border-white/10 rounded-xl px-4 py-2.5 text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6]" placeholder="john.doe@univ.edu" />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-[#94A3B8]">Rôle</label>
                  <select
                    value={formData.role}
                    onChange={e => setFormData({...formData, role: e.target.value})}
                    className="bg-[#0F172A] border border-white/10 rounded-xl px-4 py-2.5 text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6]"
                    disabled={showEditModal && selectedUser?.role === 'ADMIN'}
                  >
                    <option value="ETUDIANT">Étudiant</option>
                    <option value="ENSEIGNANT">Professeur</option>
                    <option value="RESPONSABLE">Responsable des examens</option>
                    <option value="ADMIN">Administrateur</option>
                  </select>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-[#94A3B8]">Filière</label>
                  <select
                    value={formData.filiereId}
                    onChange={e => setFormData({...formData, filiereId: e.target.value, semestreId: ''})}
                    className="bg-[#0F172A] border border-white/10 rounded-xl px-4 py-2.5 text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6]"
                    disabled={formData.role === 'ADMIN'}
                  >
                    <option value="">Aucune</option>
                    {filieres.map(f => (
                      <option key={f.id} value={f.id}>{f.nom || '—'}</option>
                    ))}
                  </select>
                </div>

                {formData.role === 'ETUDIANT' && (
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-medium text-[#94A3B8]">Semestre</label>
                    <select
                      value={formData.semestreId}
                      onChange={e => setFormData({...formData, semestreId: e.target.value})}
                      className="bg-[#0F172A] border border-white/10 rounded-xl px-4 py-2.5 text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6]"
                    >
                      <option value="">Aucun</option>
                      {semestres
                        .filter(s => !formData.filiereId || (s.filiere && s.filiere.id === parseInt(formData.filiereId)))
                        .map(s => (
                          <option key={s.id} value={s.id}>{s.nom || '—'}</option>
                        ))
                      }
                    </select>
                  </div>
                )}

                <div className="flex flex-col gap-2 md:col-span-2">
                  <label className="text-sm font-medium text-[#94A3B8]">
                    {showAddModal ? "Mot de passe" : "Réinitialiser le mot de passe (optionnel)"}
                  </label>
                  <input
                    type="password"
                    required={showAddModal}
                    value={formData.motDePasse}
                    onChange={e => setFormData({...formData, motDePasse: e.target.value})}
                    className="bg-[#0F172A] border border-white/10 rounded-xl px-4 py-2.5 text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6]"
                    placeholder="Saisir un mot de passe..."
                  />
                </div>

                {showEditModal && selectedUser?.role !== 'ADMIN' && (
                  <div className="flex flex-col gap-2 md:col-span-2">
                    <label className="text-sm font-medium text-[#94A3B8]">Statut du compte</label>
                    <label className="flex items-center gap-3 cursor-pointer mt-1">
                      <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${formData.active ? 'bg-green-500' : 'bg-slate-600'}`}>
                        <input type="checkbox" className="sr-only" checked={formData.active} onChange={(e) => setFormData({...formData, active: e.target.checked})} />
                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.active ? 'translate-x-6' : 'translate-x-1'}`} />
                      </div>
                      <span className="text-sm text-[#F8FAFC]">{formData.active ? 'Compte Actif' : 'Compte Suspendu'}</span>
                    </label>
                  </div>
                )}
              </div>
              <div className="p-6 border-t border-white/5 flex justify-end gap-3 bg-[#0F172A]/30">
                <button type="button" onClick={() => {setShowAddModal(false); setShowEditModal(false)}} className="px-5 py-2.5 rounded-xl border border-white/10 text-[#F8FAFC] hover:bg-white/5 font-medium transition-colors">
                  Annuler
                </button>
                <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium transition-colors shadow-lg shadow-blue-500/20">
                  {showAddModal ? 'Créer l\'utilisateur' : 'Enregistrer les modifications'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-[#0F172A]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease]">
          <div className="bg-[#1E293B] border border-white/10 rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4 text-red-500">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            </div>
            <h3 className="text-xl font-bold text-[#F8FAFC] mb-2">Supprimer l'utilisateur ?</h3>
            <p className="text-[#94A3B8] mb-6 text-sm">
              Toutes les données de <strong className="text-[#F8FAFC]">{selectedUser?.nom} {selectedUser?.prenom}</strong> seront effacées. Cette action est irréversible.
            </p>
            <div className="flex justify-center gap-3">
              <button onClick={() => setShowDeleteModal(false)} className="px-5 py-2.5 rounded-xl border border-white/10 text-[#F8FAFC] hover:bg-white/5 font-medium transition-colors">
                Annuler
              </button>
              <button onClick={handleDeleteUser} className="px-5 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-medium transition-colors shadow-lg shadow-red-500/20">
                Oui, supprimer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VIEW MODAL */}
      {showViewModal && selectedUser && (
        <div className="fixed inset-0 bg-[#0F172A]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease]">
          <div className="bg-[#1E293B] border border-white/10 rounded-2xl w-full max-w-md shadow-2xl flex flex-col overflow-hidden">
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-[#0F172A]/30">
              <h3 className="text-xl font-bold text-[#F8FAFC]">Profil Utilisateur</h3>
              <button onClick={() => setShowViewModal(false)} className="text-[#94A3B8] hover:text-[#F8FAFC] transition-colors p-1 rounded-lg hover:bg-white/5">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <div className="p-6 flex flex-col gap-6">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-2xl bg-blue-500/20 text-blue-400 border border-blue-500/20 flex items-center justify-center font-bold text-2xl shrink-0">
                  {selectedUser.prenom?.[0]}{selectedUser.nom?.[0]}
                </div>
                <div>
                  <h4 className="text-lg font-bold text-[#F8FAFC]">{selectedUser.nom || '—'} {selectedUser.prenom || ''}</h4>
                  <p className="text-[#94A3B8]">{selectedUser.email || '—'}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Rôle</span>
                  <div>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${getRoleStyle(selectedUser.role)}`}>
                      {getRoleLabel(selectedUser.role)}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Filière</span>
                  <span className="text-[#F8FAFC] font-medium">{selectedUser.filiere?.nom || '—'}</span>
                </div>
                {selectedUser.role === 'ETUDIANT' && (
                  <div className="flex flex-col gap-1">
                    <span className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Semestre</span>
                    <span className="text-[#F8FAFC] font-medium">{selectedUser.semestre?.nom || '—'}</span>
                  </div>
                )}
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Statut</span>
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <span className={`w-2 h-2 rounded-full ${selectedUser.active ? 'bg-green-500' : 'bg-orange-500'}`}></span>
                    <span className={selectedUser.active ? 'text-green-500' : 'text-orange-500'}>
                      {selectedUser.active ? 'Compte Actif' : 'Compte Suspendu'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-white/5 flex justify-end bg-[#0F172A]/30">
              <button onClick={() => setShowViewModal(false)} className="px-5 py-2.5 rounded-xl border border-white/10 text-[#F8FAFC] hover:bg-white/5 font-medium transition-colors w-full">
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminUsers;
