package com.pfa.exam_management.repository;

import com.pfa.exam_management.model.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuestionRepository extends JpaRepository<Question, Long> {
    List<Question> findByExamenIdOrderByOrdre(Long examenId);
}

