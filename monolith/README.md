# UniRide - Monolith

The 7 UniRide microservices as **one Spring Boot application**, with the same API, on the same port as the Gateway.
The microservices in the parent folder are not changed.

| | Microservices | Monolith |
|---|---|---|
| Applications | 7 services + Eureka + Gateway | 1 |
| Port | 8081-8087 behind 8080 | 8080 |
| Database | 7 MySQL databases | 1 (`uniride_monolith`, 7 tables) |
| Ride/booking notifications | RabbitMQ queues | Spring events inside the application |
| Security | Keycloak, checked in the Gateway and in each service | Keycloak, checked once |

## Structure
One package per former microservice, in `src/main/java/tn/esprit/uniride`:
`user`, `ride`, `booking`, `payment`, `notification`, `review`, `complaint` (each with `controller`, `service`,
`repository`, `entity`) and `config` for the shared security.

`RideService` and `BookingService` publish an event, and `notification/listener/NotificationListener` writes it to the
console, as the RabbitMQ consumers did. Unlike a RabbitMQ queue, an event is lost if the application stops before handling it.

## Run with Docker
Stop the microservices version first: both use ports 8080, 8180 and 3000.

```bash
cd monolith
docker compose up -d --build                       # backend, MySQL and Keycloak
docker compose --profile frontend up -d --build    # the same + the React app
docker compose --profile frontend down             # stop (add -v to also delete this version's data)
```

- API: http://localhost:8080/api/users (and `rides`, `bookings`, `payments`, `notifications`, `reviews`, `complaints`)
- Swagger: http://localhost:8080/swagger-ui.html
- React app: http://localhost:3000
- MySQL: `localhost:3308`, separate from the microservices data

Users, roles and the Postman collection are the same as in the [main README](../README.md).

## Run from the IDE
Needs JDK 17+, MySQL on `localhost:3306` (XAMPP/WAMP, `root` without password) and Keycloak
(`docker compose up -d keycloak`). Then run `UniRideApplication`, or `mvn spring-boot:run`.

## Tests
`mvn test` checks CRUD, roles and notifications for all 7 modules. It needs neither MySQL nor Keycloak.
The coverage report is written to `target/site/jacoco/index.html`.

## Metrics
Prometheus reads http://localhost:8080/actuator/prometheus (no token needed).
