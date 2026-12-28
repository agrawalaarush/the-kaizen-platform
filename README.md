# Kaizen Platform

A place for employees to submit improvement ideas, get them reviewed, and follow them until they're done. I built it during my software engineering internship (June to July 2026).

**[Try the live demo](https://the-kaizen-platform.vercel.app)**: pick a role on the login page, no sign-up needed.

![Employee dashboard](docs/screenshots/employee-dashboard.png)

## What it does

| Role | Can do |
|---|---|
| Employee | Submit ideas, comment, volunteer for approved ideas, see their own statistics |
| Reviewer | Everything an employee can, plus approve or reject ideas with a required comment, and move approved ideas to In Progress and Implemented |
| Admin | Review and progress ideas, manage users, categories and departments, see analytics for the whole platform |

| Reviewer dashboard | Admin dashboard |
|---|---|
| ![Reviewer dashboard](docs/screenshots/reviewer-dashboard.png) | ![Admin dashboard](docs/screenshots/admin-dashboard.png) |

## Tech stack

- **Frontend:** React 19, Vite, Tailwind CSS 4, React Router 7, Recharts
- **Backend:** Node.js, Express 5, Mongoose
- **Database:** MongoDB
- **Auth:** JWT and bcrypt, with role checks on the server
- **Hosting:** Vercel serves the frontend and runs the API as a serverless function

## How it works

```mermaid
flowchart LR
  UI[React app] -->|/api with JWT| MW[Auth and role checks]
  MW --> C[Controllers]
  C --> S[Services]
  S --> DB[(MongoDB)]
```

Some decisions worth knowing about:

- **One decision per idea.** An approval only applies if the idea is still pending, so two reviewers can't both decide it.
- **A separate demo.** Demo visitors only see demo records, can't delete or manage anything, and the sample data is reset at most once an hour.
- **Anonymous demo counts.** `GET /api/auth/demo/stats` returns roughly how many people have tried the demo. It stores a keyed hash of IP and browser, never the address itself.
- **Rate limits in MongoDB.** Serverless instances don't share memory, so login attempts are counted in the database.
- **Same-origin API.** The frontend and API share a domain, so no cross-origin access is allowed.

## Run it locally

You need Node.js 20.19 or later and a MongoDB database.

```bash
# API on http://localhost:5000
cd server
npm install
cp .envtemplate .env   # then set MONGODB_URI and JWT_SECRET
npm run dev

# Frontend on http://localhost:5173, in a second terminal
cd client
npm install
npm run dev
```

New accounts start as employees. To create the first real admin, change that user's `role` to `Admin` in the database.

Run the API tests against a throwaway database. The tests wipe it, and its name must contain `test`:

```bash
cd server
TEST_MONGODB_URI=mongodb://127.0.0.1:27017/kaizen_test npm test
```

## Deploy to Vercel

1. Import the repository and leave **Root Directory** as the repository root.
2. Set `MONGODB_URI` and `JWT_SECRET` in the project's environment variables.
3. Allow connections from Vercel in your MongoDB network settings.

## Documentation

The [docs](docs) folder has the requirements document, architecture notes, API contracts, ER diagram, user flow and sprint plans. They were written during planning, so some details differ from the final code.
