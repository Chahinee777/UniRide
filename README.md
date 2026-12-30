# UniRide - Microservices (first validation: CRUD only)

Spring Boot 3.3 / Java 17 / Maven / MySQL (local). One independent project per microservice,
one MySQL database per service (created automatically on first start).

| MS | Project | Port | Database | Base path |
|----|---------|------|----------|-----------|
| MS1 | `user-service` | 8081 | `uniride_user` | `/api/users` |
| MS2 | `ride-service` | 8082 | `uniride_ride` | `/api/rides` |
| MS3 | `booking-service` | 8083 | `uniride_booking` | `/api/bookings` |
| MS4 | `payment-service` | 8084 | `uniride_payment` | `/api/payments` |
| MS5 | `notification-service` | 8085 | `uniride_notification` | `/api/notifications` |
| MS6 | `review-service` | 8086 | `uniride_review` | `/api/reviews` |
| MS7 | `complaint-service` | 8087 | `uniride_complaint` | `/api/complaints` |
| MS8 | `chatbot-service` | 8088 | none (reads the other services) | `/api/chat` |

## Prerequisites
- JDK 17+, Maven 3.9+
- MySQL running on `localhost:3306` (XAMPP/WAMP). Default credentials in each
  `application.properties`: user `root`, empty password. Change them if yours differ.

## Run a service
```bash
cd user-service
mvn spring-boot:run
```
Or open the folder in IntelliJ / VS Code and run `*ServiceApplication`.

Each service exposes the same CRUD endpoints:

| Method | Path | Description |
|--------|------|-------------|
| GET | `<base>` | List all |
| GET | `<base>/{id}` | Get one (404 if missing) |
| POST | `<base>` | Create (201, validated) |
| PUT | `<base>/{id}` | Update |
| DELETE | `<base>/{id}` | Delete (204) |

## Sample payloads

**MS1 - User** (`POST /api/users`)
```json
{
  "firstName": "Chahine",
  "lastName": "Student",
  "email": "student@esprit.tn",
  "phone": "string",
  "university": "string"
}
```

**MS2 - Ride** (`POST /api/rides`)
```json
{
  "driverId": 1,
  "departure": "Tunis",
  "destination": "ESPRIT Ghazela",
  "departureTime": "2026-12-01T08:30:00",
  "availableSeats": 3,
  "pricePerSeat": 5.0,
  "vehicleModel": "string",
  "vehiclePlate": "string"
}
```

**MS3 - Booking** (`POST /api/bookings`)
```json
{
  "rideId": 1,
  "passengerId": 1,
  "seats": 2
}
```

**MS4 - Payment** (`POST /api/payments`)
```json
{
  "bookingId": 1,
  "userId": 1,
  "amount": 10.0,
  "method": "CARD",
  "transactionRef": "string"
}
```

**MS5 - Notification** (`POST /api/notifications`)
```json
{
  "userId": 1,
  "title": "string",
  "message": "string",
  "seen": false
}
```

**MS6 - Review** (`POST /api/reviews`)
```json
{
  "rideId": 1,
  "reviewerId": 1,
  "driverId": 1,
  "rating": 5,
  "comment": "string"
}
```

**MS7 - Complaint** (`POST /api/complaints`)
```json
{
  "userId": 1,
  "rideId": 1,
  "subject": "string",
  "description": "string",
  "response": "string"
}
```

## Chatbot (`chatbot-service`, Groq + OpenFeign)

`POST /api/chat` answers questions about carpooling only, using UniRide's live data. The front-end shows it as a round
button at the bottom right of every page.

```json
{ "message": "Which rides still have seats?", "history": [] }
```

How it works (`ChatService`):
1. The rules (carpooling only, never invent, read only), the last messages and the question are sent to Groq.
2. Groq does not know our data, so it asks for it with a *tool call*: `read_data(resource, search)`.
3. `UniRideDataService` reads the resource from the right microservice with OpenFeign. `FeignConfig` forwards the user's
   token, so Keycloak roles still apply. The rows go back to Groq, which writes the answer.

- **Privacy:** emails, phones and vehicle plates are never sent to Groq. A `user` only gets their own bookings, payments, complaints
  and notifications; an `admin` gets everyone's. The user is found by email (same email in Keycloak and user-service).
