package com.pfa.exam_management.model;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDateTime;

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
    @ManyToOne
    @JoinColumn(name = "Utilisateur_id")
    private Utilisateur utilisateur;
    @ManyToOne
    @JoinColumn(name = "Examen_id")
    private Examen examen;

}
