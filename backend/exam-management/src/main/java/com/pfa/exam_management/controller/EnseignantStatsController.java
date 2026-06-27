package com.pfa.exam_management.controller;

import com.pfa.exam_management.dto.EnseignantStatsDTO;
import com.pfa.exam_management.service.EnseignantStatsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/enseignant/dashboard-stats")
@CrossOrigin(origins = "*")
public class EnseignantStatsController {

    @Autowired
    private EnseignantStatsService statsService;

    @GetMapping
    @PreAuthorize("hasRole('ENSEIGNANT')")
    public ResponseEntity<EnseignantStatsDTO> getStats(Authentication authentication) {
        String email = authentication.getName();
        EnseignantStatsDTO stats = statsService.getDashboardStats(email);
        return ResponseEntity.ok(stats);
    }
}
