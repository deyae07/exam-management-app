package com.pfa.exam_management.controller;

import com.pfa.exam_management.dto.NotationRequest;
import com.pfa.exam_management.dto.SoumettreCopieRequest;
import com.pfa.exam_management.service.CopieService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/copies")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class CopieController {

    private final CopieService copieService;

    /**
     * GET /api/copies/examen/{examenId}
     * Rôle : ENSEIGNANT — retourne les copies de ses examens uniquement
     */
    @GetMapping("/examen/{examenId}")
    @PreAuthorize("hasRole('ENSEIGNANT')")
    public ResponseEntity<List<Map<String, Object>>> getCopiesByExamen(
            @PathVariable Long examenId,
            Authentication authentication) {
        return ResponseEntity.ok(copieService.getCopiesByExamen(examenId, authentication.getName()));
    }

    /**
     * PUT /api/copies/{copieId}/noter
     * Rôle : ENSEIGNANT — attribue une note et un commentaire, met corrigee=true
     */
    @PutMapping("/{copieId}/noter")
    @PreAuthorize("hasRole('ENSEIGNANT')")
    public ResponseEntity<Map<String, Object>> noterCopie(
            @PathVariable Long copieId,
            @RequestBody NotationRequest req,
            Authentication authentication) {
        return ResponseEntity.ok(
            copieService.noterCopie(copieId, req.getNote(), req.getCommentaire(), authentication.getName())
        );
    }

    /**
     * GET /api/copies/{copieId}/details
     * Rôle : ENSEIGNANT — retourne les détails d'une copie avec les réponses
     */
    @GetMapping("/{copieId}/details")
    @PreAuthorize("hasRole('ENSEIGNANT')")
    public ResponseEntity<Map<String, Object>> getCopieDetails(
            @PathVariable Long copieId,
            Authentication authentication) {
        return ResponseEntity.ok(copieService.getCopieDetails(copieId, authentication.getName()));
    }

    /**
     * POST /api/copies/soumettre
     * Rôle : ETUDIANT — soumission unique avec auto-correction QCM
     */
    @PostMapping("/soumettre")
    @PreAuthorize("hasRole('ETUDIANT')")
    public ResponseEntity<Map<String, Object>> soumettreCopie(
            @RequestBody SoumettreCopieRequest req,
            Authentication authentication) {
        return ResponseEntity.ok(copieService.soumettreCopie(req, authentication.getName()));
    }

    /**
     * GET /api/copies/mes-resultats
     * Rôle : ETUDIANT — copies de l'étudiant connecté uniquement
     */
    @GetMapping("/mes-resultats")
    @PreAuthorize("hasRole('ETUDIANT')")
    public ResponseEntity<List<Map<String, Object>>> getMesResultats(Authentication authentication) {
        return ResponseEntity.ok(copieService.getMesResultats(authentication.getName()));
    }
}
