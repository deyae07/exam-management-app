package com.pfa.exam_management.service;

import com.pfa.exam_management.model.Matiere;
import com.pfa.exam_management.repository.MatiereRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class MatiereService {
    @Autowired
    private MatiereRepository matiereRepository;
    public List<Matiere> getAllMatieres() {
        return matiereRepository.findAll();
    }
    // 2. Récupérer par id
    public Optional<Matiere> getMatiereById(Long id) {
        return matiereRepository.findById(id);
    }
    // 3. Modifier une matiere
    public Matiere updateMatiere(Long id, Matiere updated) {
        Matiere matiere = matiereRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("matiere non trouvée"));

        matiere.setNom(updated.getNom());
        matiere.setCode(updated.getCode());
        matiere.setCoefficient(updated.getCoefficient());


        return matiereRepository.save(matiere);
    }
    public Matiere createMatiere(Matiere matiere) {
return matiereRepository.save(matiere);

    }
    public void deleteMatiere(Long id) {
        matiereRepository.deleteById(id);
    }
    public List<Matiere> getMatieresByFiliere(Long filiereId) {
        return matiereRepository.findByFiliereId(filiereId);
    }
}
