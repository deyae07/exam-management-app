package com.pfa.exam_management.service;

import com.pfa.exam_management.dto.ReponseSoumissionDto;
import com.pfa.exam_management.dto.SoumettreCopieRequest;
import com.pfa.exam_management.model.*;
import com.pfa.exam_management.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CopieService {

    private final CopieRepository copieRepository;
    private final ExamenRepository examenRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final QuestionRepository questionRepository;
    private final ReponseRepository reponseRepository;
    private final SessionExamenRepository sessionExamenRepository;
    private final SessionEtudiantService sessionEtudiantService;
    private final NotificationService notificationService;

    private void verifierPropriete(Examen examen, Long enseignantId) {
        if (examen.getEnseignant() == null || examen.getEnseignant().getId() != enseignantId) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cet examen ne vous appartient pas.");
        }
    }

    private Utilisateur getEtudiant(String email) {
        Utilisateur etudiant = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur non trouvé"));
        if (etudiant.getRole() != Role.ETUDIANT) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Accès réservé aux étudiants.");
        }
        return etudiant;
    }

    public List<Map<String, Object>> getCopiesByExamen(Long examenId, String email) {
        Utilisateur enseignant = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur non trouvé"));

        Examen examen = examenRepository.findById(examenId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Examen non trouvé"));

        verifierPropriete(examen, enseignant.getId());

        return copieRepository.findByExamenId(examenId).stream()
                .map(this::toMap)
                .toList();
    }

    public Map<String, Object> getCopieDetails(Long copieId, String email) {
        Utilisateur enseignant = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur non trouvé"));

        Copie copie = copieRepository.findById(copieId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Copie non trouvée"));

        verifierPropriete(copie.getExamen(), enseignant.getId());

        Map<String, Object> details = new HashMap<>();
        // Student Info
        details.put("etudiantNom", copie.getUtilisateur().getNom());
        details.put("etudiantPrenom", copie.getUtilisateur().getPrenom());
        details.put("etudiantEmail", copie.getUtilisateur().getEmail());

        // Examen Info
        details.put("examenTitre", copie.getExamen().getTitre());
        details.put("dateSoumission", copie.getDateSoumission() != null ? copie.getDateSoumission().toString() : "");
        details.put("note", copie.getNote());
        details.put("corrigee", copie.isCorrigee());
        details.put("commentaire", copie.getCommentaire() != null ? copie.getCommentaire() : "");

        // Questions and Answers
        List<Question> questions = questionRepository.findByExamenIdOrderByOrdre(copie.getExamen().getId());
        List<Map<String, Object>> reponsesList = new java.util.ArrayList<>();

        for (Question q : questions) {
            Map<String, Object> qMap = new HashMap<>();
            qMap.put("id", q.getId());
            qMap.put("contenu", q.getContenu());
            qMap.put("type", q.getType().name());
            qMap.put("noteQuestion", q.getNote());
            
            if (q.getType() == TypeQuestion.QCM) {
                List<Map<String, Object>> options = q.getReponses().stream().map(r -> {
                    Map<String, Object> opt = new HashMap<>();
                    opt.put("id", r.getId());
                    opt.put("contenu", r.getContenu());
                    opt.put("correcte", r.isCorrecte());
                    return opt;
                }).toList();
                qMap.put("options", options);
            }

            // Find student's answer
            ReponseEtudiant re = copie.getReponsesEtudiant().stream()
                    .filter(r -> r.getQuestion().getId().equals(q.getId()))
                    .findFirst().orElse(null);

            if (re != null) {
                if (q.getType() == TypeQuestion.QCM) {
                    qMap.put("reponseChoisieId", re.getReponseChoisie() != null ? re.getReponseChoisie().getId() : null);
                    boolean correct = re.getReponseChoisie() != null && re.getReponseChoisie().isCorrecte();
                    qMap.put("correct", correct);
                    qMap.put("scoreObtenu", correct ? q.getNote() : 0f);
                } else {
                    qMap.put("texteLibre", re.getTexteLibre() != null ? re.getTexteLibre() : "");
                    qMap.put("correct", null);
                    qMap.put("scoreObtenu", null);
                }
            } else {
                qMap.put("reponseChoisieId", null);
                qMap.put("texteLibre", "");
                qMap.put("correct", false);
                qMap.put("scoreObtenu", 0f);
            }
            
            reponsesList.add(qMap);
        }
        
        details.put("questions", reponsesList);
        return details;
    }

    @Transactional
    public Map<String, Object> noterCopie(Long copieId, float note, String commentaire, String email) {
        Utilisateur enseignant = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur non trouvé"));

        Copie copie = copieRepository.findById(copieId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Copie non trouvée"));

        verifierPropriete(copie.getExamen(), enseignant.getId());

        boolean etaitCorrigee = copie.isCorrigee();
        copie.setNote(note);
        copie.setCommentaire(commentaire);
        copie.setCorrigee(true);

        Copie saved = copieRepository.save(copie);

        if (!etaitCorrigee) {
            notificationService.envoyerResultat(saved.getUtilisateur(), saved.getExamen(), saved.getNote());
        }

        return toMap(saved);
    }

    @Transactional
    public Map<String, Object> soumettreCopie(SoumettreCopieRequest request, String email) {
        Utilisateur etudiant = getEtudiant(email);

        if (request.getExamenId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "L'identifiant de l'examen est requis.");
        }

        Examen examen = examenRepository.findById(request.getExamenId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Examen non trouvé"));

        if (etudiant.getFiliere() == null || etudiant.getSemestre() == null
                || examen.getFiliere() == null || examen.getSemestre() == null
                || !examen.getFiliere().getId().equals(etudiant.getFiliere().getId())
                || !examen.getSemestre().getId().equals(etudiant.getSemestre().getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cet examen ne vous concerne pas.");
        }

        SessionExamen session = sessionEtudiantService.verifierSessionEnCours(etudiant.getId(), request.getExamenId());

        if (copieRepository.existsByUtilisateurIdAndExamenId(etudiant.getId(), request.getExamenId())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Une copie a déjà été soumise pour cet examen.");
        }

        List<Question> questions = questionRepository.findByExamenIdOrderByOrdre(request.getExamenId());
        if (questions.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cet examen ne contient aucune question.");
        }

        Copie copie = new Copie();
        copie.setUtilisateur(etudiant);
        copie.setExamen(examen);
        copie.setDateSoumission(LocalDateTime.now());
        copie.setNote(0f);
        copie.setCorrigee(true);

        float noteQcm = 0f;
        boolean contientReponseCourte = false;

        for (Question question : questions) {
            ReponseSoumissionDto reponseDto = trouverReponse(request.getReponses(), question.getId());

            ReponseEtudiant reponseEtudiant = new ReponseEtudiant();
            reponseEtudiant.setCopie(copie);
            reponseEtudiant.setQuestion(question);

            if (question.getType() == TypeQuestion.QCM) {
                if (reponseDto == null || reponseDto.getReponseChoisieId() == null) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "Réponse manquante pour la question QCM #" + question.getId());
                }
                Reponse reponseChoisie = reponseRepository.findById(reponseDto.getReponseChoisieId())
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                "Réponse invalide pour la question #" + question.getId()));
                if (!reponseChoisie.getQuestion().getId().equals(question.getId())) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                            "La réponse choisie n'appartient pas à la question #" + question.getId());
                }
                reponseEtudiant.setReponseChoisie(reponseChoisie);
                if (reponseChoisie.isCorrecte()) {
                    noteQcm += question.getNote();
                }
            } else {
                contientReponseCourte = true;
                copie.setCorrigee(false);
                reponseEtudiant.setTexteLibre(
                        reponseDto != null && reponseDto.getTexteLibre() != null ? reponseDto.getTexteLibre() : ""
                );
            }

            copie.getReponsesEtudiant().add(reponseEtudiant);
        }

        copie.setNote(noteQcm);

        Copie saved = copieRepository.save(copie);

        session.setHeureFin(LocalDateTime.now());
        session.setStatut(StatutSession.TERMINE);
        sessionExamenRepository.save(session);

        if (saved.isCorrigee()) {
            notificationService.envoyerResultat(etudiant, examen, saved.getNote());
        }

        Map<String, Object> result = new HashMap<>(toResultatMap(saved));
        result.put("contientReponseCourte", contientReponseCourte);
        return result;
    }

    public List<Map<String, Object>> getMesResultats(String email) {
        Utilisateur etudiant = getEtudiant(email);
        return copieRepository.findByUtilisateurId(etudiant.getId()).stream()
                .map(this::toResultatMap)
                .toList();
    }

    private ReponseSoumissionDto trouverReponse(List<ReponseSoumissionDto> reponses, Long questionId) {
        if (reponses == null) return null;
        return reponses.stream()
                .filter(r -> questionId.equals(r.getQuestionId()))
                .findFirst()
                .orElse(null);
    }

    private Map<String, Object> toMap(Copie c) {
        return Map.of(
            "id", c.getId(),
            "note", c.getNote(),
            "corrigee", c.isCorrigee(),
            "commentaire", c.getCommentaire() != null ? c.getCommentaire() : "",
            "dateSoumission", c.getDateSoumission() != null ? c.getDateSoumission().toString() : "",
            "etudiantNom", c.getUtilisateur() != null ? c.getUtilisateur().getNom() : "",
            "etudiantPrenom", c.getUtilisateur() != null ? c.getUtilisateur().getPrenom() : "",
            "etudiantEmail", c.getUtilisateur() != null ? c.getUtilisateur().getEmail() : ""
        );
    }

    private Map<String, Object> toResultatMap(Copie c) {
        Map<String, Object> map = new HashMap<>();
        map.put("id", c.getId());
        map.put("note", c.getNote());
        map.put("corrigee", c.isCorrigee());
        map.put("commentaire", c.getCommentaire() != null ? c.getCommentaire() : "");
        map.put("dateSoumission", c.getDateSoumission() != null ? c.getDateSoumission().toString() : "");
        map.put("examenId", c.getExamen() != null ? c.getExamen().getId() : null);
        map.put("examenTitre", c.getExamen() != null ? c.getExamen().getTitre() : "");
        map.put("matiereNom", c.getExamen() != null && c.getExamen().getMatiere() != null
                ? c.getExamen().getMatiere().getNom() : "");
        return map;
    }
}
