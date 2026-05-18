package com.pfa.exam_management.controller;

import com.pfa.exam_management.model.Planning;
import com.pfa.exam_management.service.PlanningService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/plannings")
@CrossOrigin(origins = "*")
public class PlanningController {

    @Autowired
    private PlanningService planningService;

    @GetMapping
    public List<Planning> getAllPlannings() {
        return planningService.getAllPlannings();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Planning> getPlanningById(@PathVariable Long id) {
        return planningService.getPlanningById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePlanning(@PathVariable Long id) {
        planningService.deletePlanning(id);
        return ResponseEntity.noContent().build();
    }

    // ─── Endpoint principal — génération automatique ─────────────────
    @PostMapping("/generer")
    public ResponseEntity<Planning> genererPlanning(
            @RequestParam String anneeUniversitaire,
            @RequestParam String dateDebut,
            @RequestParam String dateFin) {

        Planning planning = planningService.genererPlanning(
                anneeUniversitaire,
                LocalDate.parse(dateDebut),
                LocalDate.parse(dateFin)
        );
        return ResponseEntity.ok(planning);
    }

    @PutMapping("/{id}/publier")
    public ResponseEntity<Planning> publierPlanning(@PathVariable Long id) {
        return ResponseEntity.ok(planningService.publierPlanning(id));
    }
}