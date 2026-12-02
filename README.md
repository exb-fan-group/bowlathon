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

Then open http://localhost:5173 in your browser.

### Mobile view

In Firefox or a Chromium browser (such as Chrome or Edge), press `F12`, then `Ctrl+Shift+M`. Set one of these sizes:

| Size        | Stands for            |
| ----------- | --------------------- |
| 360 × 800   | Typical Android phone |
| 390 × 844   | iPhone 12 to 15       |
| 1920 × 1080 | Desktop at 100%       |

You can also pick one of the browser's device profiles. The list varies by browser:

![Device profile menu in the browser's mobile view](docs/images/device-profiles.png)

### On your phone

1. Connect your phone and computer to the same Wi-Fi.
2. Keep `npm run dev:api` running. In the other terminal, stop `npm run dev:web` with `Ctrl+C`, then run:
   ```sh
   npm run dev -w frontend -- --host
   ```
   Use this command because `npm run dev:web -- --host` doesn't pass `--host` to Vite.
3. Vite prints something like `Network: http://192.168.x.x:5173`. Open that URL in Chrome or Firefox on your phone.

If the page doesn't load, check that Windows Firewall allows Node.js on your private network. Use `--host` only on a network you trust, because other devices on it can open the app too.

### With an AI tool

If you use an AI coding tool, install [Playwright MCP](https://playwright.dev/docs/getting-started-mcp). It lets the tool open the app in a browser, resize it to the sizes in [Mobile view](#mobile-view) and use the keyboard, so it can check its own UI changes. The link has the setup for each tool. For Claude Code:

```sh
claude mcp add -s user playwright npx @playwright/mcp@latest
```

Use `-s user`. Without it, Claude Code saves it for the exact folder path, and on Windows it can treat `E:\Projects\bowlathon` and `e:\Projects\bowlathon` as different folders. Restart Claude Code afterwards, because it only loads MCP servers when a conversation starts.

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

`npm test` needs PostgreSQL running and `DATABASE_URL` set in `backend/.env`. The backend tests use a separate `bowlathon_test` database on the same server. It's deleted and recreated every run, so don't keep anything in it. Your `bowlathon` database isn't changed.
