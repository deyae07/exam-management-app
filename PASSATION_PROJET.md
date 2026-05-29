# Passation de projet — Gestion des examens universitaires

## 1. Résumé du projet

### Objectif du projet
Ce projet est une plateforme de gestion des examens universitaires qui permet de créer, planifier, publier et surveiller des sessions d’examen avec un niveau de sécurité adapté aux rôles.

### Technologies utilisées
- Backend : Spring Boot 3.5.14
- Base de données : PostgreSQL
- Frontend : React 19 + Vite
- Authentification : JWT
- Communication : API REST
- Mail : Spring Mail + Mailtrap
- Documentation API : Springdoc OpenAPI

### Architecture globale
Le projet est organisé en deux parties principales :
- `backend/exam-management` : application Spring Boot exposant toutes les API REST et gérant la logique métier
- `backend/exam-management/frontend` : application React consommant ces API

Le backend gère la sécurité, la persistance et les règles métier. Le frontend fournit les dashboards Admin et Responsable, un écran de connexion, et une page d’examen pour les étudiants.

---

## 2. Ce que j’ai personnellement développé

### Backend Spring Boot
- Construction d’une application Spring Boot complète.
- Mise en place des controllers REST pour les entités clés : utilisateurs, filières, matières, examens, plannings, semestres, sessions d’examen.
- Implémentation des services métier pour la logique de création, mise à jour, suppression et validation.

### Sécurité JWT
- Intégration d’un système JWT avec `JwtFilter`, `JwtUtil`, et `UserDetailsServiceImpl`.
- Configuration de Spring Security pour une API stateless.
- Gestion des tokens `Authorization: Bearer ...` côté frontend et backend.

### PostgreSQL avec Docker
- Projet prévu pour PostgreSQL.
- Configuration de connexion dans `application.properties`.
- Recommandation Docker fournie pour lancer PostgreSQL en local.

### APIs REST
- Mise en place d’API REST claires et exploitées par React.
- Endpoints CRUD et actions spécifiques (`generer` planning, `publier` planning, `toggle` utilisateur, `demarrer` session, `terminer` session, `evenement` session).

### Gestion des rôles
- 4 rôles définis dans `Role.java` : `ADMIN`, `RESPONSABLE`, `ENSEIGNANT`, `ETUDIANT`.
- Gestion des accès via Spring Security et `@PreAuthorize`.
- `PrivateRoute` côté frontend pour protéger les routes.

### Logique métier
- Gestion des semestres par filière.
- Gestion des examens par filière et semestre.
- Génération automatique de planning avec contraintes métier.
- Notifications mail de convocation et de rappel.

### Détection des conflits
- Validation serveur pour éviter :
  - deux examens le même jour pour une même filière,
  - moins de 2 jours d’écart entre examens d’une même filière,
  - chevauchement horaire le même jour.
- Vérification client dans le dashboard Admin et Responsable.

### Dashboard admin
- Dashboard avec statistiques globales.
- Gestion des utilisateurs.
- Gestion des filières et matières.
- Surveillances des sessions suspectes.

### Dashboard responsable
- Gestion des examens.
- Gestion des matières.
- Gestion des semestres.
- Génération et publication de planning.

### Gestion des semestres
- Liaison filière → semestres.
- Conversion automatique du champ `Filiere.semestre` en entités `Semestre`.
- Migration automatique des anciennes filières existantes avec `@PostConstruct` dans `FiliereService`.

### Corrections CORS
- Ajout de `@CrossOrigin(origins = "*")` sur les controllers.
- Activation de CORS dans `SecurityConfig`.
- Résolution des erreurs de communication entre React et Spring Boot.

### Validations backend
- Vérifications manuelles d’entrée sur l’API d’authentification.
- Encodage BCrypt des mots de passe.
- Validation de l’unicité des emails.
- Gestion des exceptions métier via `ConflitExamenException` et `GlobalExceptionHandler`.

