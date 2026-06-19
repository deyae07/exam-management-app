package com.pfa.exam_management.repository;

import com.pfa.exam_management.model.SessionExamen;
import com.pfa.exam_management.model.StatutSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SessionExamenRepository extends JpaRepository<SessionExamen, Long> {

    // Trouver la session active d'un étudiant pour un examen donné
    Optional<SessionExamen> findByUtilisateurIdAndExamenIdAndStatut(
            Long utilisateurId, Long examenId, StatutSession statut
    );
    // Toutes les sessions suspectes — utile pour le dashboard admin
    List<SessionExamen> findByFlagSuspectTrue();

    // Toutes les sessions d'un étudiant
    List<SessionExamen> findByUtilisateurId(Long utilisateurId);

    // Toutes les sessions d'un examen
    List<SessionExamen> findByExamenId(Long examenId);

    Optional<SessionExamen> findFirstByUtilisateurIdAndExamenIdOrderByIdDesc(Long utilisateurId, Long examenId);
}
