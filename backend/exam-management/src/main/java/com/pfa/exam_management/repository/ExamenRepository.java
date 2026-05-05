package com.pfa.exam_management.repository;

import com.pfa.exam_management.model.Examen;
import com.pfa.exam_management.model.StatutExamen;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ExamenRepository extends JpaRepository<Examen, Long> {
    List<Examen> findByFiliereIdAndDateExamen(Long filiereId, LocalDate dateExamen);
    List<Examen> findByFiliereId(Long filiereId);
    List<Examen> findByStatut(StatutExamen statut);
    List<Examen> findByDateExamen(LocalDate date);

}
