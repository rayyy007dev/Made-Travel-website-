# Hyderabad Made — Travel Website

React + Vite frontend for the Hyderabad Made travel website. It connects to the PHP and PostgreSQL API in `../Made-Travel-Website-Backend`.

## Run on Windows

Open a terminal in this folder and run:

```powershell
Copy-Item .env.example .env.local
npm.cmd install
npm.cmd run dev
```

Start the PHP API in a second terminal (see `../Made-Travel-Website-Backend/README.md`), then open the local URL printed by Vite (normally `http://localhost:5173`).

The API URL is configured by `VITE_API_BASE_URL` in `.env.local` (default: `http://localhost:8001/api`).

## Admin Dashboard

Open `http://localhost:5173/admin` (or click **Admin** in the website footer).

- Sign in with the admin password configured via `php scripts/set-admin-password.php` in the backend folder.
- Manage packages: add, edit title/destination/country/category/duration/pricing/description/image, publish or hide, and delete packages.
- Review booking enquiries and update their status (`pending`, `contacted`, `confirmed`, `cancelled`).
- Update the admin password from the **Security** tab.

When deploying the built `dist/` folder, configure your static host to serve `index.html` for `/admin` so direct visits and refreshes work cleanly.

## Validate the frontend

```powershell
npm.cmd run lint
npm.cmd run build
```
