# ScopeSeed
Clarity before creation.

ScopeSeed is an intelligent project brief workspace designed to transform unclear client requests into structured requirements, editable project briefs, actionable deliverables and prioritized clarification questions.

Developed by Team CodeEncoders for the Project Brief Review hackathon challenge.

> ScopeSeed, formerly BriefReady, is the same project developed by Team CodeEncoders. The product was renamed due to a naming conflict.

## Run locally

```sh
npm ci
```

Copy `.env.example` to `.env`, add a newly issued Google Gemini API key as
`GEMINI_API_KEY`, and start the app:

```sh
npm start
```

The local Node API and Vite frontend start together. Use the URL printed by
Vite. The API key stays in `.env` and is read only by the server; do not put it
in frontend code or commit it.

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
charges. The form does not include earlier chat history. Links are saved as
references and their contents are not fetched. The service worker does not
cache project requests or analysis responses. Appearance and preferences may
use sessionStorage; project drafts remain in React state.
