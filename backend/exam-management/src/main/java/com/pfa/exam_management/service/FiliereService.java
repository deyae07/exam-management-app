package com.pfa.exam_management.service;

import com.pfa.exam_management.model.Filiere;
import com.pfa.exam_management.model.Utilisateur;
import com.pfa.exam_management.repository.FiliereRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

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
        filiere.setSemestre(updated.getSemestre());


        return filiereRepository.save(filiere);
    }

    // 4. Supprimer
    public void deleteFiliere(Long id) {
        filiereRepository.deleteById(id);    }

    public Filiere createFiliere(Filiere filiere) {
        return filiereRepository.save(filiere);
    }
}
