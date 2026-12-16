# UniRide - Chapitre 2 : API REST et documentation OpenAPI/Swagger

Première API REST de UniRide : la ressource **Ride** (trajet), exposée par une application
Spring Boot 3.3 / Java 17 / MySQL et documentée avec OpenAPI (springdoc).

## Ressource et méthodes HTTP

| Méthode | Chemin | Rôle | Code de réponse |
|---------|--------|------|-----------------|
| GET | `/api/rides` | Lister les trajets | 200 |
| GET | `/api/rides/{id}` | Lire un trajet | 200, 404 si absent |
| POST | `/api/rides` | Créer un trajet (validé) | 201, 400 si invalide |
| PUT | `/api/rides/{id}` | Modifier un trajet | 200, 404 |
| DELETE | `/api/rides/{id}` | Supprimer un trajet | 204, 404 |

Les échanges se font en **JSON** :

```json
{
  "driverId": 1,
  "departure": "Tunis",
  "destination": "ESPRIT Ghazela",
  "departureTime": "2026-12-01T08:30:00",
  "availableSeats": 3,
  "pricePerSeat": 5.0,
  "vehicleModel": "Clio 4"
}
```

## Lancer

Prérequis : JDK 17, Maven, MySQL sur `localhost:3306` (`root`, mot de passe vide ; la base
`uniride_ride` est créée automatiquement).

```bash
cd ride-service
mvn spring-boot:run
```

## Documentation et tests

- Swagger UI : http://localhost:8082/swagger-ui.html
- Contrat OpenAPI (JSON) : http://localhost:8082/v3/api-docs
- Tester avec un client HTTP (Postman, curl, ou directement depuis Swagger UI) :

```bash
curl http://localhost:8082/api/rides
```
