package com.pfa.exam_management.model;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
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
    @ManyToOne
    @JoinColumn(name = "examen_id")
    private Examen examen;
    @Column(nullable = false)
    private String contenu;

}
