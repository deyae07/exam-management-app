package com.pfa.exam_management.controller;

import com.pfa.exam_management.model.Utilisateur;
import com.pfa.exam_management.model.Role;
import com.pfa.exam_management.service.UtilisateurService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/utilisateurs")
@CrossOrigin(origins = "*")
public class UtilisateurController {

    @Autowired
    private UtilisateurService utilisateurService;

    // GET /api/utilisateurs
    @GetMapping
    public ResponseEntity<List<Utilisateur>> getAllUtilisateurs() {
        return ResponseEntity.ok(utilisateurService.getAllUtilisateurs());
    }

    // GET /api/utilisateurs/5
    @GetMapping("/{id}")
    public ResponseEntity<Utilisateur> getUtilisateurById(@PathVariable Long id) {
        return utilisateurService.getUtilisateurById(id)
                .map(u -> ResponseEntity.ok(u))
                .orElse(ResponseEntity.notFound().build());
    }

    // PUT /api/utilisateurs/5
    @PutMapping("/{id}")
    public ResponseEntity<Utilisateur> updateUtilisateur(
            @PathVariable Long id,
            @RequestBody Utilisateur updated) {
        return ResponseEntity.ok(
                utilisateurService.updateUtilisateur(id, updated));
    }

    // DELETE /api/utilisateurs/5
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteUtilisateur(@PathVariable Long id) {
        utilisateurService.deleteUtilisateur(id);
        return ResponseEntity.ok("Utilisateur supprimé !");
    }

    // PATCH /api/utilisateurs/5/toggle
    @PatchMapping("/{id}/toggle")
    public ResponseEntity<Utilisateur> toggleActif(@PathVariable Long id) {
        return ResponseEntity.ok(utilisateurService.toggleActif(id));
    }

    // GET /api/utilisateurs/enseignants
    @GetMapping("/enseignants")
    public ResponseEntity<List<Utilisateur>> getEnseignants() {
        return ResponseEntity.ok(utilisateurService.getUtilisateursByRole(Role.ENSEIGNANT));
    }
}