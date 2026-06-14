package com.pfa.exam_management.controller;

import com.pfa.exam_management.dto.QuestionRequest;
import com.pfa.exam_management.model.Question;
import com.pfa.exam_management.service.QuestionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/questions")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class QuestionController {

    private final QuestionService questionService;

    /**
     * POST /api/questions
     * Rôle : ENSEIGNANT — crée une question pour son examen
     */
    @PostMapping
    @PreAuthorize("hasRole('ENSEIGNANT')")
    public ResponseEntity<Map<String, Object>> createQuestion(
            @RequestBody QuestionRequest req,
            Authentication authentication) {
        Question q = questionService.createQuestion(req, authentication.getName());
        return ResponseEntity.ok(questionService.toMap(q));
    }

    /**
     * GET /api/questions/examen/{examenId}
     * Rôles : ENSEIGNANT (ses examens) + ADMIN
     */
    @GetMapping("/examen/{examenId}")
    @PreAuthorize("hasRole('ENSEIGNANT') or hasRole('ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> getQuestionsByExamen(
            @PathVariable Long examenId,
            Authentication authentication) {
        List<Question> questions = questionService.getQuestionsByExamen(examenId, authentication.getName());
        return ResponseEntity.ok(questions.stream().map(questionService::toMap).toList());
    }

    /**
     * PUT /api/questions/{id}
     * Rôle : ENSEIGNANT — modification avec contrôle de propriété
     */
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ENSEIGNANT')")
    public ResponseEntity<Map<String, Object>> updateQuestion(
            @PathVariable Long id,
            @RequestBody QuestionRequest req,
            Authentication authentication) {
        Question q = questionService.updateQuestion(id, req, authentication.getName());
        return ResponseEntity.ok(questionService.toMap(q));
    }

    /**
     * DELETE /api/questions/{id}
     * Rôle : ENSEIGNANT — suppression avec contrôle de propriété
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ENSEIGNANT')")
    public ResponseEntity<String> deleteQuestion(
            @PathVariable Long id,
            Authentication authentication) {
        questionService.deleteQuestion(id, authentication.getName());
        return ResponseEntity.ok("Question supprimée.");
    }

    /**
     * GET /api/questions/examen/{examenId}/passer
     * Rôle : ETUDIANT — questions sans le champ correcte, session EN_COURS requise
     */
    @GetMapping("/examen/{examenId}/passer")
    @PreAuthorize("hasRole('ETUDIANT')")
    public ResponseEntity<List<Map<String, Object>>> getQuestionsPourPasser(
            @PathVariable Long examenId,
            Authentication authentication) {
        List<Question> questions = questionService.getQuestionsPourPasser(examenId, authentication.getName());
        return ResponseEntity.ok(questions.stream().map(questionService::toMapEtudiant).toList());
    }
}
