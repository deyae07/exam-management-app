package com.pfa.exam_management.model;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Data
@Entity
@Table(name="Copies")
@AllArgsConstructor
@NoArgsConstructor
public class Copie {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private float note;

    @Column(nullable = false)
    private LocalDateTime dateSoumission;

    @Column(nullable = false)
    private boolean corrigee = false;

    @Column(nullable = true)
    private String commentaire;

    @ManyToOne
    @JoinColumn(name = "Utilisateur_id")
    private Utilisateur utilisateur;

    @ManyToOne
    @JoinColumn(name = "Examen_id")
    private Examen examen;

    @OneToMany(mappedBy = "copie", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ReponseEtudiant> reponsesEtudiant = new ArrayList<>();
}

