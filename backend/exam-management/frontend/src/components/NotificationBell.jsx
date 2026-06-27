import React, { useState, useEffect, useRef } from 'react';
import api from '../api/axios'; // En supposant que le fichier axios s'appelle ainsi
import '../pages/DashboardEtudiant.module.css'; // On utilisera un style minimal ou Tailwind si disponible

const NotificationBell = () => {
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        fetchNotifications();
        
        // Fermer le menu si on clique en dehors
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchNotifications = async () => {
        try {
            // Utiliser le bon endpoint
            const res = await api.get('/notifications');
            if (res.data) {
                setNotifications(res.data);
            }
        } catch (error) {
            console.error("Erreur lors de la récupération des notifications:", error);
        }
    };

    const handleMarkAsRead = async (id, event) => {
        event.stopPropagation();
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(notifications.map(n => 
                n.id === id ? { ...n, statut: 'LU' } : n
            ));
        } catch (error) {
            console.error("Erreur lors de la mise à jour de la notification:", error);
        }
    };

    const toggleDropdown = () => {
        setIsOpen(!isOpen);
    };

    const unreadCount = notifications.filter(n => n.statut === 'NON_LU').length;

    // Formatage de la date
    const formatDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    };

    return (
        <div className="relative" ref={dropdownRef} style={{ position: 'relative', display: 'inline-block' }}>
            <button 
                onClick={toggleDropdown}
                style={{ 
                    background: 'none', border: 'none', cursor: 'pointer', 
                    position: 'relative', padding: '8px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
            >
                {/* Icône Cloche SVG */}
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                </svg>
                
                {unreadCount > 0 && (
                    <span style={{
                        position: 'absolute',
                        top: '0px',
                        right: '0px',
                        backgroundColor: '#ef4444', // rouge vif
                        color: 'white',
                        borderRadius: '50%',
                        padding: '2px 6px',
                        fontSize: '10px',
                        fontWeight: 'bold',
                        border: '2px solid white'
                    }}>
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div style={{
                    position: 'absolute',
                    top: '100%',
                    right: '0',
                    marginTop: '8px',
                    width: '320px',
                    backgroundColor: 'white',
                    borderRadius: '8px',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
                    border: '1px solid #e5e7eb',
                    zIndex: 50,
                    maxHeight: '400px',
                    overflowY: 'auto'
                }}>
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid #e5e7eb', backgroundColor: '#f9fafb', borderTopLeftRadius: '8px', borderTopRightRadius: '8px' }}>
                        <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 'bold', color: '#111827' }}>Notifications</h3>
                    </div>
                    
                    {notifications.length === 0 ? (
                        <div style={{ padding: '24px', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>
                            Aucune notification
                        </div>
                    ) : (
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            {notifications.map(notif => (
                                <div 
                                    key={notif.id} 
                                    style={{ 
                                        padding: '16px', 
                                        borderBottom: '1px solid #e5e7eb',
                                        backgroundColor: notif.statut === 'NON_LU' ? '#eff6ff' : 'white',
                                        cursor: 'pointer',
                                        transition: 'background-color 0.2s'
                                    }}
                                    onClick={(e) => {
                                        if (notif.statut === 'NON_LU') {
                                            handleMarkAsRead(notif.id, e);
                                        }
                                    }}
                                >
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                                        <h4 style={{ margin: 0, fontSize: '14px', fontWeight: notif.statut === 'NON_LU' ? 'bold' : '500', color: '#1f2937' }}>
                                            {notif.type}
                                        </h4>
                                        {notif.statut === 'NON_LU' && (
                                            <span style={{ width: '8px', height: '8px', backgroundColor: '#3b82f6', borderRadius: '50%', flexShrink: 0, marginTop: '4px' }}></span>
                                        )}
                                    </div>
                                    <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#4b5563', lineHeight: '1.4' }}>
                                        {notif.message}
                                    </p>
                                    <span style={{ fontSize: '11px', color: '#9ca3af' }}>
                                        {formatDate(notif.dateEnvoi)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default NotificationBell;