- **Key:** put `GROQ_API_KEY` in `.env` (free key: https://console.groq.com/keys). Only this service reads it. Without a key,
  the rest of UniRide works and the chat shows an error message.
- **Model:** `GROQ_MODEL` (default `openai/gpt-oss-120b`).
- **Free Groq limits** (measured on 2026-12-30, per model): 100 requests a day and 8000 tokens a minute. One question uses 1 to 3 requests.
  When the limit is reached the chat says so; setting `GROQ_MODEL=openai/gpt-oss-20b` and restarting the service uses that model's own limit.
- After a start, the chatbot needs up to a minute to see the other services in Eureka.

## Infrastructure (workshops: Eureka, Actuator, API Gateway)

| Project | Port | Role |
|---------|------|------|
| `eureka-server` | 8761 | Service discovery (dashboard: http://localhost:8761) |
| `api-gateway` | 8080 | Single entry point (8085 is taken by notification-service) |

**Start order:** MySQL -> `eureka-server` -> the 8 services -> `api-gateway`.

### Through the Gateway (use these URLs in Postman)
`http://localhost:8080/api/users`, `/api/rides`, `/api/bookings`, `/api/payments`,
`/api/notifications`, `/api/reviews`, `/api/complaints`, `/api/chat` (routes `lb://<service-name>`, resolved by Eureka).

- Unified Swagger portal: http://localhost:8080/swagger-ui.html (dropdown with the 8 services)
- Per-service Swagger: `http://localhost:<port>/swagger-ui.html`
- Postman: import `UniRide-Gateway.postman_collection.json` (3 requests per service, all via the Gateway)

### Actuator (each service)
`/actuator/health` (details always shown, status reflected in Eureka), `/actuator/info`
(name, version, description, team), `/actuator/metrics` (try `/actuator/metrics/http.server.requests`
and `?tag=status:200`).

### Load balancing
Default = Round Robin. `api-gateway` forces **Random** for `user-service` only
(`@LoadBalancerClient` + `UserLoadBalancerConfig`). To observe it, start a second instance:
```bash
cd user-service
mvn spring-boot:run -Dspring-boot.run.arguments=--server.port=9081
```
then call `http://localhost:8080/api/users` several times and read the Gateway logs
(use `ride-service` instead to observe the default Round Robin).

## RabbitMQ (workshop: asynchronous communication)

Mapping of the workshop (Job -> Candidat) to UniRide:

| Workshop | UniRide | Queue |
|----------|---------|-------|
| `JobProducer` (Job MS) | `RideProducer` in `ride-service` (on `POST /api/rides`) | `rideQueue` |
| `JobProducer` (Job MS) | `BookingProducer` in `booking-service` (on `POST /api/bookings`) | `bookingQueue` |
| `RabbitMQConfig` + `JobConsumer` (Candidat MS) | `RabbitMQConfig` + `RideConsumer` / `BookingConsumer` in `notification-service` | declares both queues |

**Start order:** RabbitMQ -> Eureka -> `notification-service` (declares the queues) -> `ride-service` / `booking-service` -> Gateway.

RabbitMQ: install Erlang + RabbitMQ (see the workshop) or `docker compose up -d rabbitmq`.
UI: http://localhost:15672 (guest / guest).

**Test:** `POST http://localhost:8080/api/rides` then check the console of `ride-service`
(`Notification envoyée à RabbitMQ : ...`) and of `notification-service` (`NOUVELLE NOTIFICATION`).
**Async test:** stop `notification-service`, create a ride, see 1 message *Ready* in `rideQueue`
(Queues and Streams), restart `notification-service` and watch it consume the message.

Messages are JSON (`NotificationMessage`: `userId`, `title`, `message`). `notification-service` saves each one in its
`notifications` table for the driver of the ride, so it appears in `GET /api/notifications` and on the Notifications page.

## OpenFeign (synchronous communication)

`booking-service` calls `ride-service` before it accepts a booking (`RideClient`, `@FeignClient(name = "ride-service")`).
The address comes from Eureka, there is no URL in the code. `FeignConfig` forwards the caller's Keycloak token.

| Case (`POST /api/bookings`) | Answer |
|------|--------|
| Ride open, enough seats left | 201 |
| Ride does not exist | 404 |
| Ride not `OPEN`, or not enough seats left | 409 |
| `ride-service` stopped or not answering | 503 |

Seats left = `availableSeats` of the ride - seats of its bookings that are not `CANCELLED`.
Confirming or cancelling a booking takes no new seat, so it works even when `ride-service` is stopped.

**Test:** `docker compose stop ride-service`, book a seat (503), then `docker compose start ride-service` and book again (201).

## Security with Keycloak (workshops: secure a MS + secure the Gateway)

Realm **UniRide** is imported automatically from `keycloak/realm-export.json`:
`docker compose up -d keycloak` -> http://localhost:8180 (admin / admin).

| Item | Value |
|------|-------|
| Client `gateway` | confidential, secret `gateway-secret`, Service Accounts (Client Credentials) enabled |
| Client `uniride-service` | confidential, secret `uniride-secret`, Direct Access Grants enabled, client roles `user` and `admin` |
| User `admin` / `admin123` | role `admin` |
| User `chahine` / `chahine123` | role `user` |

Two layers:
1. **Gateway** (`api-gateway`, reactive `SecurityConfig`): validates the JWT (signature, issuer, expiration); no token = **401**.
2. **Each microservice** (`config/SecurityConfig`): same JWT validation + roles read from `resource_access.uniride-service.roles`:
   `GET /api/**` -> `user` or `admin`; `POST/PUT/DELETE` -> `admin` only (**403** otherwise). `/actuator/**` and Swagger stay public.

Token endpoint: `http://localhost:8180/realms/UniRide/protocol/openid-connect/token`.
Postman: import `UniRide-Gateway.postman_collection.json`, run one request of folder *0 - Keycloak tokens*
(the token is stored in `{{token}}` and used as Bearer by every other request).
Expected: no token = 401; `chahine` GET = 200 but POST = 403; `admin` POST = 201; `gateway` client-credentials token = read-only (role `user` on its service account).

**Start order:** Keycloak + RabbitMQ -> Eureka -> `notification-service` -> other services -> Gateway.
Dev-only credentials (do not reuse in production).

## Docker (all services + infrastructure)

Each module has a multi-stage `Dockerfile` (Maven build, then a slim JRE 17 image) and a `.dockerignore`.
`docker-compose.yml` starts MySQL, RabbitMQ, Keycloak (realm imported), Eureka, the 8 microservices and the Gateway:

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f notification-service
docker compose down        # add -v to wipe the MySQL volume
```
Same URLs as before (Gateway `http://localhost:8080`, Eureka `http://localhost:8761`, Keycloak `http://localhost:8180`).
MySQL is published on host port **3307** (not 3306) to avoid a clash with a local XAMPP/WAMP.

**Settings:** credentials and memory come from `.env` (`copy .env.example .env` on Windows, `cp` elsewhere).
Without `.env` the same dev defaults are used: MySQL `root` / `root`, RabbitMQ `guest` / `guest`, Keycloak `admin` / `admin`,
512 MB per Spring container (lower `SERVICE_MEM_LIMIT` to `384m` on an 8 GB laptop).
If you ran the stack before with an empty MySQL password, reset the volume once: `docker compose down -v`.

**Demo data:** the database starts empty. Once every service is `healthy`, double-click `demo-data/load-demo-data.cmd`
(or run it from a terminal). It adds 14 users, 12 rides and their bookings, payments, reviews, complaints and notifications.
It deletes nothing and can run again: it only adds what is missing, and moves past demo rides back to the coming days.
On Linux/macOS:
```bash
docker cp demo-data/demo-data.sql uniride-mysql:/tmp/demo-data.sql
docker exec uniride-mysql sh -c 'MYSQL_PWD=$MYSQL_ROOT_PASSWORD mysql -uroot --table < /tmp/demo-data.sql'
```

**Startup order** is enforced by healthchecks (`docker compose ps` shows `healthy`):
MySQL + RabbitMQ + Keycloak + Eureka -> `notification-service` (declares the queues) -> the other services -> `api-gateway`.
The first start takes 2-4 minutes; the Gateway answers only once every service is healthy.
To run only the infrastructure and start the services from your IDE: `docker compose up -d mysql rabbitmq keycloak eureka-server`
(then MySQL for the IDE services stays on your local 3306 unless you point them to 3307).

## Frontend (React + Liquid Glass UI)

`frontend/` is a React 19 + Vite app that signs in with Keycloak (public client `uniride-frontend`, PKCE)
and calls every CRUD endpoint through the Gateway.

- **With Docker:** `docker compose up -d --build` also builds the `frontend` service: open http://localhost:3000.
  nginx serves the built app and forwards `/api` to the Gateway inside the Docker network.
- **For development:** `cd frontend && npm install && npm run dev`, then open http://localhost:5173 (hot reload).

Details in [frontend/README.md](frontend/README.md).

## Monitoring (Prometheus + Grafana)

`docker compose up -d` also starts both. Open **http://localhost:3001** (no sign-in needed to look).

1. Each service publishes its numbers on `/actuator/prometheus` (Actuator + Micrometer).
2. **Prometheus** (http://localhost:9090) reads them every 5 seconds; the list of services is in `monitoring/prometheus.yml`.
3. **Grafana** draws them: services up or down, requests, errors, memory and CPU.

**Demo:** `docker compose stop ride-service`. After a few seconds `ride-service` turns red (DOWN), and calls to
`/api/rides` through the Gateway return 503 and appear under *Errors*. `docker compose start ride-service` brings it back.
Grafana shows UP before the Gateway can use the service again: wait about a minute, because the Gateway
refreshes its list from Eureka every 30 seconds. The same applies right after the first start.

- Errors are counted by the Gateway, because a stopped service cannot report its own errors.
- Prometheus uses a fixed list instead of Eureka, because a stopped service leaves Eureka and would disappear instead of showing DOWN.

## Automatic builds (GitHub Actions)

On every push, `.github/workflows/build.yml` compiles each service and runs its unit tests (`mvn verify`), and builds
the frontend. Results are in the **Actions** tab. The unit tests use a fake repository (Mockito), so they need no database.

## Not included yet (next steps)
Config Server, DTOs for the REST APIs.
