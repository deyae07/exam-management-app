package com.pfa.exam_management.service;

import com.pfa.exam_management.exception.ConflitExamenException;
import com.pfa.exam_management.model.Examen;
import com.pfa.exam_management.model.StatutExamen;
import com.pfa.exam_management.repository.ExamenRepository;
import com.pfa.exam_management.repository.CopieRepository;
import com.pfa.exam_management.repository.UtilisateurRepository;
import com.pfa.exam_management.repository.QuestionRepository;
import com.pfa.exam_management.repository.SessionExamenRepository;
import com.pfa.exam_management.model.Role;
import com.pfa.exam_management.model.Utilisateur;
import com.pfa.exam_management.model.Question;
import com.pfa.exam_management.model.SessionExamen;
import com.pfa.exam_management.model.Copie;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;
import java.util.Collections;

import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ExamenService {

    @Autowired
    private ExamenRepository examenRepository;
    @Autowired
    private NotificationService notificationService;
    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private SessionExamenRepository sessionExamenRepository;

    @Autowired
    private SessionEtudiantService sessionEtudiantService;

    @Autowired
    private CopieRepository copieRepository;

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
                    if (utilisateur.getFiliere() != null) {
                        if (utilisateur.getSemestre() != null) {
                            return examenRepository.findByFiliereIdAndSemestreIdWithMatiere(utilisateur.getFiliere().getId(), utilisateur.getSemestre().getId());
                        } else {
                            return examenRepository.findByFiliereId(utilisateur.getFiliere().getId());
                        }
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
        Examen saved = examenRepository.save(examen);
        
        if (saved.getStatut() == StatutExamen.PLANIFIE || saved.getStatut() == StatutExamen.PUBLIE) {
            notificationService.envoyerConvocationGroupee(saved);
        }
        return saved;
    }

    // existing = ce qui est en base, updated = ce qui vient de React
    public Examen updateExamen(Long id, Examen updated) {
        Examen existing = examenRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Examen non trouvé"));

        StatutExamen oldStatut = existing.getStatut();
        
        existing.setTitre(updated.getTitre());
        existing.setDateExamen(updated.getDateExamen());
        existing.setHeureDebut(updated.getHeureDebut());
        existing.setDuree(updated.getDuree());
        existing.setStatut(updated.getStatut());
        existing.setFiliere(updated.getFiliere());
        existing.setMatiere(updated.getMatiere());
        existing.setSemestre(updated.getSemestre());

        verifierConflits(existing); // on sauvegarde existing, pas updated

        Examen saved = examenRepository.save(existing); // on sauvegarde existing, pas updated
        
        if (oldStatut == StatutExamen.BROUILLON && 
           (saved.getStatut() == StatutExamen.PLANIFIE || saved.getStatut() == StatutExamen.PUBLIE)) {
            notificationService.envoyerConvocationGroupee(saved);
        }
        
        return saved;
    }

    @Transactional
    public void deleteExamen(Long id) {
        // Supprimer d'abord les copies (cascades vers reponsesEtudiants)
        List<Copie> copies = copieRepository.findByExamenId(id);
        if (!copies.isEmpty()) {
            copieRepository.deleteAll(copies);
        }

        // Supprimer les questions (cascades vers reponses)
        List<Question> questions = questionRepository.findByExamenIdOrderByOrdre(id);
        if (!questions.isEmpty()) {
            questionRepository.deleteAll(questions);
        }

        // Supprimer les sessions examens
        List<SessionExamen> sessions = sessionExamenRepository.findByExamenId(id);
        if (!sessions.isEmpty()) {
            sessionExamenRepository.deleteAll(sessions);
        }

        examenRepository.deleteById(id);
    }

    public Examen assignerEnseignant(Long examenId, Long enseignantId) {
        Examen examen = examenRepository.findById(examenId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Examen non trouvé"));

        Utilisateur enseignant = utilisateurRepository.findById(enseignantId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur non trouvé"));

        if (enseignant.getRole() != Role.ENSEIGNANT) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'utilisateur sélectionné n'a pas le rôle ENSEIGNANT");
        }

        examen.setEnseignant(enseignant);
        return examenRepository.save(examen);
    }

    public List<Examen> getMesExamens(String email) {
        Utilisateur enseignant = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur non trouvé"));
        return examenRepository.findByEnseignantId(enseignant.getId());
    }

    public List<Examen> getExamensByFiliere(Long filiereId) {
        return examenRepository.findByFiliereId(filiereId);
    }

    public List<Map<String, Object>> getMesExamensEtudiant(String email) {
        Utilisateur etudiant = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur non trouvé"));

        if (etudiant.getRole() != Role.ETUDIANT) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Accès réservé aux étudiants.");
        }

        if (etudiant.getFiliere() == null) {
            return Collections.emptyList();
        }

        List<Examen> examens;
        if (etudiant.getSemestre() != null) {
            examens = examenRepository.findByFiliereIdAndSemestreIdWithMatiere(
                    etudiant.getFiliere().getId(),
                    etudiant.getSemestre().getId()
            );
        } else {
            examens = examenRepository.findByFiliereId(etudiant.getFiliere().getId());
        }

        return examens.stream().map(examen -> toExamenEtudiantMap(examen, etudiant)).toList();
    }

    private Map<String, Object> toExamenEtudiantMap(Examen examen, Utilisateur etudiant) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", examen.getId());
        map.put("titre", examen.getTitre());
        map.put("dateExamen", examen.getDateExamen() != null ? examen.getDateExamen().toString() : "");
        map.put("heureDebut", examen.getHeureDebut() != null ? examen.getHeureDebut().toString() : "");
        map.put("duree", examen.getDuree());
        map.put("statut", examen.getStatut() != null ? examen.getStatut().name() : "");
        map.put("matiereNom", examen.getMatiere() != null ? examen.getMatiere().getNom() : "");
        map.put("statutSession", sessionEtudiantService.determinerStatutAffiche(etudiant, examen));
        map.put("copieSoumise", copieRepository.existsByUtilisateurIdAndExamenId(etudiant.getId(), examen.getId()));
        return map;
    }
    private void verifierConflits(Examen nouvelExamen) {
        System.out.println("=== VERIFICATION CONFLITS ===");
        if (nouvelExamen.getFiliere() == null || nouvelExamen.getDateExamen() == null) {
            return;
        }
        System.out.println("Filiere ID : " + nouvelExamen.getFiliere().getId());
        System.out.println("Date : " + nouvelExamen.getDateExamen());

        // 1. Récupère tous les examens de la même filière
        List<Examen> examensExistants = examenRepository
                .findByFiliereId(nouvelExamen.getFiliere().getId());

        System.out.println("Examens de la filière trouvés : " + examensExistants.size());

        // 2. Vérifie les contraintes pour chaque examen existant
        for (Examen existant : examensExistants) {
            // Ignorer l'examen en cours de modification
            if (existant.getId() != null && existant.getId().equals(nouvelExamen.getId())) {
                continue;
            }
            if (existant.getDateExamen() == null) {
                continue;
            }

            long joursDiff = Math.abs(java.time.temporal.ChronoUnit.DAYS.between(nouvelExamen.getDateExamen(), existant.getDateExamen()));

            // Contrainte 2 & 3: écart minimum de 2 jours
            if (joursDiff < 2) {
                String errorMsg;
                if (joursDiff == 0) {
                    // Même jour
                    LocalTime finNouvel = nouvelExamen.getHeureDebut()
                            .plusMinutes(nouvelExamen.getDuree());
                    LocalTime finExistant = existant.getHeureDebut()
                            .plusMinutes(existant.getDuree());
                    boolean chevauchement =
                            nouvelExamen.getHeureDebut().isBefore(finExistant) &&
                                    finNouvel.isAfter(existant.getHeureDebut());

                    if (chevauchement) {
                        errorMsg = "Conflit détecté : Double emploi (les horaires se chevauchent) avec l'examen '" + existant.getTitre() + "' le " + existant.getDateExamen();
                    } else {
                        errorMsg = "Conflit détecté : Deux examens de la même filière ne peuvent pas être programmés le même jour (Examen existant: '" + existant.getTitre() + "')";
                    }
                } else {
                    // Écart de 1 jour
                    errorMsg = "Conflit détecté : Le délai minimum de 2 jours n'est pas respecté avec l'examen '" + existant.getTitre() + "' (programmé le " + existant.getDateExamen() + ")";
                }

                notificationService.envoyerAlertConflit(
                        adminEmail,
                        errorMsg
                );
                throw new ConflitExamenException(errorMsg);
            }
        }
    }
}