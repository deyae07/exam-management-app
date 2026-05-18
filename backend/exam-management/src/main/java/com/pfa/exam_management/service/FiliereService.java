package com.pfa.exam_management.service;

import com.pfa.exam_management.model.Filiere;
import com.pfa.exam_management.model.Semestre;
import com.pfa.exam_management.model.StatutSemestre;
import com.pfa.exam_management.repository.FiliereRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class FiliereService {
    @Autowired
    private FiliereRepository filiereRepository;
    public List<Filiere> getAllFilieres() {
        return filiereRepository.findAll();
    }
    // 2. Récupérer par id
    public Optional<Filiere> getFiliereById(Long id) {
        filiereRepository.findById(id);
        return filiereRepository.findById(id);
    }
    // 3. Modifier une filere
    public Filiere updateFiliere(Long id, Filiere updated) {
        Filiere filiere = filiereRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("filiere non trouvée"));

        filiere.setNom(updated.getNom());
        filiere.setActive(updated.isActive());
        filiere.setSemestre(updated.getSemestre());

        if (updated.getSemestre() != null && !updated.getSemestre().isBlank()) {
            populateSemestresFromStr(filiere);
        } else if (updated.getSemestres() != null) {
            filiere.getSemestres().clear();
            for (Semestre s : updated.getSemestres()) {
                s.setFiliere(filiere);
                filiere.getSemestres().add(s);
            }
        }

        return filiereRepository.save(filiere);
    }

    // 4. Supprimer
    //Empecher la suppression si la filiere contient des examens.
    public void deleteFiliere(Long id) {

        Filiere filiere = filiereRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Filière non trouvée"));

        if (filiere.getExamens() != null && !filiere.getExamens().isEmpty()) {
            throw new RuntimeException("Impossible de supprimer cette filière car elle contient des examens");
        }

        filiereRepository.delete(filiere);
    }
    
    public Filiere createFiliere(Filiere filiere) {
        populateSemestresFromStr(filiere);
        if (filiere.getSemestres() != null) {
            for (Semestre s : filiere.getSemestres()) {
                s.setFiliere(filiere);
            }
        }
        return filiereRepository.save(filiere);
    }

    // Helper method to parse comma-separated semesters string into Semestre entities
    private void populateSemestresFromStr(Filiere filiere) {
        if (filiere.getSemestre() != null && !filiere.getSemestre().isBlank()) {
            filiere.getSemestres().clear();
            String[] parts = filiere.getSemestre().split(",");
            for (String part : parts) {
                String trimmed = part.trim().toUpperCase();
                try {
                    StatutSemestre status = StatutSemestre.valueOf(trimmed);
                    Semestre s = new Semestre();
                    s.setNom(status);
                    s.setFiliere(filiere);
                    filiere.getSemestres().add(s);
                } catch (IllegalArgumentException e) {
                    System.err.println("Ignoring invalid semester enum name: " + trimmed);
                }
            }
        }
    }

    // Startup migration to automatically populate the semestres table for any existing filieres in DB
    @PostConstruct
    @Transactional
    public void initSemestresForExistingFilieres() {
        System.out.println("=== Running Startup Migration for Filiere Semesters ===");
        try {
            List<Filiere> filieres = filiereRepository.findAllWithSemestres();
            for (Filiere f : filieres) {
                if (f.getSemestres().isEmpty() && f.getSemestre() != null && !f.getSemestre().isBlank()) {
                    System.out.println("Syncing semesters for Filiere: " + f.getNom() + " with string: " + f.getSemestre());
                    populateSemestresFromStr(f);
                    filiereRepository.save(f);
                }
            }
            System.out.println("=== Startup Migration Finished Successfully ===");
        } catch (Exception e) {
            System.err.println("=== Error during Startup Migration: " + e.getMessage() + " ===");
        }
    }
}
