# ScopeSeed

A multi-page public website built with React, TypeScript, Vite, React Router DOM, Lucide React and custom CSS. Public demonstrations use predefined sample data. The prompt report uses a local Node API to send submitted prompt text to Anthropic Claude for analysis; authentication and a project editor are not implemented.

## Run locally

```sh
npm ci
```

Create a local `.env` file from the safe template and add a newly issued Anthropic API key:

```powershell
Copy-Item .env.example .env
```

Edit `.env` and set `ANTHROPIC_API_KEY`. Never put the key in frontend code or commit `.env`. Then start both the Vite app and its local API:

```sh
npm run dev
```

The `npm start` script also opens the development site. Use the local URL Vite prints. Direct public URLs work through Vite's single-page application fallback. The API listens only on `127.0.0.1`; production API hosting is not configured.

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

Production files are generated in `dist/`. A production host must serve `index.html` for unmatched public routes so refreshing `/examples` or `/help` works with BrowserRouter. Do not treat the development server as production hosting.

## Public routes

| URL | Purpose |
| --- | --- |
| `/` | Original homepage and lightweight demonstrations |
| `/how-it-works` | Connected workflow, classification and evidence inspection, output previews |
| `/examples` | Four project categories, filters, source evidence, output tabs and sample copying |
| `/download` | Device previews, browser guidance and honest installation status |
| `/help` | Local FAQ search, topic filtering, expandable answers and privacy information |
| `/help#privacy` | Direct access to the privacy explanation |
| `/help#workspace-status` | Current Get Started destination; explains what is still planned |

Unknown paths show a useful recovery page with links to Home and Help. `/welcome` and `/workspace` are reserved in the route configuration as planned destinations; they are not implemented pages. Replace the Get Started fallback only when the real workspace entry is available. There is no authentication flow.

## Source organization

- `src/main.tsx` mounts the existing single ThemeProvider and BrowserRouter.
- `src/App.tsx` declares public routes under one PublicLayout.
- `src/components/PublicLayout.tsx` shares the header, main landmark and footer and manages titles, scroll position and route focus.
- `src/components/PublicHeader.tsx` uses NavLink for active destinations and provides mobile navigation and appearance selection.
- `src/components/PublicFooter.tsx` shares product and support links across pages.
- `src/components/shared.tsx` contains the brand, actions, headings, status labels and keyboard-accessible tabs.
- `src/components/HomeDemos.tsx` retains the homepage demonstrations; its device preview can also accept selection from the Download page.
- `src/components/ExampleExplorer.tsx` contains the reusable source highlighting, output preview and example explorer.
- `src/pages/` contains Home, HowItWorks, Examples, Download, Help and NotFound.
- `src/data/projectExamples.ts` is the predefined example source, separate from any future analysis engine. Homepage classification lists reuse its website findings.
- `src/data/helpContent.ts` contains FAQ articles, topics and the local search function.
- `src/config/routes.ts` centralizes current and planned destinations.
- `src/styles/tokens.css` and `homepage.css` retain the existing identity. `public-pages.css` shares public-page styles; `how-it-works.css`, `examples.css`, `download.css` and `help.css` style individual pages.

## State and privacy

Appearance is stored in sessionStorage for the browser tab's session. One provider stays mounted during route navigation. Page-specific selections and FAQ search use React state; appearance changes preserve them. Leaving or reloading a page resets its local state.

Prompt text submitted for a report, including extracted PDF/DOCX text, is sent to Anthropic's Claude API through the local Node server; API usage may incur charges. The API key is read only by the server process. This single-prompt form does not provide earlier chat history to Claude. Links are stored as references and are not fetched. FAQ queries are filtered locally. Copy Sample Request writes only the selected predefined request to the clipboard when requested. If clipboard access fails, selectable text is provided for manual copying.

There is no PWA manifest, service worker, installation prompt, offline implementation or cross-device synchronization. Browser and operating-system guidance does not promise a native application.

## Verification

`npm test` uses the existing Node test runner. It checks both themes' text/status contrast, exact evidence quotes for all four examples, absent evidence for missing decisions, the blog exclusion and FAQ search behavior.

Browser checks use the already available tools under ignored `tmp/qa/`; no testing dependencies were added to the project. The Step 2 harness is `tmp/step2-qa.mjs`. It checks direct routes, in-app navigation, history, focus, copy success/fallback, filters, evidence, output/device tabs, FAQ search/expansion, themes, menu dismissal, reduced motion, console errors and responsive layouts. Temporary screenshots and reports are not part of the production bundle.

Automated accessibility scans supplement keyboard and visual checks; they do not certify full WCAG compliance. Physical-device, Safari, Firefox and manual screen-reader testing remain separate validation work.

## Scope boundaries

The original homepage design is preserved. The Claude analysis API is a local development service; production deployment, authentication, and project persistence remain future work.
