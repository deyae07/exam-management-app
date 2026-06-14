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
import java.util.List;

@Service
public class NotificationService {
    @Autowired
    private NotificationRepository notificationRepository;
    @Autowired
    private JavaMailSender mailSender;

    public void envoyerConvocation(Utilisateur etudiant, Examen examen) {

        // 1. Crée l'objet email
        SimpleMailMessage message = new SimpleMailMessage();

        // 2. Remplis les champs
        message.setTo(etudiant.getEmail());
        message.setSubject("Convocation - " + examen.getTitre());
        message.setText(
                "Bonjour " + etudiant.getNom() + ",\n\n" +
                        "Vous êtes convoqué à l'examen : " + examen.getTitre() + "\n" +
                        "Date : " + examen.getDateExamen() + "\n" +
                        "Heure : " + examen.getHeureDebut() + "\n" +
                        "Durée : " + examen.getDuree() + " minutes\n\n" +
                        "Cordialement"
        );

        // 3. Envoie
        mailSender.send(message);
    }

    public void envoyerRappel(Utilisateur etudiant, Examen examen) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(etudiant.getEmail());
        message.setSubject("Rappel J-1 - " + examen.getTitre());
        message.setText(
                "Bonjour " + etudiant.getNom() + ",\n\n" +
                        "Rappel : votre examen a lieu demain.\n" +
                        "Examen : " + examen.getTitre() + "\n" +
                        "Date : " + examen.getDateExamen() + "\n" +
                        "Heure : " + examen.getHeureDebut() + "\n\n" +
                        "Cordialement"
        );
        mailSender.send(message);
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
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(etudiant.getEmail());
        message.setSubject("Résultat - " + examen.getTitre());
        message.setText(
                "Bonjour " + etudiant.getPrenom() + " " + etudiant.getNom() + ",\n\n" +
                        "Votre copie pour l'examen \"" + examen.getTitre() + "\" a été corrigée.\n" +
                        "Note obtenue : " + note + "/20\n\n" +
                        "Connectez-vous à votre espace étudiant pour consulter le détail.\n\n" +
                        "Cordialement"
        );
        mailSender.send(message);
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
            List<Utilisateur> etudiants = utilisateurRepository
                    .findByFiliere(examen.getFiliere());

            for (Utilisateur etudiant : etudiants) {
                if (etudiant.getRole() == Role.ETUDIANT) {
                    envoyerRappel(etudiant, examen);
                }
            }
        }
    }
}