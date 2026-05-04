package com.pfa.exam_management.controller;

import com.pfa.exam_management.model.Examen;
import com.pfa.exam_management.model.Matiere;
import com.pfa.exam_management.service.ExamenService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/examens")
@CrossOrigin(origins = "*")
public class ExamenController {

    @Autowired
    private ExamenService examenService;

    @GetMapping
    public ResponseEntity<List<Examen>> getAllExamens() {
        return ResponseEntity.ok(examenService.getAllExamens());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Examen> getExamenById(@PathVariable Long id) {
        return examenService.getExamenById(id)
                .map(e -> ResponseEntity.ok(e))
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Examen> createExamen(@RequestBody Examen examen) {
        return ResponseEntity.ok(examenService.createExamen(examen));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Examen> updateExamen(
            @PathVariable Long id,
            @RequestBody Examen updated) {
        return ResponseEntity.ok(examenService.updateExamen(id, updated));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteExamen(@PathVariable Long id) {
        examenService.deleteExamen(id);
        return ResponseEntity.ok("Examen supprimé !");
    }

    @GetMapping("/filiere/{filiereId}")
    public ResponseEntity<List<Examen>> getExamensByFiliere(@PathVariable Long filiereId) {
        return ResponseEntity.ok(examenService.getExamensByFiliere(filiereId));
    }
}
