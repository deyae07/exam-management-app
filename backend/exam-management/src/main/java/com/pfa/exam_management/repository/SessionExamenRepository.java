package com.pfa.exam_management.repository;

import com.pfa.exam_management.model.SessionExamen;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SessionExamenRepository extends JpaRepository<SessionExamen, Long> {
}
