# Book Explorer - Minimal Working Project

This project is a minimal, working implementation of the "Book Explorer" assignment you uploaded. It includes:

- `/scraper` – Node.js scraper that crawls https://books.toscrape.com and writes `books.json`.
- `/backend` – Express backend serving APIs and the frontend static files.
- `/frontend` – Single-file React-like frontend (uses browser only) that calls the backend.

Source assignment: the provided assignment PDF. Citation: fileciteturn1file0

## How to run locally (Linux / macOS / Windows with Node.js installed)

1. Clone / unzip project.
2. Install dependencies for scraper and backend:

```bash
cd scraper
npm install
cd ../backend
npm install
```

3. Run the scraper (this writes `backend/data/books.json`):

```bash
cd ../scraper
node scraper.js
```

4. Start backend:

```bash
cd ../backend
node index.js
```

5. Open browser at `http://localhost:3000/` to view the frontend.

## Notes

- This simplified project stores scraped data to `backend/data/books.json` instead of a full database for easier local testing.
- `/api/refresh` triggers the scraper (server runs `node ../scraper/scraper.js`) — ensure `node` is available and `scraper` deps installed.
- For a production-ready version, you can adapt the backend to use MongoDB or PostgreSQL and save records there (see TODO comments in code).
# assignment_project2
