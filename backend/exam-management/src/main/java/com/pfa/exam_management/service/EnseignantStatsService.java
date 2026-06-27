package com.pfa.exam_management.service;

import com.pfa.exam_management.dto.EnseignantStatsDTO;
import com.pfa.exam_management.model.Utilisateur;
import com.pfa.exam_management.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class EnseignantStatsService {

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    public EnseignantStatsDTO getDashboardStats(String email) {
        Optional<Utilisateur> enseignantOpt = utilisateurRepository.findByEmail(email);
        if (!enseignantOpt.isPresent()) {
            throw new RuntimeException("Enseignant non trouvé pour cet email");
        }
        
        Long enseignantId = enseignantOpt.get().getId();
        
        long etudiantsSuivis = utilisateurRepository.countStudentsByEnseignantExams(enseignantId);
        
        return new EnseignantStatsDTO(etudiantsSuivis);
    }
}
