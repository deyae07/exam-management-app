package com.pfa.exam_management.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
@Entity
@Table(name = "matieres")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Matiere {
@Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
@Column(nullable = false)
    private String nom;
@Column(nullable = false, unique = true)
    private String code;
@Column(nullable = false)
    private float coefficient;
    @ManyToOne
    @JoinColumn(name = "filiere_id")
    private Filiere filiere;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "semestre_id")
    @JsonIgnoreProperties({"matieres", "filiere", "examens", "etudiants", "hibernateLazyInitializer", "handler"})
    private Semestre semestre;
}
