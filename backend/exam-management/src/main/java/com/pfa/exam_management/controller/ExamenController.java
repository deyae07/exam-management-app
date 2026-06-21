package com.pfa.exam_management.controller;

import com.pfa.exam_management.model.Examen;
import com.pfa.exam_management.service.ExamenService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/examens")
@CrossOrigin(origins = "*")
public class ExamenController {

    @Autowired
    private ExamenService examenService;

    @Autowired
    private com.pfa.exam_management.repository.UtilisateurRepository utilisateurRepo;
    
    @Autowired
    private com.pfa.exam_management.service.NotificationService notifService;

    @Autowired
    private com.pfa.exam_management.repository.NotificationRepository notificationRepository;

    @GetMapping("/debug-notifications")
    public ResponseEntity<List<com.pfa.exam_management.model.Notification>> debugNotifications() {
        return ResponseEntity.ok(notificationRepository.findAll());
    }

    @GetMapping("/debug-mail")
    public ResponseEntity<Map<String, Object>> debugMail() {
        Map<String, Object> debug = new HashMap<>();
        List<com.pfa.exam_management.model.Utilisateur> students = utilisateurRepo.findByRole(com.pfa.exam_management.model.Role.ETUDIANT);
        debug.put("total_students", students.size());
        
        long activeStudents = students.stream().filter(com.pfa.exam_management.model.Utilisateur::isActive).count();
        debug.put("active_students", activeStudents);
        
        long withFiliere = students.stream().filter(u -> u.getFiliere() != null).count();
        debug.put("students_with_filiere", withFiliere);
        
        try {
            if (!students.isEmpty()) {
                com.pfa.exam_management.model.Examen fakeExamen = new com.pfa.exam_management.model.Examen();
                fakeExamen.setTitre("DEBUG EXAM");
                fakeExamen.setDateExamen(java.time.LocalDate.now());
                fakeExamen.setHeureDebut(java.time.LocalTime.now());
                fakeExamen.setDuree(60);
                notifService.envoyerConvocation(students.get(0), fakeExamen);
                debug.put("mail_sent_to", students.get(0).getEmail());
            }
        } catch(Exception e) {
            debug.put("mail_error", e.getMessage());
        }
        return ResponseEntity.ok(debug);
    }

    @GetMapping("/debug-student")
    public ResponseEntity<Map<String, Object>> debugStudent(@RequestParam String email) {
        Map<String, Object> debug = new HashMap<>();
        try {
            java.util.Optional<com.pfa.exam_management.model.Utilisateur> u = utilisateurRepo.findByEmail(email);
            if(u.isPresent()) {
                debug.put("filiere_id", u.get().getFiliere() != null ? u.get().getFiliere().getId() : null);
                debug.put("semestre_id", u.get().getSemestre() != null ? u.get().getSemestre().getId() : null);
                if(u.get().getFiliere() != null) {
                    List<Examen> allFiliereExamens = examenService.getExamensByFiliere(u.get().getFiliere().getId());
                    debug.put("all_examens_filiere", allFiliereExamens.stream().map(e -> Map.of("id", e.getId(), "semestre_id", e.getSemestre() != null ? e.getSemestre().getId() : "null")).toList());
                }
            }
            List<Map<String, Object>> examens = examenService.getMesExamensEtudiant(email);
            debug.put("status", "success");
            debug.put("examens", examens);
        } catch (Exception e) {
            debug.put("status", "error");
            debug.put("error_class", e.getClass().getName());
            debug.put("error_message", e.getMessage());
            java.io.StringWriter sw = new java.io.StringWriter();
            java.io.PrintWriter pw = new java.io.PrintWriter(sw);
            e.printStackTrace(pw);
            debug.put("stacktrace", sw.toString());
        }
        return ResponseEntity.ok(debug);
    }

    @GetMapping("/debug-all-students")
    public ResponseEntity<List<Map<String, Object>>> debugAllStudents() {
        List<com.pfa.exam_management.model.Utilisateur> students = utilisateurRepo.findByRole(com.pfa.exam_management.model.Role.ETUDIANT);
        List<Map<String, Object>> results = new java.util.ArrayList<>();
        for (com.pfa.exam_management.model.Utilisateur u : students) {
            Map<String, Object> debug = new HashMap<>();
            debug.put("email", u.getEmail());
            debug.put("nom", u.getNom());
            debug.put("prenom", u.getPrenom());
            try {
                debug.put("filiere_id", u.getFiliere() != null ? u.getFiliere().getId() : null);
                debug.put("semestre_id", u.getSemestre() != null ? u.getSemestre().getId() : null);
                List<Map<String, Object>> examens = examenService.getMesExamensEtudiant(u.getEmail());
                debug.put("status", "success");
            } catch (Exception e) {
                debug.put("status", "error");
                debug.put("error_class", e.getClass().getName());
                debug.put("error_message", e.getMessage());
            }
            results.add(debug);
        }
        return ResponseEntity.ok(results);
    }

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

    /**
     * PUT /api/examens/{id}/assigner?enseignantId=X
     * Rôles : ADMIN, RESPONSABLE
     */
    @PutMapping("/{id}/assigner")
    @PreAuthorize("hasRole('ADMIN') or hasRole('RESPONSABLE')")
    public ResponseEntity<Examen> assignerEnseignant(
            @PathVariable Long id,
            @RequestParam Long enseignantId) {
        return ResponseEntity.ok(examenService.assignerEnseignant(id, enseignantId));
    }

    /**
     * GET /api/examens/mes-examens
     * Rôle : ENSEIGNANT — filtre par enseignant_id = userId extrait du token JWT
     */
    @GetMapping("/mes-examens")
    @PreAuthorize("hasRole('ENSEIGNANT')")
    public ResponseEntity<List<Examen>> getMesExamens(Authentication authentication) {
        String email = authentication.getName();
        return ResponseEntity.ok(examenService.getMesExamens(email));
    }

    /**
     * GET /api/examens/mes-examens/etudiant
     * Rôle : ETUDIANT — filtre par filière + semestre extraits du token JWT
     */
    @GetMapping("/mes-examens/etudiant")
    @PreAuthorize("hasRole('ETUDIANT')")
    public ResponseEntity<List<Map<String, Object>>> getMesExamensEtudiant(Authentication authentication) {
        return ResponseEntity.ok(examenService.getMesExamensEtudiant(authentication.getName()));
    }

    @GetMapping("/test/mes-examens/{email}")
    public ResponseEntity<List<Map<String, Object>>> getMesExamensEtudiantTest(@PathVariable String email) {
        return ResponseEntity.ok(examenService.getMesExamensEtudiant(email));
    }
}

