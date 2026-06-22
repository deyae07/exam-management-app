package com.pfa.exam_management.service;

import com.pfa.exam_management.exception.ConflitExamenException;
import com.pfa.exam_management.model.*;
import com.pfa.exam_management.repository.ExamenRepository;
import com.pfa.exam_management.repository.PlanningRepository;
import com.pfa.exam_management.repository.UtilisateurRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;

@Service
public class PlanningService {

    @Autowired
    private PlanningRepository planningRepository;

    @Autowired
    private ExamenRepository examenRepository;
    @Autowired
    private NotificationService notificationService;

    @Autowired
    private UtilisateurRepository utilisateurRepository;
    //CRUD

    public List<Planning> getAllPlannings() {
        return planningRepository.findAll();
    }

    public Optional<Planning> getPlanningById(Long id) {
        return planningRepository.findById(id);
    }

    public void deletePlanning(Long id) {
        planningRepository.deleteById(id);
    }

    // Algorithme de génération automatique
@Transactional
    public Planning genererPlanning(String anneeUniversitaire,
                                    LocalDate dateDebut,
                                    LocalDate dateFin) {

        // 1. Récupère tous les examens non encore planifiés
        List<Examen> examensAplacer = examenRepository
                .findByStatut(StatutExamen.PLANIFIE);

        if (examensAplacer.isEmpty()) {
            throw new ConflitExamenException(
                    "Aucun examen avec statut PLANIFIE trouvé"
            );
        }

        // 2. Crée le planning
        Planning planning = new Planning();
        planning.setAnneeUniversitaire(anneeUniversitaire);
        planning.setDateGeneration(LocalDate.now());
        planning.setStatut(StatutExamen.PLANIFIE);

        // 3. Construit la liste des jours disponibles (sans weekends)
        List<LocalDate> joursDisponibles = new ArrayList<>();
        LocalDate jour = dateDebut;
        while (!jour.isAfter(dateFin)) {
            // DayOfWeek : LUNDI=1 ,Mardi=2... FRIDAY=5, SATURDAY=6, SUNDAY=7
            if (jour.getDayOfWeek().getValue() <= 5) {
                joursDisponibles.add(jour);
            }
            jour = jour.plusDays(1);
        }

        if (joursDisponibles.isEmpty()) {
            throw new ConflitExamenException(
                    "Aucun jour disponible dans la période donnée"
            );
        }

        // 4. Algorithme de placement
        // Map : date -> liste des cohortes (filiere-semestre) déjà planifiées ce jour
        Map<LocalDate, List<String>> cohorteParJour = new HashMap<>();
        // Map : cohorteKey -> dernière date d'examen planifiée
        Map<String, LocalDate> dernierExamenParCohorte = new HashMap<>();

        Planning savedPlanning = planningRepository.save(planning);

        for (Examen examen : examensAplacer) {
            String cohorteKey = examen.getFiliere().getId() + "-" + examen.getSemestre().getId();
            boolean place = false;

            for (LocalDate date : joursDisponibles) {

                List<String> cohortesDuJour = cohorteParJour
                        .getOrDefault(date, new ArrayList<>());
                LocalDate dernierExamen = dernierExamenParCohorte.get(cohorteKey);

                // Contrainte : pas 2 examens du même semestre de la même filière le même jour
                if (cohortesDuJour.contains(cohorteKey)) continue;

                // Contrainte : Minimum 1 jour de repos entre deux examens du même semestre
                if (dernierExamen != null &&
                        date.isBefore(dernierExamen.plusDays(2))) continue;

                // SI  Toutes les contraintes respectées -> on place l'examen
                examen.setDateExamen(date);
                examen.setPlanning(savedPlanning);

                // Met à jour les maps
                cohortesDuJour.add(cohorteKey);
                cohorteParJour.put(date, cohortesDuJour);
                dernierExamenParCohorte.put(cohorteKey, date);

                examenRepository.save(examen);
                place = true;
                break;
            }

            if (!place) {
                throw new ConflitExamenException(
                        "Impossible de placer l'examen '" + examen.getTitre() +
                                "' — période trop courte ou trop de contraintes"
                );
            }
        }

        // Envoi des convocations - UNIQUEMENT aux étudiants ACTIFS
        for (Examen examen : examensAplacer) {
            List<Utilisateur> etudiants;
            if (examen.getSemestre() != null) {
                etudiants = utilisateurRepository.findByFiliereAndSemestre(examen.getFiliere(), examen.getSemestre());
            } else {
                etudiants = utilisateurRepository.findByFiliere(examen.getFiliere());
            }
            
            for (Utilisateur etudiant : etudiants) {
                // La condition complète avec isActive()
                if (etudiant.getRole() == Role.ETUDIANT && etudiant.isActive()) {
                    notificationService.envoyerConvocation(etudiant, examen);
                }
            }
        }

        return savedPlanning;
    }

    public Planning publierPlanning(Long id) {
        Planning planning = getPlanningById(id)
                .orElseThrow(() -> new RuntimeException("Planning non trouvé avec l'id : " + id));
        planning.setStatut(StatutExamen.PUBLIE);

        if (planning.getExamens() != null) {
            for (Examen examen : planning.getExamens()) {
                examen.setStatut(StatutExamen.PUBLIE);
                examenRepository.save(examen);
            }
        }

        return planningRepository.save(planning);
    }
}