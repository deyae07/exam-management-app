package com.pfa.exam_management.dto;
import com.pfa.exam_management.model.Filiere;
import com.pfa.exam_management.model.Role;
import com.pfa.exam_management.model.Semestre;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {
    private String token;
    private Long id;
    private String nom;
    private String prenom;
    private String email;
    private Role role;
    private Filiere filiere;
    private Semestre semestre;
}
