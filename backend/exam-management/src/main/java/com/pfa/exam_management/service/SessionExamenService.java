package com.pfa.exam_management.service;

import com.pfa.exam_management.model.SessionExamen;
import com.pfa.exam_management.model.StatutSession;
import com.pfa.exam_management.repository.SessionExamenRepository;
import com.pfa.exam_management.repository.ExamenRepository;
import com.pfa.exam_management.repository.UtilisateurRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SessionExamenService {

    private final SessionExamenRepository sessionRepo;
    private final UtilisateurRepository utilisateurRepo;
    private final ExamenRepository examenRepo;
    private final NotificationService notificationService;

    private static final int SEUIL_SUSPICION = 5;

    // ─── 1. Démarrer une session ──────────────────────────────────────────────
    public SessionExamen demarrerSession(Long utilisateurId, Long examenId) {
        // Vérifier qu'il n'y a pas déjà une session EN_COURS pour cet étudiant/examen
        sessionRepo.findByUtilisateurIdAndExamenIdAndStatut(
                utilisateurId, examenId, StatutSession.EN_COURS
        ).ifPresent(s -> {
            throw new IllegalStateException("Une session est déjà en cours pour cet étudiant.");
        });

        SessionExamen session = new SessionExamen();
        session.setUtilisateur(utilisateurRepo.findById(utilisateurId)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable")));
        session.setExamen(examenRepo.findById(examenId)
                .orElseThrow(() -> new RuntimeException("Examen introuvable")));
        session.setHeureConnexion(LocalDateTime.now());
        session.setStatut(StatutSession.EN_COURS);

        return sessionRepo.save(session);
    }

    // ─── 2. Logger un événement suspect ──────────────────────────────────────
    public SessionExamen logEvenement(Long sessionId, String typeEvenement) {
        SessionExamen session = sessionRepo.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session introuvable : " + sessionId));

        // Incrémenter le bon compteur selon le type d'événement
        switch (typeEvenement) {
            case "CHANGEMENT_ONGLET" -> {
                session.setNombreChangementsOnglet(session.getNombreChangementsOnglet() + 1);
            }
            case "DECONNEXION" -> {
                session.setNombreDeconnexions(session.getNombreDeconnexions() + 1);
            }
            case "TENTATIVE_QUITTER" -> {
                session.setNombreTentativesQuitter(session.getNombreTentativesQuitter() + 1);
            }
            default -> throw new IllegalArgumentException("Type d'événement inconnu : " + typeEvenement);
        }

        session.setDernierEvenement(LocalDateTime.now());

        // Recalculer le score et vérifier le seuil
        int score = calculerScore(session);
        session.setScoreSuspicion(score);

        if (score >= SEUIL_SUSPICION && !session.isFlagSuspect()) {
            session.setFlagSuspect(true);
            session.setStatut(StatutSession.SUSPECT);
            envoyerAlerteAdmin(session);
        }

        return sessionRepo.save(session);
    }

    // ─── 3. Terminer une session ──────────────────────────────────────────────
    public SessionExamen terminerSession(Long sessionId) {
        SessionExamen session = sessionRepo.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session introuvable : " + sessionId));

        session.setHeureFin(LocalDateTime.now());
        session.setStatut(StatutSession.TERMINE);

        return sessionRepo.save(session);
    }

    // ─── 4. Calcul du score de suspicion ─────────────────────────────────────
    private int calculerScore(SessionExamen session) {
        return (session.getNombreChangementsOnglet() * 1)
                + (session.getNombreDeconnexions()       * 2)
                + (session.getNombreTentativesQuitter()  * 3);
    }

    // ─── 5. Alerte admin ──────────────────────────────────────────────────────
    private void envoyerAlerteAdmin(SessionExamen session) {
        if (session.isNotifAdminEnvoyee()) return;

        String message = String.format(
                "ALERTE FRAUDE — Etudiant : %s %s | Examen : %s | Score : %d | " +
                        "Onglets : %d | Déconnexions : %d | Tentatives quitter : %d",
                session.getUtilisateur().getPrenom(),
                session.getUtilisateur().getNom(),
                session.getExamen().getTitre(),
                session.getScoreSuspicion(),
                session.getNombreChangementsOnglet(),
                session.getNombreDeconnexions(),
                session.getNombreTentativesQuitter()
        );

        notificationService.envoyerAlertConflit(
                System.getProperty("admin.email", "deyaeboudiyar07@gmail.com"),
                message
        );

        session.setNotifAdminEnvoyee(true);
    }

    // ─── 6. Getters pour le dashboard admin ───────────────────────────────────
    public List<SessionExamen> getSessionsSuspectes() {
        return sessionRepo.findByFlagSuspectTrue();
    }

    public List<SessionExamen> getSessionsParExamen(Long examenId) {
        return sessionRepo.findByExamenId(examenId);
    }

    public SessionExamen getSession(Long sessionId) {
        return sessionRepo.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session introuvable : " + sessionId));
    }
}