### Structure React utilisée
- Architecture simple et directe avec `App.jsx`, `AuthContext` et `PrivateRoute`.
- Routing par rôle.
- Axios centralisé avec intercepteurs pour gérer l’authentification et les erreurs 401/403.

---

## 3. Fonctionnalités déjà opérationnelles

### Fonctionnalités backend opérationnelles
- Authentification JWT.
- Création de compte utilisateur.
- CRUD utilisateurs.
- CRUD filières.
- CRUD matières.
- CRUD examens.
- CRUD semestres.
- Génération et publication de planning.
- Détection automatique des conflits d’examen.
- Session d’examen et journalisation des événements suspects.
- Envoi de mails de convocation et rappel.

### Fonctionnalités frontend opérationnelles
- Page de connexion.
- Dashboard Admin fonctionnel.
- Dashboard Responsable fonctionnel.
- Page d’examen étudiante basique.
- Protection des routes selon rôle.
- Chargement simultané des données avec `Promise.all`.
- Gestion des erreurs et du token local.

### Fonctionnalités métier
- Interopérabilité filière / semestre / matière / examen.
- Génération planning prenant en compte :
  - max 2 examens par jour,
  - pas 2 examens de même filière le même jour,
  - délai de 2 jours entre examens d’une même filière.
- Surveillance des sessions et alerte de comportement suspect.

---

## 4. Structure du backend

### Controllers
- `AuthController` : login & register.
- `UtilisateurController` : gestion des utilisateurs.
- `FiliereController` : gestion des filières.
- `MatiereController` : gestion des matières.
- `ExamenController` : gestion des examens.
- `PlanningController` : génération et publication de planning.
- `SemestreController` : gestion des semestres.
- `SessionExamenController` : gestion des sessions d’examen.

### Services
- `UtilisateurService` : logique utilisateurs.
- `ExamenService` : logique examens et conflits.
- `PlanningService` : génération et publication de planning.
- `FiliereService` : création/édition filières et migration semestres.
- `SemestreServiceImpl` : gestion semestres.
- `SessionExamenService` : démarrage, suivi et terminaison de sessions.
- `NotificationService` : envoi de mails et rappels.

### Repositories
- `UtilisateurRepository`.
- `ExamenRepository`.
- `FiliereRepository`.
- `MatiereRepository`.
- `PlanningRepository`.
- `SemestreRepository`.
- `SessionExamenRepository`.
- `NotificationRepository`.
- `QuestionRepository`, `ReponseRepository`, `CopieRepository` (présents mais non exploités de manière visible).

### Entities
- `Utilisateur`, `Filiere`, `Matiere`, `Examen`, `Planning`, `Semestre`, `SessionExamen`, `Notification`.
- Enum cores : `Role`, `StatutExamen`, `StatutSession`, `StatutSemestre`.

### Sécurité
- `SecurityConfig` : CORS, CSRF désactivé, JWT et session stateless.
- `JwtFilter` : lecture du header Authorization.
- `JwtUtil` : génération / validation du token.
- `UserDetailsServiceImpl` : conversion `Utilisateur` en `UserDetails`.

### Flux de données
1. L’utilisateur se connecte.
2. Frontend récupère token et user.
3. Axios envoie token sur chaque requête.
4. Le filtre JWT authentifie la requête.
5. Le controller appelle le service.
6. Le service utilise les repositories pour lire ou écrire en base.
7. Les résultats sont retournés au frontend.

---

## 5. Structure du frontend

### Organisation React
- `main.jsx` : chargement de l’application.
- `App.jsx` : routing principal.
- `AuthContext.jsx` : état d’authentification global.
- `PrivateRoute.jsx` : protection des pages.
- `api/axios.js` : configuration d’Axios.

### Pages principales
- `LandingPage.jsx` : page d’accueil marketing.
- `LoginPage.jsx` : connexion.
- `DashboardAdmin.jsx` : interface admin.
- `DashboardResponsable.jsx` : interface responsable.
- `ExamenPage.jsx` : page d’examen étudiant.
- `AdminUsers.jsx` : gestion utilisateurs.
- `AdminFilieres.jsx` : gestion filières.
- `AdminMatieres.jsx` : gestion matières.
- `AdminSurveillance.jsx` : suivi des sessions suspectes.

