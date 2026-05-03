package com.pfa.exam_management.model;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
@Data
@Entity
@Table(name="Reponses")
@AllArgsConstructor
@NoArgsConstructor
public class Reponse {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String contenu;
    @Column(nullable = false)
    private boolean correcte;
    @ManyToOne
    @JoinColumn(name = "question_id")
    private Question question;
}
