# Mumbai Made — Travel Website

React + Vite frontend for the Mumbai Made travel website. It works with the PHP and PostgreSQL API in `../Made-Travel-Website-Backend`.

## Run on Windows

Open a terminal in this folder and run:

```powershell
Copy-Item .env.example .env.local
npm.cmd install
npm.cmd run dev
```

Start the PHP API in a second terminal using the backend instructions below, then open the local URL printed by Vite (normally `http://localhost:5173`). The API URL is configured by `VITE_API_BASE_URL` in `.env.local`; the default is `http://localhost:8001/api`.

## Validate the frontend

```powershell
npm.cmd run lint
npm.cmd run build
```

## How the site works

This is a single-page website. The navigation links scroll to page sections. Booking buttons across the hero, destinations, package cards and contact section open the same booking form. Package cards and the newsletter submit to the PHP API.

For the database and PHP setup, follow `../Made-Travel-Website-Backend/README.md`.