### Composants
- `PrivateRoute.jsx` : vérifie `user` et `token`.
- `AuthContext` : stocke token et profil utilisateur.

### Routing
- `/` → `LandingPage`
- `/login` → `LoginPage`
- `/dashboardAdmin` → `DashboardAdmin`
- `/dashboardResponsable` → `DashboardResponsable`
- `/examen/:examenId` → `ExamenPage`

### Appels API
- `frontend/src/api/axios.js` gère le `baseURL` et ajoute le header Authorization.
- Les pages utilisent ce client pour appeler les endpoints backend.

### Dashboards
- Admin : statistiques, gestion utilisateurs, matières, filières, surveillance.
- Responsable : gestion de la planification, examens, matières, semestres.

---

## 6. Base de données

### Principales tables
- `utilisateurs`
- `filieres`
- `matieres`
- `examens`
- `planning`
- `semestres`
- `Sessions`
- `Notifications`

### Relations importantes
- `Utilisateur` → `Filiere`, `Semestre`
- `Matiere` → `Filiere`, `Semestre`
- `Examen` → `Matiere`, `Filiere`, `Semestre`, `Planning`
- `Planning` → `Examen`
- `Semestre` → `Filiere`
- `SessionExamen` → `Utilisateur`, `Examen`

### Logique des semestres
- Les filières ont un champ textuel `semestre` pour la saisie rapide.
- `FiliereService` convertit ce champ en entités `Semestre` si nécessaire.
- Au démarrage, `@PostConstruct initSemestresForExistingFilieres()` synchronise les anciennes filières avec les semestres existants.

### Logique des examens
- Un examen dépend d’une filière, d’une matière et d’un semestre.
- Un planning regroupe les examens planifiés.
- Les examens sont filtrés par semestre pour les étudiants.
- Le backend vérifie les conflits temporels et les règles métier avant sauvegarde.

---

## 7. Problèmes techniques résolus

### Problème CORS
- Le frontend faisait des requêtes vers le backend sur un autre port.
- J’ai ajouté `@CrossOrigin(origins = "*")` sur tous les controllers.
- J’ai activé `http.cors(withDefaults())` dans `SecurityConfig`.
- Conclusion : l’API est accessible depuis React sans erreur de navigateur.

### Problème des semestres
- Les filières stockaient un champ texte `semestre` mais pas systématiquement des entités `Semestre`.
- J’ai mis en place une migration automatique avec `@PostConstruct`.
- J’ai ajouté la conversion du texte en objets `Semestre` dans `FiliereService`.
- Résultat : cohérence entre filières et semestres dans les deux sens.

### Problème `Promise.all`
- Le dashboard charge plusieurs endpoints simultanément.
- J’ai utilisé `Promise.all` dans `DashboardAdmin` et `DashboardResponsable` pour améliorer la vitesse.
- J’ai renforcé les vérifications de données reçues avec `Array.isArray`.

### Sécurisation frontend avec `Array.isArray`
- Certaines réponses étaient parfois invalides ou vides.
- J’ai ajouté des gardes `Array.isArray(res.data) ? res.data : []`.
- Cela évite les crashs React dus à des données non structurées.

---

## 8. Ce qu’il reste à faire

### Enseignant
#### Interfaces restantes
- Dashboard Enseignant.
- Pages de consultation des examens et des copies.
- Interface de gestion des notes et corrections.

#### Fonctionnalités restantes
- Import / édition des questions.
- Visualisation des convocations.
- Attribution de matières/examens.

### Étudiant
#### Interfaces restantes
- Dashboard étudiant.
- Liste des examens accessibles.
- Interface complète de passage d’examen.
- Résultats / historique.

#### Fonctionnalités restantes
- Gestion des questions/réponses.
- Soumission de copie.
- Affichage du statut de session et du score.
- Notifications de résultats.

