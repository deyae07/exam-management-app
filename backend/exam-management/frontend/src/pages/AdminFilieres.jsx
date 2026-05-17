import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const AdminFilieres = () => {
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'detail'
  const [selectedFiliere, setSelectedFiliere] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({ nom: '', semestre: '', active: true });

  const [filieres, setFilieres] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [allExams, setAllExams] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [filieresRes, usersRes, examsRes] = await Promise.all([
        api.get('/filieres'),
        api.get('/utilisateurs'),
        api.get('/examens')
      ]);

      const toArray = (d) => Array.isArray(d) ? d : d?.content || d?.data || [];

      const filieresData = toArray(filieresRes.data);
      const usersData = toArray(usersRes.data);
      const examsData = toArray(examsRes.data);

      setAllUsers(usersData);
      setAllExams(examsData);

      // Compute counts for each filiere
      const enhancedFilieres = filieresData.map(f => ({
        ...f,
        studentsCount: usersData.filter(u => u.filiere?.id === f.id && u.role === 'ETUDIANT').length,
        teachersCount: usersData.filter(u => u.filiere?.id === f.id && u.role === 'ENSEIGNANT').length,
        activeExams: examsData.filter(e => e.filiere?.id === f.id && e.statut === 'PUBLIE').length,
        scheduledExams: examsData.filter(e => e.filiere?.id === f.id && e.statut === 'PLANIFIE').length,
        teachers: usersData.filter(u => u.filiere?.id === f.id && u.role === 'ENSEIGNANT'),
        exams: examsData.filter(e => e.filiere?.id === f.id)
      }));

      setFilieres(enhancedFilieres);

      // If we are in detail view, update the selected filiere
      if (selectedFiliere) {
        const updated = enhancedFilieres.find(f => f.id === selectedFiliere.id);
        if (updated) setSelectedFiliere(updated);
      }

    } catch (err) {
      console.error('Erreur lors du chargement des filières:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filters
  const filteredFilieres = filieres.filter(f => 
    (f.nom || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (f.semestre || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddFiliere = async (e) => {
    e.preventDefault();
    try {
      await api.post('/filieres', formData);
      setShowAddModal(false);
      setFormData({ nom: '', semestre: '', active: true });
      fetchData();
    } catch (err) {
      console.error('Erreur lors de la création de la filière:', err);
    }
  };

  const handleEditFiliere = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/filieres/${selectedFiliere.id}`, formData);
      setShowEditModal(false);
      fetchData();
    } catch (err) {
      console.error('Erreur lors de la modification de la filière:', err);
    }
  };

  const handleDeleteFiliere = async () => {
    try {
      await api.delete(`/filieres/${selectedFiliere.id}`);
      setShowDeleteModal(false);
      setViewMode('list');
      fetchData();
    } catch (err) {
      console.error('Erreur lors de la suppression de la filière:', err);
    }
  };

  const openEdit = (filiere) => {
    setSelectedFiliere(filiere);
    setFormData({ 
      nom: filiere.nom, 
      semestre: filiere.semestre,
      active: filiere.active
    });
    setShowEditModal(true);
  };

  const openDelete = (filiere) => {
    setSelectedFiliere(filiere);
    setShowDeleteModal(true);
  };

  const openDetail = (filiere) => {
    setSelectedFiliere(filiere);
    setViewMode('detail');
  };

  // -----------------------------------------------------
  // DETAIL VIEW
  // -----------------------------------------------------
  if (viewMode === 'detail' && selectedFiliere) {
    return (
      <div className="flex flex-col gap-6 animate-[fadeIn_0.3s_ease]">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setViewMode('list')}
              className="p-2 bg-[#1E293B] border border-white/5 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/5 transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
            </button>
            <div>
              <h2 className="text-2xl font-bold text-[#F8FAFC] flex items-center gap-3">
                {selectedFiliere.nom || '—'}
                <span className={`text-xs font-bold px-3 py-1 rounded-full border ${selectedFiliere.active ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-orange-500/10 text-orange-400 border-orange-500/20'}`}>
                  {selectedFiliere.active ? 'Active' : 'Suspendue'}
                </span>
              </h2>
              <p className="text-sm text-[#94A3B8] mt-0.5">Semestre : {selectedFiliere.semestre || '—'}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => openEdit(selectedFiliere)} className="px-4 py-2 bg-[#1E293B] border border-white/10 text-[#F8FAFC] rounded-lg hover:bg-white/5 transition-colors flex items-center gap-2">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              Modifier
            </button>
            <button onClick={() => openDelete(selectedFiliere)} className="px-4 py-2 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg hover:bg-red-500/20 transition-colors flex items-center gap-2">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              Supprimer
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { label: 'Étudiants', value: selectedFiliere.studentsCount, icon: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></>, color: 'text-blue-500', bg: 'bg-blue-500/10' },
            { label: 'Enseignants', value: selectedFiliere.teachersCount, icon: <><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></>, color: 'text-purple-500', bg: 'bg-purple-500/10' },
            { label: 'Examens Actifs', value: selectedFiliere.activeExams, icon: <><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></>, color: 'text-orange-500', bg: 'bg-orange-500/10' },
            { label: 'Examens Program.', value: selectedFiliere.scheduledExams, icon: <><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></>, color: 'text-green-500', bg: 'bg-green-500/10' }
          ].map((stat, i) => (
            <div key={i} className="bg-[#1E293B] border border-white/5 rounded-2xl p-5 flex items-center gap-4 hover:-translate-y-1 transition-transform">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${stat.bg} ${stat.color}`}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6">{stat.icon}</svg>
              </div>
              <div>
                <p className="text-sm font-medium text-[#94A3B8]">{stat.label}</p>
                <p className="text-2xl font-bold text-[#F8FAFC]">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Content Lists */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Teachers List */}
          <div className="bg-[#1E293B] border border-white/5 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-[#F8FAFC] mb-4">Enseignants Assignés</h3>
            {selectedFiliere.teachers.length > 0 ? (
              <div className="flex flex-col gap-3">
                {selectedFiliere.teachers.map(t => (
                  <div key={t.id} className="flex items-center gap-4 p-3 rounded-xl bg-[#0F172A]/50 border border-white/5">
                    <div className="w-10 h-10 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center font-bold">
                      {t.prenom?.[0]}{t.nom?.[0]}
                    </div>
                    <div>
                      <p className="text-[#F8FAFC] font-medium">{t.nom} {t.prenom}</p>
                      <p className="text-[#94A3B8] text-sm">{t.email}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[#94A3B8] text-center py-6 italic text-sm">Aucun enseignant assigné.</p>
            )}
          </div>

          {/* Exams List */}
          <div className="bg-[#1E293B] border border-white/5 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-[#F8FAFC] mb-4">Examens Récents</h3>
            {selectedFiliere.exams.length > 0 ? (
              <div className="flex flex-col gap-3">
                {selectedFiliere.exams.map(e => (
                  <div key={e.id} className="flex items-center justify-between p-3 rounded-xl bg-[#0F172A]/50 border border-white/5">
                    <div>
                      <p className="text-[#F8FAFC] font-medium">{e.titre}</p>
                      <p className="text-[#94A3B8] text-sm">{new Date(e.dateExamen).toLocaleDateString()}</p>
                    </div>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${e.statut === 'PLANIFIE' ? 'bg-orange-500/10 text-orange-500' : 'bg-green-500/10 text-green-500'}`}>
                      {e.statut}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[#94A3B8] text-center py-6 italic text-sm">Aucun examen trouvé.</p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // -----------------------------------------------------
  // LIST VIEW
  // -----------------------------------------------------
  return (
    <div className="flex flex-col gap-6 animate-[fadeIn_0.3s_ease]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-[#F8FAFC]">Gestion des Filières</h2>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-80 max-w-md">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
            <input 
              type="text" 
              placeholder="Rechercher une filière..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-[#1E293B] border border-white/10 rounded-lg text-[#F8FAFC] placeholder-[#94A3B8] focus:outline-none focus:border-[#3B82F6] transition-colors"
              style={{ paddingLeft: '2.5rem' }}
            />
          </div>
          <button 
            onClick={() => { setFormData({nom:'', semestre:'', active:true}); setShowAddModal(true); }}
            className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 shrink-0 shadow-lg shadow-blue-500/20"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            Nouvelle Filière
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-[#1E293B] border border-white/5 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-[#0F172A]/30">
                <th className="py-4 px-6 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Filière</th>
                <th className="py-4 px-6 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Semestre</th>
                <th className="py-4 px-6 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider text-center">Étudiants</th>
                <th className="py-4 px-6 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider text-center">Statut</th>
                <th className="py-4 px-6 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredFilieres.map(filiere => (
                <tr key={filiere.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-5 px-6">
                    <span className="font-semibold text-[#F8FAFC] text-base">{filiere.nom || '—'}</span>
                  </td>
                  <td className="py-5 px-6">
                    <span className="text-[#94A3B8]">{filiere.semestre || '—'}</span>
                  </td>
                  <td className="py-5 px-6 text-center">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-blue-500/10 text-blue-400 font-bold text-sm">
                      {filiere.studentsCount || 0}
                    </span>
                  </td>
                  <td className="py-5 px-6 text-center">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                      filiere.active ? 'bg-green-500/10 text-green-500 border-green-500/20' : 'bg-orange-500/10 text-orange-500 border-orange-500/20'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${filiere.active ? 'bg-green-500' : 'bg-orange-500'}`}></span>
                      {filiere.active ? 'Active' : 'Suspendue'}
                    </span>
                  </td>
                  <td className="py-5 px-6">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => openDetail(filiere)} className="p-2 text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/10 rounded-lg transition-colors" title="Voir détails">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                      </button>
                      <button onClick={() => openEdit(filiere)} className="p-2 text-[#94A3B8] hover:text-[#3B82F6] hover:bg-blue-500/10 rounded-lg transition-colors" title="Modifier">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                      </button>
                      <button onClick={() => openDelete(filiere)} className="p-2 text-[#94A3B8] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors" title="Supprimer">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredFilieres.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-[#94A3B8]">
                    Aucune filière trouvée.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODALS */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-[#0F172A]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease]">
          <div className="bg-[#1E293B] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl flex flex-col overflow-hidden">
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-[#0F172A]/30">
              <h3 className="text-xl font-bold text-[#F8FAFC]">{showAddModal ? 'Nouvelle Filière' : 'Modifier la Filière'}</h3>
              <button onClick={() => {setShowAddModal(false); setShowEditModal(false)}} className="text-[#94A3B8] hover:text-[#F8FAFC] transition-colors p-1 rounded-lg hover:bg-white/5">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            <form onSubmit={showAddModal ? handleAddFiliere : handleEditFiliere}>
              <div className="p-6 flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-[#94A3B8]">Nom de la filière</label>
                  <input type="text" required value={formData.nom} onChange={e => setFormData({...formData, nom: e.target.value})} className="bg-[#0F172A] border border-white/10 rounded-lg px-4 py-2.5 text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6]" placeholder="Ex: Génie Informatique" />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-[#94A3B8]">Semestre</label>
                  <input type="text" required value={formData.semestre} onChange={e => setFormData({...formData, semestre: e.target.value})} className="bg-[#0F172A] border border-white/10 rounded-lg px-4 py-2.5 text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6]" placeholder="Ex: S1, S2, etc." />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-[#94A3B8]">Statut</label>
                  <label className="flex items-center gap-3 cursor-pointer mt-1">
                    <div className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${formData.active ? 'bg-green-500' : 'bg-slate-600'}`}>
                      <input type="checkbox" className="sr-only" checked={formData.active} onChange={(e) => setFormData({...formData, active: e.target.checked})} />
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${formData.active ? 'translate-x-6' : 'translate-x-1'}`} />
                    </div>
                    <span className="text-sm text-[#F8FAFC]">{formData.active ? 'Active' : 'Suspendue'}</span>
                  </label>
                </div>
              </div>
              <div className="p-6 border-t border-white/5 flex justify-end gap-3 bg-[#0F172A]/30">
                <button type="button" onClick={() => {setShowAddModal(false); setShowEditModal(false)}} className="px-5 py-2.5 rounded-lg border border-white/10 text-[#F8FAFC] hover:bg-white/5 font-medium transition-colors">
                  Annuler
                </button>
                <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-medium transition-colors shadow-lg shadow-blue-500/20">
                  {showAddModal ? 'Créer la filière' : 'Enregistrer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 bg-[#0F172A]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease]">
          <div className="bg-[#1E293B] border border-white/10 rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4 text-red-500">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            </div>
            <h3 className="text-xl font-bold text-[#F8FAFC] mb-2">Supprimer la filière ?</h3>
            <p className="text-[#94A3B8] mb-6 text-sm">
              Êtes-vous sûr de vouloir supprimer la filière <strong className="text-[#F8FAFC]">{selectedFiliere?.nom}</strong> ? Cette action est irréversible.
            </p>
            <div className="flex justify-center gap-3">
              <button onClick={() => setShowDeleteModal(false)} className="px-5 py-2.5 rounded-lg border border-white/10 text-[#F8FAFC] hover:bg-white/5 font-medium transition-colors">
                Annuler
              </button>
              <button onClick={handleDeleteFiliere} className="px-5 py-2.5 rounded-lg bg-red-500 hover:bg-red-600 text-white font-medium transition-colors shadow-lg shadow-red-500/20">
                Oui, supprimer
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminFilieres;
