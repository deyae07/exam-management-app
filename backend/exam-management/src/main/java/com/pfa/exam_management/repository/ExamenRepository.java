package com.pfa.exam_management.repository;

import com.pfa.exam_management.model.Examen;
import com.pfa.exam_management.model.StatutExamen;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ExamenRepository extends JpaRepository<Examen, Long> {
    List<Examen> findByFiliereIdAndDateExamen(Long filiereId, LocalDate dateExamen);
    List<Examen> findByFiliereId(Long filiereId);
    List<Examen> findByStatut(StatutExamen statut);
    List<Examen> findByDateExamen(LocalDate date);
    List<Examen> findBySemestreId(Long semestreId);
    List<Examen> findByEnseignantId(Long enseignantId);

    @Query("SELECT e FROM Examen e LEFT JOIN FETCH e.matiere m WHERE e.semestre.id = :semestreId")
    List<Examen> findBySemestreIdWithMatiere(@Param("semestreId") Long semestreId);

    @Query("SELECT e FROM Examen e LEFT JOIN FETCH e.matiere m WHERE e.filiere.id = :filiereId AND e.semestre.id = :semestreId")
    List<Examen> findByFiliereIdAndSemestreIdWithMatiere(
            @Param("filiereId") Long filiereId,
            @Param("semestreId") Long semestreId
    );
}

