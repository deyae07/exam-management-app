package com.pfa.exam_management.service;

import com.pfa.exam_management.model.*;
import com.pfa.exam_management.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CopieService {

    private final CopieRepository copieRepository;
    private final ExamenRepository examenRepository;
    private final UtilisateurRepository utilisateurRepository;

    // ─── Vérifier que l'examen appartient à l'enseignant connecté ────────────
    private void verifierPropriete(Examen examen, Long enseignantId) {
        if (examen.getEnseignant() == null || examen.getEnseignant().getId() != enseignantId) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cet examen ne vous appartient pas.");
        }
    }

    // ─── Récupérer les copies d'un examen (pour l'enseignant) ────────────────
    public List<Map<String, Object>> getCopiesByExamen(Long examenId, String email) {
        Utilisateur enseignant = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur non trouvé"));

        Examen examen = examenRepository.findById(examenId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Examen non trouvé"));

        verifierPropriete(examen, enseignant.getId());

        return copieRepository.findByExamenId(examenId).stream()
                .map(this::toMap)
                .toList();
    }

    // ─── Noter une copie (mettre corrigee = true) ─────────────────────────────
    @Transactional
    public Map<String, Object> noterCopie(Long copieId, float note, String commentaire, String email) {
        Utilisateur enseignant = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur non trouvé"));

        Copie copie = copieRepository.findById(copieId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Copie non trouvée"));

        verifierPropriete(copie.getExamen(), enseignant.getId());

        copie.setNote(note);
        copie.setCommentaire(commentaire);
        copie.setCorrigee(true);

        return toMap(copieRepository.save(copie));
    }

    // ─── DTO map (sans exposer l'entité JPA directement) ─────────────────────
    private Map<String, Object> toMap(Copie c) {
        return Map.of(
            "id", c.getId(),
            "note", c.getNote(),
            "corrigee", c.isCorrigee(),
            "commentaire", c.getCommentaire() != null ? c.getCommentaire() : "",
            "dateSoumission", c.getDateSoumission() != null ? c.getDateSoumission().toString() : "",
            "etudiantNom", c.getUtilisateur() != null ? c.getUtilisateur().getNom() : "",
            "etudiantPrenom", c.getUtilisateur() != null ? c.getUtilisateur().getPrenom() : "",
            "etudiantEmail", c.getUtilisateur() != null ? c.getUtilisateur().getEmail() : ""
        );
    }
}
