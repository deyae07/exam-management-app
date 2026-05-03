package com.pfa.exam_management.model;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDate;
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
    @Column(nullable = false)
    private LocalDateTime heureFin;
    @Column(nullable = false)
    private String statut;
    @Column(nullable = false)
    private int nombreTentatives;
    @ManyToOne
    @JoinColumn(name = "Utilisateur_id")
    private Utilisateur utilisateur;
    @ManyToOne
    @JoinColumn(name = "Examen_id")
    private Examen examen;

}
