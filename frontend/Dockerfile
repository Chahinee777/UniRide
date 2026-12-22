# syntax=docker/dockerfile:1
# ---- Build stage: type-check and bundle the React app ----
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci --no-audit --no-fund
COPY . .
# Baked into the bundle at build time (the browser reaches Keycloak on the host's port 8180).
ARG VITE_KEYCLOAK_URL=http://localhost:8180
ARG VITE_KEYCLOAK_REALM=UniRide
ARG VITE_KEYCLOAK_CLIENT_ID=uniride-frontend
ARG VITE_ROLE_CLIENT_ID=uniride-service
# Empty: the app calls /api on its own origin and nginx forwards it to the gateway (no CORS needed).
ARG VITE_API_URL=
# Shown on the sign-in page; Jenkins passes its build number.
ARG VITE_APP_VERSION=dev
RUN npm run build

# ---- Runtime stage: nginx serves the static files and proxies /api ----
FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=10s --timeout=3s --retries=5 CMD wget -qO- http://127.0.0.1/healthz || exit 1
