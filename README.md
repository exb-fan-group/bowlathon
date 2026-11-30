# Bowlathon

Web app for our friend group to record bowling scores, run team nights, and keep each crew's history and leaderboard. Design: [docs/architecture.md](docs/architecture.md). Workflow: [CONTRIBUTING.md](CONTRIBUTING.md).

## Prerequisites

These steps are for Windows. Install:

- [Node.js 26.13.1 LTS](https://nodejs.org/en/download)
- [PostgreSQL 18](https://www.postgresql.org/download/), running locally. Keep the default port, 5432, and remember the `postgres` password you set while installing it.
- [Git](https://git-scm.com/downloads), any recent version
- A code editor of your choice

### VS Code extensions (optional)

Accept the recommended extensions VS Code offers when you open the project, or install them with:

```sh
code --install-extension dbaeumer.vscode-eslint
code --install-extension esbenp.prettier-vscode
code --install-extension prisma.prisma
code --install-extension bradlc.vscode-tailwindcss
```

With the Prettier and Prisma extensions installed, files format on save. In another editor, run `npm run format` before pushing.

## Setup

1. Clone and install:
   ```sh
   git clone https://github.com/exb-fan-group/bowlathon.git
   cd bowlathon
   npm install
   ```
2. Create the local database. Enter your `postgres` password when asked:
   ```sh
   psql -U postgres -c "CREATE DATABASE bowlathon;"
   ```
3. Create your `.env` file:
   ```sh
   copy backend\.env.example backend\.env
   ```
   In `backend/.env`, replace `YOUR_PASSWORD` in `DATABASE_URL` with your `postgres` password. If it has special characters, percent-encode it (the comment in the file shows how).
4. Create the tables and the Prisma client:
   ```sh
   cd backend
   npx prisma migrate dev
   npm run generate
   cd ..
   ```
   `migrate dev` applies the migrations to your database. `generate` builds the Prisma client the backend imports; Prisma 7 doesn't do this as part of `migrate dev`.

Prisma may show an "Update available" box for version 8. Ignore it, because the project stays on Prisma 7.

After pulling changes, run `npm install`, then repeat step 4 to pick up new packages and migrations.

## Running

Use two terminals, both in the `bowlathon` folder:

```sh
npm run dev:api   # API on http://localhost:4000
npm run dev:web   # app on http://localhost:5173
```

Then open http://localhost:5173.

## Troubleshooting

- **`psql` is not recognized:** add `C:\Program Files\PostgreSQL\18\bin` to your PATH, then open a new terminal (restart VS Code if you use its terminal).
- **`npm.ps1 cannot be loaded because running scripts is disabled`:** run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` in PowerShell, or use Command Prompt instead.
- **`database "bowlathon" already exists`:** continue with the next step.
- **`password authentication failed`:** check the password in `backend/.env`.

## Checks

Same as CI:

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
```
