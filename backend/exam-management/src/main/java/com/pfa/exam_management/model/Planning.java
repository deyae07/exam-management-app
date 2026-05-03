package com.pfa.exam_management.model;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.time.LocalDate;

@Entity
@Table(name = "planning")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Planning {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String anneeUniversitaire;
    @Column(nullable = false)
    private LocalDate dateGeneration;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatutExamen statut;

}
