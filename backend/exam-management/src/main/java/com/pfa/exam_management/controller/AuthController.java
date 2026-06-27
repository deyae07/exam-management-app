package com.pfa.exam_management.controller;

import com.pfa.exam_management.dto.LoginRequest;
import com.pfa.exam_management.dto.LoginResponse;
import com.pfa.exam_management.model.Filiere;
import com.pfa.exam_management.model.Utilisateur;
import com.pfa.exam_management.repository.FiliereRepository;
import com.pfa.exam_management.repository.UtilisateurRepository;
import com.pfa.exam_management.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UserDetailsService userDetailsService;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UtilisateurRepository utilisateurRepository;

    @Autowired
    private FiliereRepository filiereRepository; // ✅ Ajouté

    @Autowired
    private com.pfa.exam_management.repository.SemestreRepository semestreRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getMotDePasse() // ✅ Vérifie que LoginRequest a bien getMotDePasse()
                )
        );

        UserDetails userDetails = userDetailsService.loadUserByUsername(request.getEmail());
        String token = jwtUtil.generateToken(userDetails);

        Utilisateur utilisateur = utilisateurRepository
                .findByEmail(request.getEmail())
                .orElseThrow();

        // Eager-load filiere and semestre so they are available in the response
        Filiere filiere = null;
        com.pfa.exam_management.model.Semestre semestre = null;
        if (utilisateur.getFiliere() != null && utilisateur.getFiliere().getId() != null) {
            filiere = filiereRepository.findById(utilisateur.getFiliere().getId()).orElse(null);
        }
        if (utilisateur.getSemestre() != null && utilisateur.getSemestre().getId() != null) {
            semestre = semestreRepository.findById(utilisateur.getSemestre().getId()).orElse(null);
        }

        return ResponseEntity.ok(new LoginResponse(
                token,
                utilisateur.getId(),
                utilisateur.getNom(),
                utilisateur.getPrenom(),
                utilisateur.getEmail(),
                utilisateur.getRole(),
                filiere,
                semestre
        ));
    }

    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody Utilisateur utilisateur) {

        // 1. Email unique
        if (utilisateurRepository.findByEmail(utilisateur.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body("Email déjà utilisé !");
        }

        // 2. Mot de passe obligatoire ✅
        if (utilisateur.getMotDePasse() == null || utilisateur.getMotDePasse().isBlank()) {
            return ResponseEntity.badRequest().body("Le mot de passe est obligatoire.");
        }

        // 3. Résoudre la filière depuis la BDD pour éviter l'entité détachée ✅
        if (utilisateur.getFiliere() != null && utilisateur.getFiliere().getId() != null) {
            Filiere filiere = filiereRepository
                    .findById(utilisateur.getFiliere().getId())
                    .orElse(null);
            utilisateur.setFiliere(filiere);
        } else {
            utilisateur.setFiliere(null);
        }

        // 3b. Résoudre le semestre depuis la BDD pour éviter l'entité détachée ✅
        if (utilisateur.getSemestre() != null && utilisateur.getSemestre().getId() != null) {
            com.pfa.exam_management.model.Semestre semestre = semestreRepository
                    .findById(utilisateur.getSemestre().getId())
                    .orElse(null);
            utilisateur.setSemestre(semestre);
        } else {
            utilisateur.setSemestre(null);
        }

        if (utilisateur.getRole() == com.pfa.exam_management.model.Role.ETUDIANT) {
            if (utilisateur.getFiliere() == null || utilisateur.getSemestre() == null) {
                return ResponseEntity.badRequest().body("Un étudiant doit obligatoirement être affecté à une filière et un semestre.");
            }
        }

        // 4. Hasher le mot de passe ✅
        utilisateur.setMotDePasse(passwordEncoder.encode(utilisateur.getMotDePasse()));

        // 5. Forcer active = true à la création ✅
        utilisateur.setActive(true);

        utilisateurRepository.save(utilisateur);
        return ResponseEntity.ok("Utilisateur créé avec succès !");
    }
}