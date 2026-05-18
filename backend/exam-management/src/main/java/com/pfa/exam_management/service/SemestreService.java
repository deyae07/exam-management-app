package com.pfa.exam_management.service;

import com.pfa.exam_management.model.Semestre;
import java.util.List;

public interface SemestreService {
    Semestre createSemestre(Semestre semestre);
    Semestre updateSemestre(Long id, Semestre semestreDetails);
    Semestre getSemestreById(Long id);
    List<Semestre> getAllSemestres();
    List<Semestre> getSemestresByFiliere(Long filiereId);
    void deleteSemestre(Long id);
}
