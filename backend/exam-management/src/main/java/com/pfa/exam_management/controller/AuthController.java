package com.pfa.exam_management.controller;

import com.pfa.exam_management.dto.LoginRequest;
import com.pfa.exam_management.dto.LoginResponse;
import com.pfa.exam_management.model.Utilisateur;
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
@CrossOrigin(origins = "*")//autorise React (sur un autre port) à appeler ton API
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
    private PasswordEncoder passwordEncoder;

    // POST /api/auth/login
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {

        // 1. Vérifier email + password
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getMotdepasse()
                )
        );

        // 2. Charger l'utilisateur
        UserDetails userDetails = userDetailsService
                .loadUserByUsername(request.getEmail());

        // 3. Générer le token
        String token = jwtUtil.generateToken(userDetails);

        // 4. Récupérer les infos complètes
        Utilisateur utilisateur = utilisateurRepository
                .findByEmail(request.getEmail())
                .orElseThrow();

        // 5. Retourner la réponse
        return ResponseEntity.ok(new LoginResponse(
                token,
                utilisateur.getId(),
                utilisateur.getNom(),
                utilisateur.getPrenom(),
                utilisateur.getEmail(),
                utilisateur.getRole()
        ));
    }

    // POST /api/auth/register
    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody Utilisateur utilisateur) {
        // Vérifier si email déjà existant
        if (utilisateurRepository.findByEmail(utilisateur.getEmail()).isPresent()) {
            return ResponseEntity.badRequest().body("Email déjà utilisé !");
        }

        // Hasher le mot de passe avant de sauvegarder
        utilisateur.setMotDePasse(
                passwordEncoder.encode(utilisateur.getMotDePasse())
        );

        utilisateurRepository.save(utilisateur);
        return ResponseEntity.ok("Utilisateur créé avec succès !");
    }
}