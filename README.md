# Contexa homepage

This standalone React and TypeScript app uses Vite, Tailwind CSS, Framer Motion and Lucide. It runs independently of the Contexa MCP server.

## Run locally

Use Node 22.12 or newer with npm. From this directory, run

```sh
npm install
npm run dev
```

Use `npm run build` to type-check the project and generate `dist/`. Use `npm run preview` to serve the built site locally.

## Early access

The Vite dev and preview servers provide `POST /api/waitlist`. They save one JSON file per unique email under `~/.contexa-web/waitlist/`. To change the storage directory, set `CONTEXA_WAITLIST_DIR` in the shell before starting the server. Keep it outside the served project. No invitations are sent automatically.

On Vercel, `vercel.json` forwards `/api/waitlist` to the Contexa Worker, which saves emails in the `waitlist` table of its D1 database (migration `0006_waitlist.sql`). To use another service, set `VITE_WAITLIST_ENDPOINT` before building. The form sends JSON such as `{"email":"dev@example.com"}` and shows success when the server returns a 2xx response with `{"ok":true}`.

## GitHub sign-in

The header's **Sign in** button starts GitHub OAuth through the Contexa Worker. The browser keeps an HTTP-only session cookie. The page reads the signed-in user from `GET /auth/session` and signs out with `POST /auth/logout`.

After sign-in the Worker sends the user to `/dashboard`. It lists repositories and connected AI apps from `GET /api/dashboard`, shows the selected repository (`/dashboard?repo=owner/name`) from `GET /api/repository`, looks up any change in it through `GET /api/context`, and searches it and Jira through `GET /api/search/github` and `GET /api/search/jira`.

On Vercel, `vercel.json` forwards `/auth/*`, `/api/context`, `/api/dashboard`, `/api/repository` and `/api/search/*` to the deployed Worker. The Vite dev and preview servers forward the same routes to a local Worker at `http://localhost:8787`. To use another address, set `CONTEXA_WORKER_URL` in the shell before starting Vite. Start the Worker from the Contexa repo with `npm run dev -- --local`; its README covers the GitHub OAuth settings. After you approve on GitHub, the local Worker returns you to `http://localhost:5173/dashboard`.

## Before publishing

- Set `VITE_CONTACT_EMAIL` to show a contact address on `/support` and `/privacy`. Without it, both pages point to GitHub issues.
- The interactive demo and [MCP tool call](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) use fictional project data. Edit the demo questions, answers and sources in `src/home/demoData.ts` and the setup snippets in `src/home/Sections.tsx`. Replay runs locally in the browser.

The Contexa mark is `public/contexa.svg`. PNG exports (mark, app icon, and lockups for dark and light backgrounds) are in `public/brand/`. Third-party marks in `public/logos` come from [SVGL](https://svgl.app/) and [Devicon](https://github.com/devicons/devicon/tree/master/icons/jira) and belong to their respective owners. Geist and Geist Mono are served locally via Fontsource.
