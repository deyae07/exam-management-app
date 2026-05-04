package com.pfa.exam_management.controller;

import com.pfa.exam_management.model.Filiere;
import com.pfa.exam_management.service.FiliereService;
import com.pfa.exam_management.repository.FiliereRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/filieres")
@CrossOrigin(origins = "*")
public class FiliereController {
    @Autowired
    private FiliereService filiereService;
    @GetMapping
    public ResponseEntity<List<Filiere>> getAllFilieres() {
        return ResponseEntity.ok(filiereService.getAllFilieres());

    }
    @GetMapping("/{id}")
    public ResponseEntity<Filiere> getFiliereById(@PathVariable Long id) {
        return filiereService.getFiliereById(id)
                .map(u -> ResponseEntity.ok(u))
                .orElse(ResponseEntity.notFound().build());
    }
    @PostMapping
    public ResponseEntity<Filiere> createFiliere(@RequestBody Filiere filiere) {
        return ResponseEntity.ok(filiereService.createFiliere(filiere));
    }
    @PutMapping("/{id}")
    public ResponseEntity<Filiere> updateFiliere(
            @PathVariable Long id,
            @RequestBody Filiere updated) {
        return ResponseEntity.ok(
                filiereService.updateFiliere(id, updated));
    }
    // DELETE /api/filieres/5
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteFiliere(@PathVariable Long id) {
        filiereService.deleteFiliere(id);
        return ResponseEntity.ok("filiere supprimé !");
    }



}
