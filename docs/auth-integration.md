# Frontend authentication boundary

`src/utils/auth.ts` is the only account API adapter. No credentials or account records are persisted by the frontend. The old browser account/OTP-as-login flow has been removed; OTP verification alone is not an account session. Existing legacy browser keys are ignored.

Configure `VITE_AUTH_API_BASE=/api/auth` and the server-only `TEXTBEE_API_KEY` for OTP authentication. `TEXTBEE_BASE_URL` defaults to `https://api.textbee.dev/api/v1`.

- `POST /otp/request`: `{ phone }`; sends a 6-digit SMS through TextBee.
- `POST /otp/verify`: `{ phone, code, mode, name?, role? }`; verifies the code and establishes a secure HttpOnly cookie session.
- `GET /session`: `{ user: { id, role } }`; return 401 for guests. The frontend verifies this after login/registration and before bypassing the guest allowance. Browser flags are never authentication.

The current API keeps account and session records in process memory; they are lost on restart and are not shared across replicas. Configure persistent account/session storage before using this as a production identity service.

Use server-side authorization, credential validation, CSRF protection, rate limiting, session expiry, and guest quota enforcement. Frontend role selection only personalizes the UI. API failures must use appropriate non-2xx status codes. Configure a request size limit and never log passwords.

Without configuration, production hides credential and recovery forms. Development renders validation UI but cannot log in or create accounts. Requests time out after 20 seconds. Passwords only exist in form/request memory and are never written to browser storage.

## Routes

- `/welcome`: optional role selection; passes role through registration URL and Sign In links.
- `/register`: direct registration defaults to `general`; `/login`: existing users.
- `/demo?role=freelancer` (also client, developer, general): choose a public sample workspace. Open Demo enters `/workspace` using isolated providers. Reset Demo discards only sample edits; Exit Demo restores real providers. Refresh seeds fresh sample data and retains the selected entry role for the tab.
- `/preview?role=developer` (same role options): development-only workspace preview. Route, link and persisted preview mode are all guarded with `import.meta.env.DEV`. Never grants authentication or changes guest quota.

Homepage drafts remain in their separate sessionStorage key through account navigation. The guest allowance remains a metadata-only localStorage flag until server enforcement exists. Report access and copying do not require authentication. Demo/preview analysis uses existing samples and never calls the analysis API.
