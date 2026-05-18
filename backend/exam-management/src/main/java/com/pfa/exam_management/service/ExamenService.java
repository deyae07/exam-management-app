package com.pfa.exam_management.service;

import com.pfa.exam_management.exception.ConflitExamenException;
import com.pfa.exam_management.model.Examen;
import com.pfa.exam_management.repository.ExamenRepository;
import com.pfa.exam_management.repository.UtilisateurRepository;
import com.pfa.exam_management.model.Role;
import com.pfa.exam_management.model.Utilisateur;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import java.util.Collections;

import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Service
public class ExamenService {

    @Autowired
    private ExamenRepository examenRepository;
    @Autowired
    private NotificationService notificationService;
    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Value("${admin.email}")
    private String adminEmail;

    public List<Examen> getAllExamens() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getName())) {
            String email = auth.getName();
            Optional<Utilisateur> optUser = utilisateurRepository.findByEmail(email);
            if (optUser.isPresent()) {
                Utilisateur utilisateur = optUser.get();
                if (utilisateur.getRole() == Role.ETUDIANT) {
                    if (utilisateur.getSemestre() != null) {
                        return examenRepository.findBySemestreIdWithMatiere(utilisateur.getSemestre().getId());
                    } else {
                        return Collections.emptyList();
                    }
                }
            }
        }
        return examenRepository.findAll();
    }

    // Optional<Examen> — pas Examen directement
    public Optional<Examen> getExamenById(Long id) {
        return examenRepository.findById(id);
    }

    public Examen createExamen(Examen examen) {
        verifierConflits(examen);
        return examenRepository.save(examen);
    }

    // existing = ce qui est en base, updated = ce qui vient de React
    public Examen updateExamen(Long id, Examen updated) {
        Examen existing = examenRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Examen non trouvé"));

        existing.setTitre(updated.getTitre());
        existing.setDateExamen(updated.getDateExamen());
        existing.setHeureDebut(updated.getHeureDebut());
        existing.setDuree(updated.getDuree());
        existing.setStatut(updated.getStatut());

        return examenRepository.save(existing); // on sauvegarde existing, pas updated
    }

    public void deleteExamen(Long id) {
        examenRepository.deleteById(id);
    }

    public List<Examen> getExamensByFiliere(Long filiereId) {
        return examenRepository.findByFiliereId(filiereId);
    }
    private void verifierConflits(Examen nouvelExamen) {
        System.out.println("=== VERIFICATION CONFLITS ===");
        System.out.println("Filiere ID : " + nouvelExamen.getFiliere().getId());
        System.out.println("Date : " + nouvelExamen.getDateExamen());

        // 1. Récupère tous les examens du même jour et de la même filière
        List<Examen> examensExistants = examenRepository
                .findByFiliereIdAndDateExamen(
                        nouvelExamen.getFiliere().getId(),
                        nouvelExamen.getDateExamen()
                );

        System.out.println("Examens trouvés : " + examensExistants.size());

        // 2. Calcule l'heure de fin du nouvel examen
        LocalTime finNouvel = nouvelExamen.getHeureDebut()
                .plusMinutes(nouvelExamen.getDuree());

        // 3. Pour chaque examen existant, vérifie le chevauchement
        for (Examen existant : examensExistants) {
            LocalTime finExistant = existant.getHeureDebut()
                    .plusMinutes(existant.getDuree());

            boolean chevauchement =
                    nouvelExamen.getHeureDebut().isBefore(finExistant) &&
                            finNouvel.isAfter(existant.getHeureDebut());

            if (chevauchement) {
                notificationService.envoyerAlertConflit(
                        adminEmail,
                        "Conflit avec l'examen : " + existant.getTitre()
                );
                throw new ConflitExamenException(
                        "Conflit détecté avec l'examen : " + existant.getTitre()
                );
            }
        }
    }
}