package com.pfa.exam_management.repository;

import com.pfa.exam_management.model.Filiere;
import com.pfa.exam_management.model.Matiere;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MatiereRepository extends JpaRepository<Matiere, Long> {
    List<Matiere> findByFiliereId(Long filiereId);

}
