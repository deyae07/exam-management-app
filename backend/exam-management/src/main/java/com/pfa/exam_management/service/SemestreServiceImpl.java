package com.pfa.exam_management.service;

import com.pfa.exam_management.model.Semestre;
import com.pfa.exam_management.repository.SemestreRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class SemestreServiceImpl implements SemestreService {

    @Autowired
    private SemestreRepository semestreRepository;

    @Override
    public Semestre createSemestre(Semestre semestre) {
        return semestreRepository.save(semestre);
    }

    @Override
    public Semestre updateSemestre(Long id, Semestre semestreDetails) {
        Semestre semestre = getSemestreById(id);
        semestre.setNom(semestreDetails.getNom());
        semestre.setFiliere(semestreDetails.getFiliere());
        return semestreRepository.save(semestre);
    }

    @Override
    public Semestre getSemestreById(Long id) {
        return semestreRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Semestre non trouvé avec l'id : " + id));
    }

    @Override
    public List<Semestre> getAllSemestres() {
        return semestreRepository.findAll();
    }

    @Override
    public List<Semestre> getSemestresByFiliere(Long filiereId) {
        return semestreRepository.findByFiliereId(filiereId);
    }

    @Override
    public void deleteSemestre(Long id) {
        Semestre semestre = getSemestreById(id);
        semestreRepository.delete(semestre);
    }
}
