package com.pfa.exam_management.service;

import com.pfa.exam_management.model.Examen;
import com.pfa.exam_management.model.Notification;
import com.pfa.exam_management.model.Role;
import com.pfa.exam_management.model.Utilisateur;
import com.pfa.exam_management.repository.ExamenRepository;
import com.pfa.exam_management.repository.NotificationRepository;
import com.pfa.exam_management.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class NotificationService {
    @Autowired
    private NotificationRepository notificationRepository;
    @Autowired
    private JavaMailSender mailSender;

    private void creerNotificationInterne(Utilisateur etudiant, String type, String message) {
        Notification notif = new Notification();
        notif.setUtilisateur(etudiant);
        notif.setType(type);
        notif.setMessage(message);
        notif.setDateEnvoi(LocalDateTime.now());
        notif.setStatut("NON_LU");
        notificationRepository.save(notif);
    }

    public void envoyerConvocation(Utilisateur etudiant, Examen examen) {
        String msg = "Vous êtes convoqué à l'examen " + examen.getTitre() +
                     " le " + examen.getDateExamen() + " à " + examen.getHeureDebut() + ".";
        creerNotificationInterne(etudiant, "Convocation examen", msg);
    }

    public void envoyerConvocationGroupee(Examen examen) {
        List<Utilisateur> etudiants;
        if (examen.getSemestre() != null && examen.getSemestre().getId() != null) {
            etudiants = utilisateurRepository.findByFiliereIdAndSemestreId(examen.getFiliere().getId(), examen.getSemestre().getId());
        } else if (examen.getFiliere() != null && examen.getFiliere().getId() != null) {
            etudiants = utilisateurRepository.findByFiliereId(examen.getFiliere().getId());
        } else {
            return;
        }

        for (Utilisateur etudiant : etudiants) {
            if (etudiant.getRole() == Role.ETUDIANT && etudiant.isActive()) {
                envoyerConvocation(etudiant, examen);
            }
        }
    }

    public void envoyerRappel(Utilisateur etudiant, Examen examen) {
        String msg = "Rappel : votre examen " + examen.getTitre() +
                     " a lieu demain le " + examen.getDateExamen() + " à " + examen.getHeureDebut() + ".";
        creerNotificationInterne(etudiant, "Rappel examen", msg);
    }

    public void envoyerAlertConflit(String emailAdmin, String messageConflit) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(emailAdmin);
        message.setSubject("Conflit détecté");
        message.setText(
                "Un conflit a été détecté et bloqué automatiquement.\n\n" +
                        "Détail : " + messageConflit + "\n\n" +
                        "Veuillez vérifier le planning."
        );
        mailSender.send(message);
    }

    public void envoyerResultat(Utilisateur etudiant, Examen examen, float note) {
        String msg = "Votre copie pour l'examen \"" + examen.getTitre() + "\" a été corrigée. Note obtenue : " + note + "/20.";
        creerNotificationInterne(etudiant, "Résultat examen", msg);
    }

    @Autowired
    private UtilisateurRepository utilisateurRepository;
    @Autowired
    private ExamenRepository examenRepository;

    @Scheduled(cron = "0 0 8 * * *") // chaque jour à 8h00
    public void envoyerRappelsAutomatiques() {
        LocalDate demain = LocalDate.now().plusDays(1);
        List<Examen> examensDemain = examenRepository.findByDateExamen(demain);

        for (Examen examen : examensDemain) {
            List<Utilisateur> etudiants;
            if (examen.getSemestre() != null) {
                etudiants = utilisateurRepository.findByFiliereAndSemestre(examen.getFiliere(), examen.getSemestre());
            } else {
                etudiants = utilisateurRepository.findByFiliere(examen.getFiliere());
            }

            for (Utilisateur etudiant : etudiants) {
                if (etudiant.getRole() == Role.ETUDIANT && etudiant.isActive()) {
                    envoyerRappel(etudiant, examen);
                }
            }
        }
    }
}