### Backend restant
#### Améliorations possibles
- Ajouter DTOs spécifiques au lieu d’exposer des entités JPA.
- Ajouter validation Spring `@Valid` et annotations de contraintes.
- Compléter l’API pour questions, réponses et copies.

#### Sécurité supplémentaire
- Sécuriser les actions par ressource (ex. : responsable ne gère que ses filières).
- Ajouter la gestion des tokens invalidés/blacklist.
- Externaliser la clé JWT dans un secret ou variable d’environnement.

#### Optimisation
- Ajouter la pagination aux listes importantes.
- Rendre le service de planning plus modulaire.
- Coupler notifications et historique dans l’interface.

---

## 9. Instructions pour continuer le projet

### Comment lancer le backend
- Ouvrir un terminal dans `backend/exam-management`.
- Exécuter :
  - Windows : `./mvnw.cmd spring-boot:run`
  - Linux/macOS : `./mvnw spring-boot:run`

### Comment lancer le frontend
- Ouvrir un terminal dans `backend/exam-management/frontend`.
- Installer les dépendances : `npm install`
- Lancer : `npm run dev`
- Ensuite ouvrir `http://localhost:5173`

### Docker PostgreSQL
Le repo ne contient pas encore de fichier Docker officiel.
Proposition de commande :
```bash
docker run --name examdb -e POSTGRES_DB=examdb -e POSTGRES_USER=pfa -e POSTGRES_PASSWORD=pfa1234 -p 5432:5432 -d postgres
```

### Configuration
- Backend : `backend/exam-management/src/main/resources/application.properties`
- Frontend : `backend/exam-management/frontend/src/api/axios.js`

### Ports
- Backend : `8080`
- Frontend : `5173`

### Dépendances importantes
- Backend : Spring Boot, Spring Data JPA, Spring Security, jjwt, PostgreSQL JDBC, springdoc OpenAPI
- Frontend : React, react-router-dom, axios, Vite

---

## 10. Conseils pour mon binôme

### Où commencer
1. Démarrer PostgreSQL.
2. Lancer le backend.
3. Lancer le frontend.
4. Se connecter avec un utilisateur existant.

### Fichiers importants
- `backend/exam-management/src/main/java/com/pfa/exam_management/security/SecurityConfig.java`
- `backend/exam-management/src/main/java/com/pfa/exam_management/controller/*Controller.java`
- `backend/exam-management/src/main/java/com/pfa/exam_management/service/*Service.java`
- `backend/exam-management/src/main/java/com/pfa/exam_management/model/*`
- `backend/exam-management/frontend/src/App.jsx`
- `backend/exam-management/frontend/src/context/AuthContext.jsx`
- `backend/exam-management/frontend/src/api/axios.js`
- `backend/exam-management/frontend/src/pages/DashboardAdmin.jsx`
- `backend/exam-management/frontend/src/pages/DashboardResponsable.jsx`

### Logique importante à comprendre
- Le token JWT est central pour tous les échanges.
- Les examens sont filtrés par `semestre` pour les étudiants.
- Le planning est généré automatiquement avec des contraintes métier fortes.
- Les semestres ont une logique hybride : champ texte + entité dédiée.

### Erreurs à éviter
- Ne pas modifier les entités JPA exposées sans vérifier les effets sur le JSON.
- Ne pas oublier le token Authorization pour les appels API.
- Ne pas supprimer les protections `@PreAuthorize` avant d’ajouter la logique de rôle.
- Ne pas ignorer la validation des données côté backend.

---

## 11. Conclusion
Ce projet est bien avancé côté backend et dashboards Admin/Responsable. La base de l’authentification, de la planification et de la surveillance est en place.

Ce qui reste à faire est surtout la partie utilisateur final : interfaces Enseignant et Étudiant, ainsi que la gestion des questions/réponses et des copies. Le projet est prêt à être repris grâce à cette structure claire et cohérente.
