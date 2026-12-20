# Hyderabad Made Backend

PHP API backed by PostgreSQL for the Hyderabad Made travel website.

## Requirements

- PHP 8.1 or newer
- PHP `PDO` and `pdo_pgsql` extensions
- PostgreSQL

## Setup on Windows

1. Create a PostgreSQL database named `made_travel` in pgAdmin.
2. Copy the example environment file and configure your database credentials:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Open `.env` and set `DB_PASSWORD` (and any other values that differ on your machine).
4. Run the migrations in order against `made_travel` (via pgAdmin Query Tool or `psql`):

   - `migrations/001_initial_schema.sql`
   - `migrations/002_admin_and_packages.sql`

5. Set the admin dashboard password:

   ```powershell
   php scripts/set-admin-password.php
   ```

6. Start the API server from this folder:

   ```powershell
   php -S localhost:8001
   ```

7. Visit `http://localhost:8001/` to confirm the backend is running.

The frontend connects to `http://localhost:8001/api` by default. Allowed local origins (`localhost` and `127.0.0.1` on ports `5173` and `4173`) are configured via `FRONTEND_URL` in `.env`.

## API Endpoints

### Public

- `GET /api/packages.php` — list active packages displayed on the website
- `GET /api/destinations.php` — list active destinations
- `POST /api/bookings.php` — submit a booking enquiry
- `POST /api/newsletter.php` — subscribe to the newsletter

### Admin (requires `Authorization: Bearer <token>`)

- `POST /api/admin/login.php` — sign in with the admin password and receive a session token
- `GET /api/admin/me.php` — verify the active admin session
- `POST /api/admin/logout.php` — sign out and revoke the session token
- `POST /api/admin/change-password.php` — change the admin password
- `GET /api/admin/packages.php` — list all packages (active and hidden)
- `POST /api/admin/packages.php` — create a new package
- `PUT /api/admin/packages.php` — update a package
- `PATCH /api/admin/packages.php` — toggle package visibility or update fields
- `DELETE /api/admin/packages.php?id=<id>` — delete a package
- `GET /api/admin/bookings.php` — list recent booking enquiries
- `PATCH /api/admin/bookings.php` — update an enquiry status (`pending`, `contacted`, `confirmed`, `cancelled`)
