package com.pfa.exam_management.repository;

import com.pfa.exam_management.model.Semestre;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SemestreRepository extends JpaRepository<Semestre, Long> {
    List<Semestre> findByFiliereId(Long filiereId);
}
