package com.pfa.exam_management.service;

import com.pfa.exam_management.model.Utilisateur;
import com.pfa.exam_management.repository.UtilisateurRepository;
import com.pfa.exam_management.model.Role;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class UtilisateurService {

    @Autowired
    private UtilisateurRepository utilisateurRepository;
    
    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private com.pfa.exam_management.repository.FiliereRepository filiereRepository;

    @Autowired
    private com.pfa.exam_management.repository.SemestreRepository semestreRepository;

    // 1. Récupérer tous les utilisateurs
    public List<Utilisateur> getAllUtilisateurs() {
        utilisateurRepository.findAll();
        return utilisateurRepository.findAll();
    }

    // 2. Récupérer par id
    public Optional<Utilisateur> getUtilisateurById(Long id) {
        utilisateurRepository.findById(id);
        return utilisateurRepository.findById(id);
    }

    // 3. Modifier un utilisateur
    public Utilisateur updateUtilisateur(Long id, Utilisateur updated) {
        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        utilisateur.setNom(updated.getNom());
        utilisateur.setPrenom(updated.getPrenom());
        utilisateur.setEmail(updated.getEmail());
        utilisateur.setRole(updated.getRole());
        
        if (updated.getFiliere() != null && updated.getFiliere().getId() != null) {
            utilisateur.setFiliere(filiereRepository.findById(updated.getFiliere().getId()).orElse(null));
        } else {
            utilisateur.setFiliere(null);
        }

        if (updated.getSemestre() != null && updated.getSemestre().getId() != null) {
            utilisateur.setSemestre(semestreRepository.findById(updated.getSemestre().getId()).orElse(null));
        } else {
            utilisateur.setSemestre(null);
        }

        if (utilisateur.getRole() == Role.ETUDIANT) {
            if (utilisateur.getFiliere() == null || utilisateur.getSemestre() == null) {
                throw new RuntimeException("Un étudiant doit obligatoirement être affecté à une filière et un semestre.");
            }
        }
        
        if (updated.getMotDePasse() != null && !updated.getMotDePasse().isEmpty()) {
            utilisateur.setMotDePasse(passwordEncoder.encode(updated.getMotDePasse()));
        }

        return utilisateurRepository.save(utilisateur);
    }

    // 4. Supprimer
    public void deleteUtilisateur(Long id) {
utilisateurRepository.deleteById(id);    }

    // 5. Activer / Désactiver
    public Utilisateur toggleActif(Long id) {
        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

        utilisateur.setActive(!utilisateur.isActive());

        return utilisateurRepository.save(utilisateur);
    }

    // 6. Récupérer les utilisateurs par rôle
    public List<Utilisateur> getUtilisateursByRole(Role role) {
        return utilisateurRepository.findByRole(role);
    }
}