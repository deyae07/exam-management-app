package com.pfa.exam_management.service;

import com.pfa.exam_management.dto.QuestionRequest;
import com.pfa.exam_management.dto.ReponseDto;
import com.pfa.exam_management.model.*;
import com.pfa.exam_management.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final ExamenRepository examenRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final SessionExamenRepository sessionExamenRepository;
    private final SessionEtudiantService sessionEtudiantService;

    // ─── Vérifier que la session de l'examen n'est pas active ou terminée ────
    private void verifierSessionNonActive(Long examenId) {
        boolean sessionBloquante = sessionExamenRepository.findByExamenId(examenId)
                .stream()
                .anyMatch(s -> s.getStatut() == StatutSession.EN_COURS || s.getStatut() == StatutSession.TERMINE);
        if (sessionBloquante) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Modification impossible : une session est EN_COURS ou TERMINEE pour cet examen.");
        }
    }

    // ─── Obtenir l'enseignant connecté depuis son email ───────────────────────
    private Utilisateur getEnseignant(String email) {
        return utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur non trouvé"));
    }

    // ─── Vérifier que l'examen appartient à l'enseignant connecté ────────────
    private Examen verifierPropriete(Long examenId, Long enseignantId) {
        Examen examen = examenRepository.findById(examenId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Examen non trouvé"));
        if (examen.getEnseignant() == null || examen.getEnseignant().getId() != enseignantId) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cet examen ne vous appartient pas.");
        }
        return examen;
    }

    // ─── Créer une question ───────────────────────────────────────────────────
    @Transactional
    public Question createQuestion(QuestionRequest req, String email) {
        Utilisateur enseignant = getEnseignant(email);

        if (enseignant.getRole() == Role.ENSEIGNANT) {
            verifierPropriete(req.getExamenId(), enseignant.getId());
        }

        verifierSessionNonActive(req.getExamenId());

        Examen examen = examenRepository.findById(req.getExamenId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Examen non trouvé"));

        Question question = new Question();
        question.setContenu(req.getContenu());
        question.setType(req.getType());
        question.setNote(req.getNote());
        question.setOrdre(req.getOrdre());
        question.setExamen(examen);

        // Pour QCM uniquement : ajouter les réponses
        if (req.getType() == TypeQuestion.QCM && req.getReponses() != null) {
            for (ReponseDto dto : req.getReponses()) {
                Reponse reponse = new Reponse();
                reponse.setContenu(dto.getContenu());
                reponse.setCorrecte(dto.isCorrecte());
                reponse.setQuestion(question);
                question.getReponses().add(reponse);
            }
        }

        return questionRepository.save(question);
    }

    // ─── Lister les questions d'un examen ────────────────────────────────────
    public List<Question> getQuestionsByExamen(Long examenId, String email) {
        Utilisateur user = getEnseignant(email);

        if (user.getRole() == Role.ENSEIGNANT) {
            verifierPropriete(examenId, user.getId());
        }

        return questionRepository.findByExamenIdOrderByOrdre(examenId);
    }

    // ─── Questions pour passage étudiant (sans champ correcte) ───────────────
    public List<Question> getQuestionsPourPasser(Long examenId, String email) {
        Utilisateur etudiant = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur non trouvé"));

        if (etudiant.getRole() != Role.ETUDIANT) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Accès réservé aux étudiants.");
        }

        Examen examen = examenRepository.findById(examenId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Examen non trouvé"));

        if (etudiant.getFiliere() == null || etudiant.getSemestre() == null
                || examen.getFiliere() == null || examen.getSemestre() == null
                || !examen.getFiliere().getId().equals(etudiant.getFiliere().getId())
                || !examen.getSemestre().getId().equals(etudiant.getSemestre().getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cet examen ne vous concerne pas.");
        }

        sessionEtudiantService.verifierSessionEnCours(etudiant.getId(), examenId);

        return questionRepository.findByExamenIdOrderByOrdre(examenId);
    }

    public Map<String, Object> toMapEtudiant(Question q) {
        return Map.of(
            "id", q.getId(),
            "contenu", q.getContenu(),
            "type", q.getType(),
            "note", q.getNote(),
            "ordre", q.getOrdre(),
            "reponses", q.getReponses().stream().map(r -> Map.of(
                "id", r.getId(),
                "contenu", r.getContenu()
            )).toList()
        );
    }

    // ─── Modifier une question ────────────────────────────────────────────────
    @Transactional
    public Question updateQuestion(Long questionId, QuestionRequest req, String email) {
        Question existing = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question non trouvée"));

        Long examenId = existing.getExamen().getId();
        Utilisateur enseignant = getEnseignant(email);

        if (enseignant.getRole() == Role.ENSEIGNANT) {
            verifierPropriete(examenId, enseignant.getId());
        }

        verifierSessionNonActive(examenId);

        existing.setContenu(req.getContenu());
        existing.setType(req.getType());
        existing.setNote(req.getNote());
        existing.setOrdre(req.getOrdre());

        // Reconstruire les réponses pour QCM
        existing.getReponses().clear();
        if (req.getType() == TypeQuestion.QCM && req.getReponses() != null) {
            for (ReponseDto dto : req.getReponses()) {
                Reponse reponse = new Reponse();
                reponse.setContenu(dto.getContenu());
                reponse.setCorrecte(dto.isCorrecte());
                reponse.setQuestion(existing);
                existing.getReponses().add(reponse);
            }
        }

        return questionRepository.save(existing);
    }

    // ─── Supprimer une question ───────────────────────────────────────────────
    @Transactional
    public void deleteQuestion(Long questionId, String email) {
        Question existing = questionRepository.findById(questionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Question non trouvée"));

        Long examenId = existing.getExamen().getId();
        Utilisateur enseignant = getEnseignant(email);

        if (enseignant.getRole() == Role.ENSEIGNANT) {
            verifierPropriete(examenId, enseignant.getId());
        }

        verifierSessionNonActive(examenId);

        questionRepository.delete(existing);
    }

    // ─── Construire une map pour la réponse JSON (sans exposer l'entité JPA directement) ──
    public Map<String, Object> toMap(Question q) {
        return Map.of(
            "id", q.getId(),
            "contenu", q.getContenu(),
            "type", q.getType(),
            "note", q.getNote(),
            "ordre", q.getOrdre(),
            "reponses", q.getReponses().stream().map(r -> Map.of(
                "id", r.getId(),
                "contenu", r.getContenu(),
                "correcte", r.isCorrecte()
            )).toList()
        );
    }
}
