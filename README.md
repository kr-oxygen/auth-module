# Auth module

NestJS auth API with Passport JWT (register, login, protected `GET /auth/me`). React frontend with Vite.

## Run the app

Follow these steps in order.

### 1. Install dependencies

**API:**

```bash
cd api
npm install
cd ..
```

**Frontend:**

```bash
cd frontend
npm install
cd ..
```

### 2. Start the database (Docker)

From the project root:

```bash
docker compose up -d
```

### 3. Environment

Copy `.env.example` to `.env` (in repo root or in `api/` if you run from there). The default `DATABASE_URL` uses port **5433** to match the Docker Compose mapping. Set `JWT_SECRET` and optionally `JWT_EXPIRES_IN` and `PORT`.

Main env vars:

- `DATABASE_URL` – PostgreSQL connection string (e.g. `postgresql://auth_user:auth_password@localhost:5433/auth_db`)
- `JWT_SECRET` – secret used to sign and verify JWTs
- `JWT_EXPIRES_IN` – token expiry (e.g. `7d`)
- `PORT` – API port (default 9000)
- `MAX_LOGIN_ATTEMPTS` – lock account after N failed logins (default 5)
- `LOCKOUT_DURATION_MINUTES` – lockout duration in minutes (default 15)
- `FRONTEND_RESET_PASSWORD_URL` – base URL for the reset-password page (link sent in forgot-password; e.g. `http://localhost:3000/reset-password`)
- `PASSWORD_MIN_LENGTH`, `PASSWORD_MAX_LENGTH` – length bounds (defaults 8, 128)
- `PASSWORD_REQUIRE_UPPERCASE`, `PASSWORD_REQUIRE_LOWERCASE`, `PASSWORD_REQUIRE_DIGIT`, `PASSWORD_REQUIRE_SPECIAL` – set to `true`/`false` to enforce character classes
- `PASSWORD_HISTORY_COUNT` – number of previous password hashes to keep; user cannot reuse any of these (default 5; set 0 to disable)

### 4. Database migrations and Prisma (API)

From the project root:

```bash
cd api
npm run prisma:migrate
npm run prisma:generate
```

### 5. Run the API

Still in `api/`:

```bash
npm run start:dev
```

The API will be available at `http://localhost:9000` (or the port you set in `PORT`).

### 6. Run the frontend

In a new terminal, from the project root:

```bash
cd frontend
npm run dev
```

The frontend will be available at the URL shown in the terminal (typically `http://localhost:5173`).

---

## Frontend app – use cases

The frontend is a React (Vite) app with Material UI. It talks to the auth API and supports the following flows.

- **Sign in** (`/sign-in`) – Email + password login. On success, user is redirected to the home page. Invalid credentials show an error and a link to sign up. “Forgot password?” links to the forgot-password page.
- **Sign up** (`/sign-up`) – Same page as sign-in, with a tab to switch. Register with email and password (must meet policy, e.g. at least 8 characters). On success, redirect to home.
- **Forgot password** (`/forgot-password`) – User enters email; the app calls the API to send a reset link. A confirmation message is shown (whether or not the account exists, for privacy). Link back to sign in.
- **Reset password** (`/reset-password?token=...`) – User opens the link from the forgot-password email. They enter a new password; the app calls the API with the token and new password. Success message and link to sign in. If the link has no or invalid token, an “Invalid link” message is shown with a link to request a new reset.
- **Home** (`/`) – Protected page for signed-in users. Shows “Welcome, &lt;email&gt;”. The app bar shows the user’s email and a **Logout** button.
- **Sign out (logout)** – The app bar (on the home page and any authenticated layout) has a “Logout” button. Clicking it calls the API to invalidate the current token, clears local auth state, and redirects to `/sign-in`.

**Routing behavior**

- If the user is **not** signed in and visits `/`, they are redirected to `/sign-in`.
- If the user **is** signed in and visits `/sign-in`, `/sign-up`, `/forgot-password`, or `/reset-password`, they are redirected to `/`.
- The app stores the JWT (e.g. in memory/localStorage, depending on your auth provider) and sends it as `Authorization: Bearer <token>` for `GET /auth/me` and other protected calls.

---

## Endpoints

- `POST /auth/register` – body: `{ "email", "password" }` → 201 + user (no password). Password must meet policy (length, upper/lower/digit/special).
- `POST /auth/login` – body: `{ "email", "password" }` → 200 + `{ "accessToken" }`. After too many failures returns 403 (account locked) with `lockedUntil`.
- `POST /auth/forgot-password` – body: `{ "email" }` → 204. If the account exists, a reset link is sent (via configured mailer; dev: console.log).
- `POST /auth/reset-password` – body: `{ "token", "newPassword" }` → 204. Token from the forgot-password link query param; new password must meet policy and cannot match any of the user's last N passwords (see `PASSWORD_HISTORY_COUNT`).
- `GET /auth/me` – header: `Authorization: Bearer <accessToken>` → current user (protected)
- `POST /auth/logout` – header: `Authorization: Bearer <accessToken>` → 204. Invalidates the current token (e.g. blacklists by JTI). Protected.
