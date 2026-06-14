package com.pfa.exam_management.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Entity
@Table(name = "Reponses_Etudiant")
@AllArgsConstructor
@NoArgsConstructor
public class ReponseEtudiant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "copie_id", nullable = false)
    private Copie copie;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "question_id", nullable = false)
    private Question question;

    @Column(nullable = true)
    private String texteLibre;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reponse_choisie_id", nullable = true)
    private Reponse reponseChoisie;
}
