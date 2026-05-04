package com.pfa.exam_management.controller;

import com.pfa.exam_management.model.Matiere;
import com.pfa.exam_management.service.MatiereService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/matieres")
@CrossOrigin(origins = "*")
public class MatiereController {

    @Autowired
    private MatiereService matiereService;

    // GET /api/matieres
    @GetMapping
    public ResponseEntity<List<Matiere>> getAllMatieres() {
        return ResponseEntity.ok(matiereService.getAllMatieres());
    }

    // GET /api/matieres/5
    @GetMapping("/{id}")
    public ResponseEntity<Matiere> getMatiereById(@PathVariable Long id) {
        return matiereService.getMatiereById(id)
                .map(u -> ResponseEntity.ok(u))
                .orElse(ResponseEntity.notFound().build());
    }

    // PUT /api/matieres/5
    @PutMapping("/{id}")
    public ResponseEntity<Matiere> updateMatiere(
            @PathVariable Long id,
            @RequestBody Matiere updated) {
        return ResponseEntity.ok(
                matiereService.updateMatiere(id, updated));
    }

    // DELETE /api/matieres/5
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteUtilisateur(@PathVariable Long id) {
        matiereService.deleteMatiere(id);
        return ResponseEntity.ok("matiere supprimé !");
    }
    @PostMapping
    public ResponseEntity<Matiere> createMatiere(@RequestBody Matiere matiere) {
        return ResponseEntity.ok(matiereService.createMatiere(matiere));
    }
    @GetMapping("/filiere/{filiereId}")
    public ResponseEntity<List<Matiere>> getMatieresByFiliere(@PathVariable Long filiereId) {
        return ResponseEntity.ok(matiereService.getMatieresByFiliere(filiereId));
    }

}