# Architecture

Web app for our friend group to record bowling scores, run team nights like 2v2v2, and keep each crew's history and leaderboard.

## Stack

| Part            | Choice                                                           |
| --------------- | ---------------------------------------------------------------- |
| Frontend        | React 19, Vite 8, Tailwind CSS 4, React Router 8, TanStack Query |
| Backend         | Express 5, Prisma ORM 7, zod                                     |
| Database        | PostgreSQL 18                                                    |
| Runtime         | Node 26 LTS                                                      |
| Tests           | Vitest, supertest                                                |
| Lint and format | ESLint, Prettier                                                 |
| Hosting         | Docker Compose on Krepre's homelab                               |
| Design          | Figma                                                            |

- `package-lock.json` holds the exact versions.
- Prisma stays on 7.x (`npm install prisma@~7.10.1`): npm's `latest` tag points at the 8.0 release candidate, and 8 replaces the migration system. Moving to 8 is its own planned PR.
- TypeScript stays on 6.0: typescript-eslint doesn't support 7 yet.

## Scope

**v1:** tracked as issues in the [v1 milestone](https://github.com/exb-fan-group/bowlathon/milestone/1).

**v1.1:** live updates (SSE), claiming guest history, an edit history view, automatic deploys.

**Later:** stats page (strike rate, spare conversion, trends, summary), head-to-head, handicap, pin-deck entry and split tags, pace projection, picking a team for each game separately, sign-in with Google or GitHub.

**Out of scope:** ball tracking, lanes, ball speed, oil and pin patterns, leagues.

## Data model

The schema lives in [`backend/prisma/schema.prisma`](../backend/prisma/schema.prisma). Table names are plural because `user` and `group` are reserved words in Postgres. Login records are `auth_tokens`, so "session" always means a bowling session.

### Concepts

The model in plain words. A **crew** is a lasting friend group. A **session** is one bowling night, and each player in it has a **seat**. Each seat bowls **games**, and each game can count for a **team**. An **account** is someone who can log in, and a **player** is anyone on a scoresheet, with or without an account.

**Example:** Ana has no account, so they're a guest player. The host adds Ana to Friday's session, which gives them a seat. Ana joins on their phone and gets a seat token. Their games belong to the seat, so they stay if the token is deleted.

```mermaid
erDiagram
    ACCOUNT |o--|| PLAYER : "plays as"
    ACCOUNT ||--o{ CREW : owns
    CREW }o--o{ PLAYER : roster
    CREW |o--o{ SESSION : "nights of"
    ACCOUNT ||--o{ SESSION : hosts
    SESSION ||--o{ TEAM : has
    SESSION ||--o{ SEAT : seats
    PLAYER ||--o{ SEAT : "seated in"
    TEAM |o--o{ SEAT : groups
    SEAT ||--o{ GAME : bowls
    TEAM |o--o{ GAME : totals
    GAME ||--o{ GAME_EDIT : history
    ACCOUNT ||--o{ LOGIN : "logs in with"
    SEAT ||--o{ SEAT_TOKEN : "guest access"
```

| Concept    | Is                                                                 | Table                                               |
| ---------- | ------------------------------------------------------------------ | --------------------------------------------------- |
| Account    | Someone who can log in                                             | `users`                                             |
| Player     | Anyone on a scoresheet, with or without an account (a guest)       | `players`                                           |
| Crew       | A lasting friend group, with a roster of players                   | `crews`, `crew_members`                             |
| Session    | One bowling night                                                  | `sessions`                                          |
| Team       | A side for one session                                             | `teams`                                             |
| Seat       | One player in one session, and their current team (if any)         | `session_players`                                   |
| Game       | One game bowled from one seat, and the team it counts for (if any) | `games`                                             |
| Game edit  | One saved version of a game                                        | `game_edits`                                        |
| Login      | A logged-in device                                                 | `auth_tokens` with `user_id` set                    |
| Seat token | A guest's way into one session                                     | `auth_tokens` with `session_id` and `player_id` set |

### Tables

```mermaid
erDiagram
    users |o--|| players : "plays as"
    users ||--o{ crews : owns
    crews ||--o{ crew_members : roster
    players ||--o{ crew_members : "member of"
    crews |o--o{ sessions : "nights of"
    users ||--o{ sessions : hosts
    sessions ||--o{ teams : has
    sessions ||--o{ session_players : seats
    players ||--o{ session_players : "seated in"
    teams |o--o{ session_players : groups
    session_players ||--o{ games : bowls
    teams |o--o{ games : totals
    games ||--o{ game_edits : history
    users |o--o{ auth_tokens : logins
    sessions |o--o{ auth_tokens : "seat tokens"
```

| Table             | Main columns                                                                                                         | Notes                                                                                   |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `users`           | username, password_hash, role (`admin`/`member`)                                                                     | Username stored lowercase and unique. No email                                          |
| `players`         | name, user_id (nullable, unique)                                                                                     | Anyone on a scoresheet. A guest has no user_id. Each account gets its player at sign-up |
| `crews`           | name, owner_user_id                                                                                                  | A lasting friend group                                                                  |
| `crew_members`    | crew_id, player_id                                                                                                   | The roster, guests included. The owner manages it                                       |
| `sessions`        | crew_id (nullable), host_user_id, join_code, status, anyone_can_edit, started_at, ended_at, last_activity_at         | One bowling night. No crew means a one-off night                                        |
| `teams`           | session_id, name, sort_order                                                                                         | Per session, so pairings can change each night                                          |
| `session_players` | session_id, player_id, team_id (nullable), bowl_order                                                                | `team_id` is the player's current team                                                  |
| `games`           | session_id, player_id, team_id (nullable), game_no, mode (`frames`/`total`), rolls `int[]`, score, complete, version | Unique on (session_id, player_id, game_no). `team_id` is the team it counts for         |
| `game_edits`      | game_id, version, rolls, score, edited_by (player), edited_at                                                        | One row per successful save                                                             |
| `auth_tokens`     | token_hash, user_id or session_id + player_id, expires_at                                                            | Logins and seat tokens                                                                  |

- **Rolls are the source of truth.** In `frames` mode the server computes `score` and `complete` with the shared scorer and ignores any score the client sends. In `total` mode the typed score is stored as is, the game is marked `complete`, and the UI labels it "score only".
- **Stored vs computed:** `games.score` is stored so SQL can average it. Team totals, series, averages and leaderboards are queries.
- **Stats** use complete games from ended sessions. Average, high game and series include both modes. Strike and spare stats use `frames` games only. A crew's leaderboard only includes people on its roster, but past sessions show everyone who played.
- **Rolls stay an array per game** because a game is saved and versioned as a whole and the bonus math lives in the scorer. Per-roll details (pin-deck entry, split tags) are the point to move to a roll table.
- **Claiming guest history:** one transaction moves the guest player's games, roster and session rows to the user's player, then deletes the guest.
- **Deleting an account** clears `players.user_id`. The player stays as a guest, so crew history keeps its games.

## Scoring

[`shared/src/scoring.ts`](../shared/src/scoring.ts), used by the frontend (live display, keypad) and the backend (validation, stored score):

| Function               | Does                                                                                                     |
| ---------------------- | -------------------------------------------------------------------------------------------------------- |
| `validateRolls(rolls)` | Rejects pins outside 0 to 10, frames over 10, a wrong 10th frame, more than 21 rolls. Partial games pass |
| `scoreGame(rolls)`     | Per-frame marks and running totals (null while a bonus is pending), total, complete                      |
| `pinsStanding(rolls)`  | Pins left for the next roll. The keypad disables higher numbers                                          |

## Sessions and permissions

**Joining**

Any logged-in user can host. For a crew session the host must be in the crew. The host gets a join code and can add players (from the roster or new guests), teams and a bowling order, or leave those empty and let people add themselves.

Others enter the code:

| Who                                      | How they join                                                                                                                                                     |
| ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Logged in                                | As their own player, even if they're not on the player list yet                                                                                                   |
| Guest on the player list                 | Tap their name                                                                                                                                                    |
| Guest on the crew roster (crew sessions) | Pick their name. This adds the same player, so their history stays together. While the session is unlocked, anyone with the code can see the roster's guest names |
| New guest                                | Type their name. This adds a new player                                                                                                                           |

- Logged-in users on the player list get their seat automatically.
- A guest gets a seat token tied to that session and player. A seat can have several tokens, so a guest can use more than one device.
- A player with an account can only be used by logging in. If they can't log in, the host can enter their scores.
- A new guest's name is compared with the player list and the crew roster (accounts included), ignoring case and extra spaces. If it matches, the app asks "Is this you?" They can use that player (by logging in if it has an account) or a different name. When the host adds the guest, it asks "Is this the same person?" and the host can add that player without logging in as them.
- New players go last in the bowling order and have no team unless the host picks one.
- Guest names can have up to 30 characters, and a session can have up to 30 players.
- Joining a crew session doesn't add anyone to the crew. The owner can add the same player from the crew page.

Guest names aren't verified, which is fine among friends. If someone picks the wrong guest, the host:

1. Gets a new join code. The old one stops working, but devices already in the session stay in. Without this step, the old code would let them back in.
2. Revokes guest access for that seat. This deletes all its seat tokens but keeps the seat and its games.
3. Gives the new code to the right guest, who joins again.

| Action                                                                                                                   | Host | Account in the session       | Guest                        |
| ------------------------------------------------------------------------------------------------------------------------ | ---- | ---------------------------- | ---------------------------- |
| Edit own games                                                                                                           | yes  | yes                          | yes                          |
| Edit other players' games                                                                                                | yes  | when `anyone_can_edit` is on | when `anyone_can_edit` is on |
| Add or take out other players, change teams, order and stage, edit toggle, end, revoke guest access, get a new join code | yes  | no                           | no                           |

`anyone_can_edit` starts on. One phone scoring for everyone needs nothing extra, since the host can edit every game.

**Stages** (`sessions.status`)

|                                                                 | `open` (Unlocked) | `locked` (Players locked) | `lineup_locked` (Lineup locked) | `ended` |
| --------------------------------------------------------------- | ----------------- | ------------------------- | ------------------------------- | ------- |
| Join or rejoin as someone on the player list                    | yes               | yes                       | yes                             | no      |
| Add yourself, or be added by the host                           | yes               | no                        | no                              | no      |
| Host changes teams and order, or takes out a player             | yes               | yes                       | no                              | no      |
| Scoring, edit toggle, revoking guest access, getting a new code | yes               | yes                       | yes                             | no      |

- The host can switch between the first three in any order. An ended session can't be reopened.
- Ending a session makes its scores final, clears the code, deletes its seat tokens and counts its games in stats.
- A session ends by itself after 6 hours without a save, checked on each request (no cron job), so a host's dead phone doesn't keep the code alive. The check runs in its own transaction before the rest of the request. If they share one, returning `SESSION_ENDED` rolls back the end too.

**Teams and games**

- A seat has the player's current team, and each game has the team it counts for. A new game starts with the player's current team. Team totals always use the game's team.
- When the host changes a player's team, they choose which game it starts from. That game and later ones count for the new team, and earlier ones don't change. The default is the next game the player hasn't started, or game 1 if they had no team. The host can also change the starting game later without changing the team.
- The request sends the starting game's number, so it means the same game even if someone adds one at the same time. Changing a game's team doesn't change its `version`, so it can't conflict with an unsaved score.
- A team can't be deleted while a game with saved scores counts for it. The API has to check this, because `games.team_id` uses `ON DELETE SET NULL`. `RESTRICT` and `NO ACTION` would also block deleting a session.
- Adding a game for everyone uses the next game number. Adding one for a single player uses the session's latest game if they don't have it yet, so late players start on the same game as everyone else. Missed games stay blank and don't count as 0.
- The request to add a game includes its number, so a double tap or a retry doesn't add two.

**Taking out a player** deletes their seat, games and seat tokens, so it's only allowed if none of their games have saved scores. A game has saved scores if it has any rolls (even all 0s) or is `complete`. If someone with saved scores leaves early, they stay in the session.

**Changes at the same time**

- Every transaction that changes a session's players, teams, games, seat tokens, join code or stage locks its `sessions` row first (`SELECT ... FOR UPDATE`), then checks the stage. This includes saving scores. Changes to the same session then happen one at a time, so they can't deadlock or use old data.
- Joining finds the session by its code and locks it in the same query, so an old code can't work after it's been replaced.

**Join codes:** 6 characters without look-alikes (0/O, 1/I/L), unique among sessions that haven't ended. Only wrong codes count toward the rate limit, because everyone at the lane may share one IP address.

## Accounts and auth

- Public sign-up with username and password, which also logs them in. The player's name is the username as typed. Sign-up and login are rate-limited (limits are in [api.md](api.md#endpoints)).
- Usernames are 3 to 20 letters, numbers or underscores. Passwords need at least 8 characters.
- First admin: sign up as `Krepre`, then on the server run `UPDATE users SET role = 'admin' WHERE username = 'krepre';`.
- Password reset: the admin sets a temporary password, which also deletes that user's login tokens.
- Passwords are hashed with bcryptjs (12 rounds). It ignores everything after 72 bytes, so sign-up rejects longer passwords.
- Logins and guest access use a random token in an httpOnly, Secure, SameSite=Lax cookie, stored hashed in `auth_tokens`. The token and cookie both last 30 days, so closing the browser doesn't log anyone out. Deleting the row revokes it (logout, password reset, revoked guest access, ended session), which a JWT can't do.
- In production the cookie is named `__Host-bowlathon`, so other `krepre.com` apps can't overwrite it. That name and `Secure` only work over HTTPS, so they're only used when `NODE_ENV=production`. The API container has to set it.
- CSRF: SameSite=Lax, and every request except `GET` has to be sent as JSON. SameSite doesn't block other `krepre.com` apps, because browsers count them as the same site.

## Live updates and conflicts

**Updates.** Polling: until the session ends, TanStack Query refetches it every 3 seconds while the tab is visible, and again on reconnect. Live updates replace the timer with SSE: the server sends "game X changed, version N" and the client refetches through the same query. The SSE route needs `proxy_buffering off` in nginx and a heartbeat shorter than nginx's 60-second read timeout. Its in-memory notifier only works with one API container.

**Saving a game**

- Every save sends the whole game (all rolls) and `baseVersion`, the version the edit started from.
- The server locks the session first (see "Changes at the same time" in [Sessions and permissions](#sessions-and-permissions)). It updates with `WHERE id = ? AND version = ?` (Prisma `updateMany`, where a count of 0 means a conflict, or `404` if the game was deleted), and validates, saves and writes the `game_edits` row in one transaction.
- A save with the same rolls the server already has returns `200` whatever its version.
- A conflict returns `409 VERSION_CONFLICT` with the current game in the body.
- The client keeps one pending save per game in localStorage (the outbox). Editing while offline overwrites that game's rolls and keeps its `baseVersion`. TanStack Query's built-in offline mutations aren't used: they replay each queued edit, and edit 2 would conflict with edit 1.

```mermaid
flowchart TD
    A[Roll entered] --> B["Outbox: whole game + baseVersion"]
    B --> C{Online?}
    C -- No --> D["Keep bowling, overwrite outbox rolls"] --> E[Reconnect] --> F
    C -- Yes --> F["PUT /api/games/:id"]
    F --> G{Response}
    G -- 200 --> H["Clear outbox, keep new version"]
    G -- VERSION_CONFLICT --> I[Show both versions]
    I -- Keep theirs --> J[Clear outbox]
    I -- Use mine --> K["baseVersion = server version"] --> F
    G -- SESSION_ENDED --> L["Show 'session ended', clear outbox"]
    G -- 401 --> M["Log in or rejoin, outbox kept"]
```

## Hosting

- Its own LXC on Krepre's homelab, with a `*.krepre.com` hostname through the Caddy reverse proxy.
- Compose like [GearView3D's](https://github.com/Kreprep/GearView3D/blob/main/docker-compose.yml): `postgres` with a healthcheck; `backend` waits for it and runs `prisma migrate deploy` before starting; `web` (nginx) serves the frontend, proxies `/api`, and is the only published port. Start from GearView3D's [nginx.conf](https://github.com/Kreprep/GearView3D/blob/main/frontend/nginx.conf): SPA fallback, `=404` for missing static files, `no-cache` on `index.html`.
- PostgreSQL 18 keeps its data under `/var/lib/postgresql/18/docker`. Mount the volume at `/var/lib/postgresql`, not `/var/lib/postgresql/data`.
- Express `trust proxy` is 2 (Caddy, then nginx). Otherwise rate limits treat every visitor as one.
- A nightly `pg_dump` runs next to the container backup, to restore only the database or copy real data to a dev machine.

## Design

Visual reference: [Strikemaster](https://www.strikemaster.io/).

- **v1 screens:** keypad entry (X, /, digits, backspace, impossible keys disabled, physical keyboard on desktop), bowling order with "rotate by frame" (after a frame, jump to the next bowler), game tabs, team totals per game with "to beat", and a final-score list for the score-only fallback.
- Mobile first. On desktop (1920×1080 at 100%) the scoreboard and the keypad/team panel sit side by side. Test at 360×800, 390×844 and 1920×1080.
