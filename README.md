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

Static hosting only serves the files in `dist/`. For a live waitlist, provide an endpoint at `/api/waitlist` or set `VITE_WAITLIST_ENDPOINT` before building. The form sends JSON such as `{"email":"dev@example.com"}` and shows success when the server returns a 2xx response with `{"ok":true}`.

## Before publishing

- Set `VITE_CONTACT_EMAIL` to replace the default contact address, `hello@contexa.dev`.
- In `src/App.tsx`, update the Docs link when the documentation site is ready. It currently leads to the tool example.
- The interactive demo and [MCP tool call](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) use fictional project data. Edit the questions and source excerpts in `src/components/Comparison.tsx` and the JSON example in `src/components/ToolExample.tsx`. Replay runs locally in the browser.

The Contexa mark and isometric illustration are local SVGs. Third-party marks in `public/logos` come from [SVGL](https://svgl.app/) and [Devicon](https://github.com/devicons/devicon/tree/master/icons/jira) and belong to their respective owners. Geist and Geist Mono are served locally via Fontsource.
