package com.pfa.exam_management.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Data
@Entity
@Table(name="Questions")
@AllArgsConstructor
@NoArgsConstructor
public class Question {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TypeQuestion type;

    @Column(nullable = false)
    private float note;

    @Column(nullable = false)
    private int ordre;

    @ManyToOne
    @JoinColumn(name = "examen_id")
    @JsonIgnoreProperties({"questions", "hibernateLazyInitializer", "handler"})
    private Examen examen;

    @Column(nullable = false)
    private String contenu;

    @OneToMany(mappedBy = "question", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnoreProperties({"question", "hibernateLazyInitializer", "handler"})
    private List<Reponse> reponses = new ArrayList<>();
}
