package com.pfa.exam_management.model;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "Notifications")
@Data
@AllArgsConstructor
@NoArgsConstructor

public class Notification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;
    @Column(nullable = false)
    private String message;
    @Column(nullable = false)
    private LocalDateTime dateEnvoi;
    @Column(nullable = false)
    private String type;
    @Column(nullable = false)
    private String statut;
    @ManyToOne
    @JoinColumn(name = "utilisateur_id")
    @com.fasterxml.jackson.annotation.JsonIgnore
    private Utilisateur utilisateur;

}
