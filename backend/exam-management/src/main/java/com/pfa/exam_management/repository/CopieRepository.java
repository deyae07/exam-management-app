package com.pfa.exam_management.repository;

import com.pfa.exam_management.model.Copie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CopieRepository extends JpaRepository<Copie, Long> {
}
