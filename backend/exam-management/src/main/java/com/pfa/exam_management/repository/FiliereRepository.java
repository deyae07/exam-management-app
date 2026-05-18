package com.pfa.exam_management.repository;

import com.pfa.exam_management.model.Filiere;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FiliereRepository extends JpaRepository<Filiere, Long> {
    @Query("SELECT DISTINCT f FROM Filiere f LEFT JOIN FETCH f.semestres")
    List<Filiere> findAllWithSemestres();
}
