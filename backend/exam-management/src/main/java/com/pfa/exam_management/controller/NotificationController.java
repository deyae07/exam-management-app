package com.pfa.exam_management.controller;

import com.pfa.exam_management.model.Notification;
import com.pfa.exam_management.model.Utilisateur;
import com.pfa.exam_management.repository.NotificationRepository;
import com.pfa.exam_management.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "*")
public class NotificationController {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @GetMapping
    @PreAuthorize("hasRole('ETUDIANT')")
    public ResponseEntity<List<Notification>> getMyNotifications(Authentication authentication) {
        String email = authentication.getName();
        Utilisateur etudiant = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur non trouvé"));

        List<Notification> notifications = notificationRepository.findByUtilisateurIdOrderByDateEnvoiDesc(etudiant.getId());
        return ResponseEntity.ok(notifications);
    }

    @PutMapping("/{id}/read")
    @PreAuthorize("hasRole('ETUDIANT')")
    public ResponseEntity<Notification> markAsRead(@PathVariable Long id, Authentication authentication) {
        String email = authentication.getName();
        Utilisateur etudiant = utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur non trouvé"));

        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification non trouvée"));

        // S'assurer que la notification appartient bien à l'étudiant connecté
        if (notification.getUtilisateur().getId() != etudiant.getId()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Accès refusé");
        }

        notification.setStatut("LU");
        Notification updated = notificationRepository.save(notification);
        return ResponseEntity.ok(updated);
    }
}
