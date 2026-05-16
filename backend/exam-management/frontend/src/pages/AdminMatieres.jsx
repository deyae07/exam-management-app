import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const AdminMatieres = () => {
    const [viewMode, setViewMode] = useState('list');
    const [selectedMatiere, setSelectedMatiere] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    // Modals
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        nom: '',
        code: '',
        coefficient: 1,
        filiere: { id: '' }
    });

    const [matieres, setMatieres] = useState([]);
    const [filieres, setFilieres] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            setLoading(true);
            console.log('Chargement des données...');

            // Charger les matières et les filières uniquement
            const [matieresRes, filieresRes] = await Promise.all([
                api.get('/matieres'),
                api.get('/filieres')
            ]);

            console.log('Matières reçues:', matieresRes.data);
            console.log('Filières reçues:', filieresRes.data);

            const matieresData = matieresRes.data || [];
            const filieresData = filieresRes.data || [];

            setFilieres(filieresData);
            setMatieres(matieresData);

        } catch (err) {
            console.error('Erreur détaillée:', err);
            console.error('Response error:', err.response);
            alert(`Erreur: ${err.response?.data || err.message}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Filters
    const filteredMatieres = matieres.filter(m =>
        (m.nom || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (m.code || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (m.filiere?.nom || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleAddMatiere = async (e) => {
        e.preventDefault();
        try {
            console.log('Création matière:', formData);
            await api.post('/matieres', formData);
            setShowAddModal(false);
            setFormData({ nom: '', code: '', coefficient: 1, filiere: { id: '' } });
            fetchData();
        } catch (err) {
            console.error('Erreur lors de la création:', err);
            alert(err.response?.data || 'Erreur lors de la création');
        }
    };

    const handleEditMatiere = async (e) => {
        e.preventDefault();
        try {
            console.log('Modification matière:', formData);
            await api.put(`/matieres/${selectedMatiere.id}`, formData);
            setShowEditModal(false);
            fetchData();
        } catch (err) {
            console.error('Erreur lors de la modification:', err);
            alert(err.response?.data || 'Erreur lors de la modification');
        }
    };

    const handleDeleteMatiere = async () => {
        try {
            await api.delete(`/matieres/${selectedMatiere.id}`);
            setShowDeleteModal(false);
            setViewMode('list');
            fetchData();
        } catch (err) {
            console.error('Erreur lors de la suppression:', err);
            alert(err.response?.data || 'Erreur lors de la suppression');
        }
    };

    const openEdit = (matiere) => {
        setSelectedMatiere(matiere);
        setFormData({
            nom: matiere.nom,
            code: matiere.code,
            coefficient: matiere.coefficient,
            filiere: matiere.filiere || { id: '' }
        });
        setShowEditModal(true);
    };

    const openDelete = (matiere) => {
        setSelectedMatiere(matiere);
        setShowDeleteModal(true);
    };

    const openDetail = (matiere) => {
        setSelectedMatiere(matiere);
        setViewMode('detail');
    };

    // Helper pour obtenir le nom de la filière
    const getFiliereName = (filiere) => {
        if (!filiere) return 'Non assignée';
        return `${filiere.nom} (${filiere.semestre})`;
    };

    if (loading) {
        return (
            <div className="flex flex-col gap-6">
                <div className="bg-[#1E293B] border border-white/5 rounded-2xl p-8">
                    <div className="text-center text-[#94A3B8]">
                        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mb-4"></div>
                        <p>Chargement des matières...</p>
                    </div>
                </div>
            </div>
        );
    }

    // -----------------------------------------------------
    // DETAIL VIEW
    // -----------------------------------------------------
    if (viewMode === 'detail' && selectedMatiere) {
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
                                {selectedMatiere.nom || '—'}
                                <span className="text-xs font-mono bg-[#0F172A] px-3 py-1 rounded-full text-[#94A3B8] border border-white/10">
                                    {selectedMatiere.code}
                                </span>
                            </h2>
                            <p className="text-sm text-[#94A3B8] mt-0.5">
                                Coefficient: {selectedMatiere.coefficient} |
                                Filière: {selectedMatiere.filiere?.nom || 'Non assignée'}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button onClick={() => openEdit(selectedMatiere)} className="px-4 py-2 bg-[#1E293B] border border-white/10 text-[#F8FAFC] rounded-lg hover:bg-white/5 transition-colors flex items-center gap-2">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                            Modifier
                        </button>
                        <button onClick={() => openDelete(selectedMatiere)} className="px-4 py-2 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg hover:bg-red-500/20 transition-colors flex items-center gap-2">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                            Supprimer
                        </button>
                    </div>
                </div>

                {/* Informations */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    <div className="bg-[#1E293B] border border-white/5 rounded-2xl p-5">
                        <p className="text-sm font-medium text-[#94A3B8] mb-2">Code</p>
                        <p className="text-2xl font-bold text-[#F8FAFC] font-mono">{selectedMatiere.code}</p>
                    </div>
                    <div className="bg-[#1E293B] border border-white/5 rounded-2xl p-5">
                        <p className="text-sm font-medium text-[#94A3B8] mb-2">Coefficient</p>
                        <p className="text-2xl font-bold text-[#F8FAFC]">{selectedMatiere.coefficient}</p>
                    </div>
                    <div className="bg-[#1E293B] border border-white/5 rounded-2xl p-5">
                        <p className="text-sm font-medium text-[#94A3B8] mb-2">Filière</p>
                        <p className="text-2xl font-bold text-[#F8FAFC]">{selectedMatiere.filiere?.nom || 'Non assignée'}</p>
                        <p className="text-sm text-[#94A3B8] mt-1">{selectedMatiere.filiere?.semestre}</p>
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
                <h2 className="text-2xl font-bold text-[#F8FAFC]">Gestion des Matières</h2>
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <div className="relative flex-1 md:w-80 max-w-md">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                        <input
                            type="text"
                            placeholder="Rechercher une matière..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-[#1E293B] border border-white/10 rounded-lg text-[#F8FAFC] placeholder-[#94A3B8] focus:outline-none focus:border-[#3B82F6] transition-colors"
                        />
                    </div>
                    <button
                        onClick={() => { setFormData({ nom: '', code: '', coefficient: 1, filiere: { id: '' } }); setShowAddModal(true); }}
                        className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 shrink-0 shadow-lg shadow-blue-500/20"
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                        Nouvelle Matière
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="bg-[#1E293B] border border-white/5 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                        <tr className="border-b border-white/5 bg-[#0F172A]/30">
                            <th className="py-4 px-6 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Code</th>
                            <th className="py-4 px-6 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Matière</th>
                            <th className="py-4 px-6 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider text-center">Coefficient</th>
                            <th className="py-4 px-6 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">Filière</th>
                            <th className="py-4 px-6 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider text-right">Actions</th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                        {filteredMatieres.length > 0 ? (
                            filteredMatieres.map(matiere => (
                                <tr key={matiere.id} className="hover:bg-white/[0.02] transition-colors">
                                    <td className="py-5 px-6">
                                        <span className="font-mono text-sm font-semibold text-[#3B82F6]">{matiere.code}</span>
                                    </td>
                                    <td className="py-5 px-6">
                                        <span className="font-semibold text-[#F8FAFC] text-base">{matiere.nom}</span>
                                    </td>
                                    <td className="py-5 px-6 text-center">
                                            <span className="inline-flex items-center justify-center w-12 h-8 rounded-lg bg-purple-500/10 text-purple-400 font-bold text-sm">
                                                {matiere.coefficient}
                                            </span>
                                    </td>
                                    <td className="py-5 px-6">
                                            <span className="text-[#94A3B8] text-sm">
                                                {getFiliereName(matiere.filiere)}
                                            </span>
                                    </td>
                                    <td className="py-5 px-6">
                                        <div className="flex items-center justify-end gap-2">
                                            <button onClick={() => openDetail(matiere)} className="p-2 text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/10 rounded-lg transition-colors" title="Voir détails">
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                                            </button>
                                            <button onClick={() => openEdit(matiere)} className="p-2 text-[#94A3B8] hover:text-[#3B82F6] hover:bg-blue-500/10 rounded-lg transition-colors" title="Modifier">
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                                            </button>
                                            <button onClick={() => openDelete(matiere)} className="p-2 text-[#94A3B8] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors" title="Supprimer">
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" className="p-8 text-center text-[#94A3B8]">
                                    Aucune matière trouvée.
                                </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Add/Edit */}
            {(showAddModal || showEditModal) && (
                <div className="fixed inset-0 bg-[#0F172A]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-[#1E293B] border border-white/10 rounded-2xl w-full max-w-lg shadow-2xl">
                        <div className="p-6 border-b border-white/5 flex items-center justify-between">
                            <h3 className="text-xl font-bold text-[#F8FAFC]">{showAddModal ? 'Nouvelle Matière' : 'Modifier la Matière'}</h3>
                            <button onClick={() => {setShowAddModal(false); setShowEditModal(false)}} className="text-[#94A3B8] hover:text-[#F8FAFC]">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>
                        </div>
                        <form onSubmit={showAddModal ? handleAddMatiere : handleEditMatiere}>
                            <div className="p-6 flex flex-col gap-5">
                                <div>
                                    <label className="text-sm font-medium text-[#94A3B8]">Code *</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.code}
                                        onChange={e => setFormData({...formData, code: e.target.value.toUpperCase()})}
                                        className="w-full mt-2 bg-[#0F172A] border border-white/10 rounded-lg px-4 py-2.5 text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6]"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-[#94A3B8]">Nom *</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.nom}
                                        onChange={e => setFormData({...formData, nom: e.target.value})}
                                        className="w-full mt-2 bg-[#0F172A] border border-white/10 rounded-lg px-4 py-2.5 text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6]"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-[#94A3B8]">Coefficient *</label>
                                    <input
                                        type="number"
                                        step="0.5"
                                        required
                                        value={formData.coefficient}
                                        onChange={e => setFormData({...formData, coefficient: parseFloat(e.target.value)})}
                                        className="w-full mt-2 bg-[#0F172A] border border-white/10 rounded-lg px-4 py-2.5 text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6]"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-[#94A3B8]">Filière *</label>
                                    <select
                                        required
                                        value={formData.filiere.id || ''}
                                        onChange={e => setFormData({...formData, filiere: { id: parseInt(e.target.value) }})}
                                        className="w-full mt-2 bg-[#0F172A] border border-white/10 rounded-lg px-4 py-2.5 text-[#F8FAFC] focus:outline-none focus:border-[#3B82F6]"
                                    >
                                        <option value="">Sélectionner une filière</option>
                                        {filieres.map(filiere => (
                                            <option key={filiere.id} value={filiere.id}>
                                                {filiere.nom} - {filiere.semestre}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="p-6 border-t border-white/5 flex justify-end gap-3">
                                <button type="button" onClick={() => {setShowAddModal(false); setShowEditModal(false)}} className="px-5 py-2.5 rounded-lg border border-white/10 text-[#F8FAFC] hover:bg-white/5">
                                    Annuler
                                </button>
                                <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white">
                                    {showAddModal ? 'Créer' : 'Enregistrer'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Delete */}
            {showDeleteModal && (
                <div className="fixed inset-0 bg-[#0F172A]/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-[#1E293B] border border-white/10 rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center">
                        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-4 text-red-500">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                        </div>
                        <h3 className="text-xl font-bold text-[#F8FAFC] mb-2">Supprimer la matière ?</h3>
                        <p className="text-[#94A3B8] mb-6">
                            Êtes-vous sûr de vouloir supprimer <strong className="text-[#F8FAFC]">{selectedMatiere?.nom}</strong> ?
                        </p>
                        <div className="flex justify-center gap-3">
                            <button onClick={() => setShowDeleteModal(false)} className="px-5 py-2.5 rounded-lg border border-white/10 text-[#F8FAFC] hover:bg-white/5">
                                Annuler
                            </button>
                            <button onClick={handleDeleteMatiere} className="px-5 py-2.5 rounded-lg bg-red-500 hover:bg-red-600 text-white">
                                Supprimer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminMatieres;