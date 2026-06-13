package com.pfa.exam_management.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalTime;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
@Entity
@Table(name = "examens")
@Data
@AllArgsConstructor
@NoArgsConstructor

public class Examen {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String titre;
    @Column(nullable = false)
    private LocalDate dateExamen;
    @Column(nullable = false)
    private LocalTime heureDebut;
    @Column(nullable = false)
    private int duree;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutExamen statut;
    @ManyToOne
    @JoinColumn(name = "Matiere_id")
    private Matiere matiere;
    @ManyToOne
    @JoinColumn(name = "filiere_id")
    private Filiere filiere;
    @ManyToOne
    @JoinColumn(name = "planning_id")
    @JsonIgnoreProperties({"examens", "hibernate_lazy_initializer", "handler"})
    private Planning planning;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "semestre_id")
    @JsonIgnoreProperties({"examens", "matieres", "filiere", "etudiants", "hibernateLazyInitializer", "handler"})
    private Semestre semestre;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "enseignant_id", nullable = true)
    @JsonIgnoreProperties({"semestre", "filiere", "motDePasse", "hibernateLazyInitializer", "handler"})
    private Utilisateur enseignant;
}

