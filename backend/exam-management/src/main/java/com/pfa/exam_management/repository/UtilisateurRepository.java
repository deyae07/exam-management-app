package com.pfa.exam_management.repository;

import com.pfa.exam_management.model.Filiere;
import com.pfa.exam_management.model.Role;
import com.pfa.exam_management.model.Semestre;
import com.pfa.exam_management.model.Utilisateur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {
    Optional<Utilisateur> findByEmail(String email);
    List<Utilisateur> findByFiliere(Filiere filiere);
    List<Utilisateur> findByFiliereId(Long filiereId);
    List<Utilisateur> findByFiliereAndSemestre(Filiere filiere, Semestre semestre);
    List<Utilisateur> findByFiliereIdAndSemestreId(Long filiereId, Long semestreId);
    List<Utilisateur> findByFiliereAndRoleAndActiveTrue(Filiere filiere, Role role);
    List<Utilisateur> findBySemestre(Semestre semestre);
    List<Utilisateur> findByRole(Role role);

    @org.springframework.data.jpa.repository.Query("SELECT COUNT(DISTINCT u) FROM Utilisateur u WHERE u.role = 'ETUDIANT' AND EXISTS (SELECT 1 FROM Examen e WHERE e.enseignant.id = :enseignantId AND e.filiere = u.filiere AND e.semestre = u.semestre)")
    long countStudentsByEnseignantExams(@org.springframework.data.repository.query.Param("enseignantId") Long enseignantId);
}


