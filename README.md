# ScopeSeed
Clarity before creation.

ScopeSeed is an intelligent project brief workspace designed to transform unclear client requests into structured requirements, editable project briefs, actionable deliverables and prioritized clarification questions.

Developed by Team CodeEncoders for the Project Brief Review hackathon challenge.

> ScopeSeed, formerly BriefReady, is the same project developed by Team CodeEncoders. The product was renamed due to a naming conflict.

## Run locally

```sh
npm ci
```

Set `GEMINI_API_KEY` in your Windows user environment variables, then open a
new terminal. A local `.env` file is optional if you prefer that for
development. For hosted deployments, set the key in the API service's
environment settings. Start the app:

```sh
npm start
```

The local Node API and Vite frontend start together. Use the URL printed by
Vite. The API key is read only by the server; do not put it in frontend code
or commit it.

## Run with Docker Compose

Install Docker Desktop and set `GEMINI_API_KEY` in your Windows user
environment variables, then open a new terminal. A local `.env` file is
optional. Nginx reads the container's DNS resolver at startup, so the API
service can resolve in Docker and hosted container environments. From the
repository root, start the complete app with:

```sh
docker compose up --build
```

Open `http://localhost:8080`. Compose builds the frontend and starts it with
the Gemini API; only the web service is published, while the API stays on the
internal Docker network. Stop the app with `Ctrl+C` or run `docker compose
down`.

For a public deployment, set `APP_ORIGIN` in `.env` to the exact public origin,
such as `https://your-domain.example`. Set `APP_PORT` to the host port used by
your reverse proxy if it is not `8080`. Terminate HTTPS at your hosting
platform or reverse proxy. Set these values in your environment or optional
`.env` file. The key is passed to the API container at runtime and is not
included in the Docker image.

## Deploy on Render

The default Docker image runs the frontend and analysis API together in one
Node service. Deploy the root `Dockerfile` with Docker Command left blank.
Set `GEMINI_API_KEY` in the Render service's environment and use `/health` as
the health check path. The server listens on Render's `PORT` on `0.0.0.0`.
The allowed origin defaults to `RENDER_EXTERNAL_URL`; for a custom domain,
set `ALLOWED_ORIGIN` to its exact HTTPS origin (without a trailing slash).

The `web` and `api` Docker build targets remain available for Docker Compose.
The `web` target alone requires a separate API reachable at `api:3001`.

## Available checks

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

## Architecture

- React, TypeScript and Vite for the frontend.
- React Router DOM for public and workspace routes.
- Existing project, preference and appearance contexts for session-only state.
- Predefined example data for frontend demonstrations.
- A local Node API that sends prompt analysis requests to Gemini 4 Hydrogen.
- Native PWA manifest, icons and a lightweight service worker.

Backend persistence and cross-device synchronization are not implemented.
Project requests and edited documents remain in active browser session memory.

## Privacy

Submitting a prompt sends its text, including text extracted from PDF or DOCX
files, to Google's Gemini API through the local Node server; API use may incur
charges. If you submit answers to the report's suggested questions, the
original prompt, questions, and answers are sent for a second analysis. The
form does not include earlier chat history. Links are saved as references and
their contents are not fetched. The service worker does not cache project
requests or analysis responses. Appearance and preferences may use
sessionStorage; project drafts remain in React state.
