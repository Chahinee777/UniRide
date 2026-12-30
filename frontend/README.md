# UniRide frontend

React 19 + Vite + TypeScript + Tailwind v4, styled with [Liquid Glass UI](https://liquidglass.onemorethink.dev/)
(components copied into `src/components/liquid-glass/` by the shadcn CLI, as the library recommends).

## Run

**With Docker** (everything, from the repo root):

```bash
docker compose up -d --build      # frontend on http://localhost:3000
```

The `frontend` image is a two-stage build (`Dockerfile`): Node 22 runs `npm run build`, then nginx
serves `dist/` and forwards `/api/` to `api-gateway:8080` inside the Docker network (`nginx.conf`).
The Keycloak settings are build args (`VITE_KEYCLOAK_URL`, …) baked into the bundle.

**For development** (hot reload):

```bash
docker compose up -d --build      # from the repo root: Keycloak, gateway, services
cd frontend
npm install
npm run dev                       # http://localhost:5173
```

Sign in with `admin / admin123` (admin, full CRUD) or `chahine / chahine123` (user, can read and book a seat for themselves).

## How it talks to the backend

| Concern | How |
|---------|-----|
| Login | Keycloak realm `UniRide`, public client **`uniride-frontend`** (Authorization Code + PKCE), via `keycloak-js`. The client is declared in `keycloak/realm-export.json`. |
| Roles | Read from `resource_access.uniride-service.roles` in the access token, as the services do. `admin` sees create/edit/delete buttons; `user` can only read and book a seat for themselves (the services answer 403 to its other writes). |
| API calls | Every request goes to `/api/**` with `Authorization: Bearer <token>`. In dev and `npm run preview`, Vite proxies `/api` to the gateway on `http://localhost:8080`, so the gateway needs no CORS setup. |
| Endpoints | The 5 CRUD endpoints (`GET` list, `GET /{id}`, `POST`, `PUT /{id}`, `DELETE /{id}`) of users, rides, bookings, payments, notifications, reviews and complaints. |
| Current user | Keycloak accounts and user-service records are linked by **email** (create a user with `admin@uniride.tn` to have bookings/reviews prefilled with your id). |

> Keycloak imports the realm only when it does not exist yet. If your Keycloak container already
> has the `UniRide` realm, recreate it (`docker compose up -d --force-recreate keycloak`) or add the
> `uniride-frontend` client by hand in the admin console (public, standard flow, redirect
> `http://localhost:5173/*` and `http://localhost:3000/*`, web origins `http://localhost:5173` and `http://localhost:3000`).

## Pages

- **Sign-in**: a carousel of cars behind the Keycloak button (`src/pages/LoginPage.tsx`, `src/components/login/`). To change a car, replace `public/cars/<id>.webp` and `<id>-blur.webp` (1800 x 900 frame, car about 1400 wide and centred, tyres on y = 800; the blurred copy is 600 wide) and edit the `CARS` list.
  Pressing the Golf (or "3D view") opens a 3D model to turn and zoom, drawn with three.js, which is downloaded only then (`CarViewer.tsx`, `car-scene.ts`). Any car gets one with a `model` in `CARS`. The Golf is by [Ddiaz Design](https://sketchfab.com/3d-models/2019-volkswagen-golf-r-ae63f9a1b236480588bd2e8dcce7b7b2), CC BY-NC-SA 4.0: non-commercial use only, keep the credit (`public/models/LICENSE.md`).

  ![Golf in 3D](docs/screenshots/golf-3d.png)
- **Dashboard**: counts from the 7 services, next departures, latest notifications.
- **Rides**: cards with search and status filter, book a seat, offer a ride; **ride detail** with its bookings and reviews.
- **Bookings, Payments, Reviews, Complaints, Notifications, Users**: table with search, create/edit dialog, delete confirmation. Id fields are selects filled from the related service.
- **Carpooling assistant** (`src/components/app/ChatWidget.tsx`): chat button on every page, calls `POST /api/chat` (chatbot-service).
- **Profile**: Keycloak claims, roles, and the matching user-service record.

## Config

Optional `.env.local` (see `.env.example`): `VITE_KEYCLOAK_URL`, `VITE_KEYCLOAK_REALM`,
`VITE_KEYCLOAK_CLIENT_ID`, `VITE_ROLE_CLIENT_ID`, `VITE_API_URL`, and `GATEWAY_URL` for the proxy target.

## Screenshots

| Light | Dark |
|---|---|
| ![Sign-in, light](docs/screenshots/light-login.png) | ![Sign-in, dark](docs/screenshots/dark-login.png) |
| ![Dashboard, light](docs/screenshots/light-dashboard.png) | ![Dashboard, dark](docs/screenshots/dark-dashboard.png) |
| ![Bookings, light](docs/screenshots/light-bookings.png) | ![Rides, dark](docs/screenshots/dark-rides.png) |

Light, dark or system theme: the toggle sits at the bottom of the sidebar and on the login page (saved in localStorage).
