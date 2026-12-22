# syntax=docker/dockerfile:1
# ---- Build stage ----
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
# ~/.m2 is a BuildKit cache shared with the microservice builds: a failed or repeated build does not re-download everything.
# sharing=locked = one Maven download at a time (avoids flooding Maven Central); retries cover dropped TLS handshakes.
RUN --mount=type=cache,target=/root/.m2,sharing=locked \
    mvn -B -q package -DskipTests \
        -Daether.connector.http.retryHandler.count=5 \
        -Daether.connector.basic.threads=2

# ---- Runtime stage ----
# eclipse-temurin already ships curl (used by the compose healthchecks)
FROM eclipse-temurin:17-jre
WORKDIR /app
RUN groupadd -r app && useradd -r -g app app
COPY --from=build /app/target/*.jar app.jar
USER app
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
