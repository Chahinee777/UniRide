# UniRide - Chapitre 1 : Évolution des architectures logicielles

UniRide est une plateforme de covoiturage universitaire : les étudiants proposent des trajets
(campus, ville, quartier), réservent des places, paient, notent les conducteurs et signalent des problèmes.

Ce chapitre ne contient pas encore de code : il fixe le besoin et justifie l'architecture retenue.

## Acteurs

| Acteur | Rôle |
|--------|------|
| Étudiant passager | Cherche un trajet, réserve une place, paie, laisse un avis |
| Étudiant conducteur | Publie un trajet, gère ses places |
| Administrateur | Gère les utilisateurs, traite les réclamations |

## Domaines métier

Utilisateurs, trajets, réservations, paiements, notifications, avis, réclamations.

## Comparaison des architectures

| Architecture | Principe | Limites pour UniRide |
|--------------|----------|----------------------|
| **Monolithe** | Une seule application, un seul déploiement, une seule base | Tout redéployer pour un changement ; impossible de faire monter en charge la recherche de trajets seule ; une panne bloque tout |
| **N-Tiers** | Séparation en couches (présentation, métier, données) | Meilleure organisation du code, mais toujours un seul bloc déployé et une base partagée |
| **SOA** | Services métier exposés et orchestrés (souvent via un ESB) | Couplage au bus central, contrats lourds (SOAP/XML), gouvernance complexe |
| **Microservices** | Petits services autonomes, une responsabilité et une base chacun, communication REST/messages | Plus de composants à opérer (découverte, passerelle, sécurité, supervision) |

## Choix retenu : microservices

Chaque domaine métier devient un service indépendant, déployable et scalable séparément,
avec sa propre base de données :

| MS | Service | Responsabilité |
|----|---------|----------------|
| MS1 | user-service | Profils étudiants et conducteurs |
| MS2 | ride-service | Trajets proposés |
| MS3 | booking-service | Réservations de places |
| MS4 | payment-service | Paiements |
| MS5 | notification-service | Notifications |
| MS6 | review-service | Avis et notes |
| MS7 | complaint-service | Réclamations |

Les services communiquent par des **API REST** (services Web) sur HTTP/JSON : c'est un système
distribué, avec les défis qui vont avec (latence, pannes partielles, découverte des services,
sécurité), traités dans les chapitres suivants.

## Feuille de route

| Chapitre | Contenu |
|----------|---------|
| 1 | Architectures logicielles et systèmes distribués (ce document) |
| 2 | API REST et documentation OpenAPI/Swagger |
| 3 | Migration vers une architecture Microservices |
| 4 | Découverte de services (Eureka) et observabilité (Actuator) |
| 5 | API Gateway |
