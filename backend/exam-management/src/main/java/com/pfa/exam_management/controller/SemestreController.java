package com.pfa.exam_management.controller;

import com.pfa.exam_management.model.Semestre;
import com.pfa.exam_management.service.SemestreService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/semestres")
@CrossOrigin(origins = "*")
public class SemestreController {

    @Autowired
    private SemestreService semestreService;

    @GetMapping
    public ResponseEntity<List<Semestre>> getAllSemestres() {
        return ResponseEntity.ok(semestreService.getAllSemestres());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Semestre> getSemestreById(@PathVariable Long id) {
        return ResponseEntity.ok(semestreService.getSemestreById(id));
    }

    @GetMapping("/filiere/{filiereId}")
    public ResponseEntity<List<Semestre>> getSemestresByFiliere(@PathVariable Long filiereId) {
        return ResponseEntity.ok(semestreService.getSemestresByFiliere(filiereId));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONSABLE')")
    public ResponseEntity<Semestre> createSemestre(@RequestBody Semestre semestre) {
        Semestre nouveauSemestre = semestreService.createSemestre(semestre);
        return new ResponseEntity<>(nouveauSemestre, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONSABLE')")
    public ResponseEntity<Semestre> updateSemestre(@PathVariable Long id, @RequestBody Semestre semestreDetails) {
        return ResponseEntity.ok(semestreService.updateSemestre(id, semestreDetails));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'RESPONSABLE')")
    public ResponseEntity<Void> deleteSemestre(@PathVariable Long id) {
        semestreService.deleteSemestre(id);
        return ResponseEntity.noContent().build();
    }
}
