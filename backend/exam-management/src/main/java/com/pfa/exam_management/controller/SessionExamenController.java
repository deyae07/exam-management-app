package com.pfa.exam_management.controller;

import com.pfa.exam_management.model.SessionExamen;
import com.pfa.exam_management.service.SessionExamenService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/sessions")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class SessionExamenController {

    private final SessionExamenService sessionService;

    // ─── POST /api/sessions/demarrer ─────────────────────────────────────────
    // Appelé par React quand l'étudiant ouvre la page d'examen
    @PostMapping("/demarrer")
    @PreAuthorize("hasRole('ETUDIANT')")
    public ResponseEntity<SessionExamen> demarrerSession(
            @RequestParam Long utilisateurId,
            @RequestParam Long examenId) {

        return ResponseEntity.ok(sessionService.demarrerSession(utilisateurId, examenId));
    }

    // ─── POST /api/sessions/{id}/evenement ────────────────────────────────────
    // Appelé automatiquement par React à chaque événement suspect
    // typeEvenement : "CHANGEMENT_ONGLET" | "DECONNEXION" | "TENTATIVE_QUITTER"
    @PostMapping("/{id}/evenement")
    @PreAuthorize("hasRole('ETUDIANT')")
    public ResponseEntity<SessionExamen> logEvenement(
            @PathVariable Long id,
            @RequestParam String typeEvenement) {

        return ResponseEntity.ok(sessionService.logEvenement(id, typeEvenement));
    }

    // ─── POST /api/sessions/{id}/terminer ─────────────────────────────────────
    // Appelé quand l'étudiant soumet son examen
    @PostMapping("/{id}/terminer")
    @PreAuthorize("hasRole('ETUDIANT')")
    public ResponseEntity<SessionExamen> terminerSession(@PathVariable Long id) {
        return ResponseEntity.ok(sessionService.terminerSession(id));
    }

    // ─── GET /api/sessions/suspectes ──────────────────────────────────────────
    // Dashboard admin — liste toutes les sessions flaggées
    @GetMapping("/suspectes")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SessionExamen>> getSessionsSuspectes() {
        return ResponseEntity.ok(sessionService.getSessionsSuspectes());
    }

    // ─── GET /api/sessions/all ────────────────────────────────────────────────
    // Admin peut voir toutes les sessions
    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SessionExamen>> getAllSessions() {
        return ResponseEntity.ok(sessionService.getAllSessions());
    }

    // ─── GET /api/sessions/examen/{examenId} ──────────────────────────────────
    // Admin peut voir toutes les sessions d'un examen précis
    @GetMapping("/examen/{examenId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SessionExamen>> getSessionsParExamen(
            @PathVariable Long examenId) {

        return ResponseEntity.ok(sessionService.getSessionsParExamen(examenId));
    }

    // ─── GET /api/sessions/{id} ───────────────────────────────────────────────
    // Détail d'une session
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN') or hasRole('ETUDIANT')")
    public ResponseEntity<SessionExamen> getSession(@PathVariable Long id) {
        return ResponseEntity.ok(sessionService.getSession(id));
    }
}