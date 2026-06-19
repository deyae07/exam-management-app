package com.pfa.exam_management.service;

import com.pfa.exam_management.model.*;
import com.pfa.exam_management.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class SessionEtudiantService {

    private final SessionExamenRepository sessionExamenRepository;
    private final CopieRepository copieRepository;

    public boolean estDansFenetreExamen(Examen examen) {
        if ((examen.getStatut() != StatutExamen.PUBLIE && examen.getStatut() != StatutExamen.PLANIFIE) 
            || examen.getDateExamen() == null || examen.getHeureDebut() == null) {
            return false;
        }
        LocalDateTime debut = LocalDateTime.of(examen.getDateExamen(), examen.getHeureDebut());
        LocalDateTime fin = debut.plusMinutes(examen.getDuree());
        LocalDateTime now = LocalDateTime.now();
        return !now.isBefore(debut) && now.isBefore(fin);
    }

    public SessionExamen verifierSessionEnCours(Long utilisateurId, Long examenId) {
        Optional<SessionExamen> sessionOpt = sessionExamenRepository
                .findFirstByUtilisateurIdAndExamenIdOrderByIdDesc(utilisateurId, examenId);

        if (sessionOpt.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Aucune session active. Veuillez démarrer l'examen.");
        }

        SessionExamen session = sessionOpt.get();
        StatutSession statut = session.getStatut();

        if (statut != StatutSession.EN_COURS && statut != StatutSession.SUSPECT) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "La session n'est pas EN_COURS.");
        }

        if (!estDansFenetreExamen(session.getExamen())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "La fenêtre de passage de l'examen est fermée.");
        }

        return session;
    }

    public String determinerStatutAffiche(Utilisateur etudiant, Examen examen) {
        if (copieRepository.existsByUtilisateurIdAndExamenId(etudiant.getId(), examen.getId())) {
            return "TERMINE";
        }

        Optional<SessionExamen> sessionOpt = sessionExamenRepository
                .findFirstByUtilisateurIdAndExamenIdOrderByIdDesc(etudiant.getId(), examen.getId());

        if (sessionOpt.isPresent() && sessionOpt.get().getStatut() == StatutSession.TERMINE) {
            return "TERMINE";
        }

        if (estDansFenetreExamen(examen)) {
            if (sessionOpt.isEmpty() || sessionOpt.get().getStatut() == StatutSession.EN_COURS || sessionOpt.get().getStatut() == StatutSession.SUSPECT) {
                return "ACCESSIBLE";
            }
        }

        return "BLOQUE";
    }

    public Map<String, Object> sessionToMap(Optional<SessionExamen> sessionOpt) {
        if (sessionOpt.isEmpty()) {
            return Map.of();
        }
        SessionExamen s = sessionOpt.get();
        Map<String, Object> map = new HashMap<>();
        map.put("id", s.getId());
        map.put("statut", s.getStatut().name());
        map.put("heureConnexion", s.getHeureConnexion() != null ? s.getHeureConnexion().toString() : "");
        map.put("heureFin", s.getHeureFin() != null ? s.getHeureFin().toString() : "");
        return map;
    }
}
