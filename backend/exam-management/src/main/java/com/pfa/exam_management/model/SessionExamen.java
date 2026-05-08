package com.pfa.exam_management.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Entity
@Table(name = "Sessions")
public class SessionExamen {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDateTime heureConnexion;

    private LocalDateTime heureFin;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutSession statut = StatutSession.EN_COURS;

    private int nombreChangementsOnglet = 0;
    private int nombreDeconnexions = 0;
    private int nombreTentativesQuitter = 0;

    private int scoreSuspicion = 0;
    private boolean flagSuspect = false;
    private boolean notifAdminEnvoyee = false;
    private LocalDateTime dernierEvenement;

    @ManyToOne
    @JoinColumn(name = "Utilisateur_id")
    private Utilisateur utilisateur;

    @ManyToOne
    @JoinColumn(name = "Examen_id")
    private Examen examen;
}