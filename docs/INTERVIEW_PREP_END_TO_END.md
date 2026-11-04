# Portfolio Application: End-to-End Engineering and Interview Guide

This guide explains how the portfolio works from browser to API, database, file storage, and deployment. It is based on the current repository and the deployment/debugging work done for the Vercel deployment. Use it as an interview-prep guide: describe what is implemented, distinguish it from technologies only described in project case studies, and be transparent about the current trade-offs.

## 1. Project in one minute

This is a decoupled monorepo with two deployable applications:

- **Frontend:** Next.js 14 App Router, React, TypeScript, and Tailwind CSS.
- **Backend:** FastAPI with asynchronous SQLAlchemy and Pydantic.
- **Database:** SQLite for local development or Docker; Neon PostgreSQL for the Vercel backend.
- **File storage:** Vercel Blob for uploads that must survive serverless deployments.
- **Hosting:** Separate Vercel projects for the frontend and backend, with separate production domains.

The browser renders the portfolio and calls the FastAPI REST API. FastAPI reads the profile and portfolio records from PostgreSQL, uses a checked-in JSON file as initial seed/chat knowledge, and writes uploaded files to Blob. The resulting public Blob URLs are saved in PostgreSQL so the frontend can render links to the documents.

```mermaid
flowchart LR
    Visitor[Browser] --> Next[Next.js frontend on Vercel]
    Next -->|HTTPS REST /api/*| FastAPI[FastAPI on Vercel]
    FastAPI -->|async SQLAlchemy| Neon[(Neon PostgreSQL)]
    FastAPI -->|PDFs and uploaded images| Blob[(Public Vercel Blob)]
    FastAPI -->|initial seed and chatbot knowledge| JSON[profile.json]
    FastAPI --> Gemini[Gemini API]
```

## 2. Repository map

| Location | Responsibility |
|---|---|
| `frontend/app/` | Next.js routes: home, admin, project detail, metadata routes |
| `frontend/components/` | UI sections, forms, chat modal, navigation, hero |
| `frontend/data/initialProfile.ts` | Typed local profile fallback used by the frontend |
| `frontend/lib/api.ts` | Browser/API client functions and upload helpers |
| `frontend/lib/types.ts` | TypeScript contracts shared by frontend components |
| `backend/api/index.py` | Vercel Python entrypoint; imports and exposes the FastAPI app |
| `backend/app/main.py` | FastAPI app, lifecycle, CORS, routers, local-only static assets |
| `backend/app/api/` | HTTP route handlers |
| `backend/app/core/` | Settings and async database setup |
| `backend/app/models/db_models.py` | SQLAlchemy persistence models |
| `backend/app/schemas/profile_schemas.py` | Pydantic request/response validation shapes |
| `backend/app/services/` | Profile, chatbot, contact, and storage business logic |
| `backend/app/knowledge_base/profile.json` | Initial profile content and static chatbot grounding source |
| `backend/tests/` | Pytest tests for API, admin, storage and database configuration |
| `docs/` | Architecture, setup, deployment, and this interview guide |
| `docker-compose.yml` | Local/self-hosted frontend + backend orchestration |

## 3. Frontend: rendering and asynchronous data

### Main portfolio page

The home route is `frontend/app/page.tsx`. It is a client component. It initializes its React profile state with `initialProfile`, renders the page, then calls `getProfile()` in `useEffect`.

The page passes profile properties to independent components such as `Hero`, `ExperienceTimeline`, `ProjectsSection`, `CertificationsSection`, `ContactSection`, and `Footer`. Components receive data through props rather than making their own profile requests.

The `getProfile()` implementation in `frontend/lib/api.ts` sends a `GET` request to:

```text
${NEXT_PUBLIC_API_URL}/api/profile
```

If that call fails or returns a non-success status, the client currently falls back to `initialProfile`. This helps the page render, but fallback URLs are not necessarily real deployed files.

### Why the document links were hidden until loaded

The initial profile contained placeholder paths `/resume.pdf` and `/cover-letter.pdf`. On the first render, the browser could therefore navigate to a placeholder before the asynchronous API response replaced it with the saved Blob URL.

The fix uses React state to represent readiness:

1. `profileLoaded` begins as `false`.
2. The page starts `getProfile()`.
3. When the Promise settles, the page updates the profile and sets `profileLoaded`.
4. The resume URL is passed to the Hero and Command Palette only after profile data is ready and the URL is not the placeholder.
5. Hero, Contact, Footer, and Command Palette render/use the download action only when a usable URL is supplied.
6. Footer and Contact also reject the placeholder URL, so they do not expose a broken link during initial render or when the API falls back.

This is **asynchronous state management plus conditional rendering**: do not expose an action until the data required by that action is loaded and usable. A React Promise state update causes a re-render, at which point the real link can appear.

The cover-letter link follows the same placeholder filtering. Uploading the cover letter is a separate admin operation; the public link appears only after that URL has been saved in the profile.

### Other frontend areas

- `frontend/app/projects/[slug]/page.tsx` renders project case studies and uses `generateStaticParams()` to pre-render known slugs. Project detail data includes problem statement, architecture, technologies, challenges, decisions, highlights, and optional external links.
- `frontend/app/admin/page.tsx` is a client-side management portal. It verifies the shared admin key, loads profile/message data, and exposes editing/upload controls.
- `frontend/components/chatbot/AskRushikeshModal.tsx` manages conversation state and calls `sendChatMessage()`.
- `frontend/components/contact/ContactSection.tsx` validates required browser inputs, posts contact data, and displays success/error state.
- `frontend/components/hero/SystemNetworkCanvas.tsx` and UI components provide visual interactions; they do not run the backend AI workflow.
- `frontend/app/layout.tsx` sets global metadata, fonts, and global visual components.
- `frontend/app/robots.ts` and `frontend/app/sitemap.ts` expose crawler metadata.

### Frontend API URL rules

Set `NEXT_PUBLIC_API_URL` in the **frontend Vercel project** to the backend's production base URL, with no `/api` suffix and no trailing slash:

```text
NEXT_PUBLIC_API_URL=https://<backend-production-domain>
```

The frontend appends `/api/...` itself. A wrong frontend URL caused requests to hit the frontend deployment instead of FastAPI. A trailing slash caused a request like `//api/chat`, which Vercel redirected; the redirect did not carry the expected CORS headers. Keep the environment value normalized and redeploy the frontend after changing it. `NEXT_PUBLIC_*` values are included in the frontend build.

Vercel deployment-specific URLs can change. Use the stable production domain assigned to the frontend/backend projects, not a Preview URL copied from a particular deployment.

## 4. Backend: app lifecycle, routers, and validation

### FastAPI startup

`backend/app/main.py` creates the FastAPI application and registers the health, profile, chat, contact, and admin routers. During lifespan startup it:

1. Opens an async SQLAlchemy engine transaction.
2. Creates missing tables from model metadata.
3. Checks for selected legacy columns and adds missing ones.
4. Seeds profile data if there is no profile row.
5. Starts serving requests.

The migration logic is a small idempotent schema compatibility routine, not a full migration framework such as Alembic. Errors from failed `ALTER TABLE` statements should be surfaced rather than silently swallowed.

On local/non-Vercel runs, the backend may mount existing frontend public asset directories. On Vercel, the function filesystem is treated as read-only and static frontend assets are served by the Next.js project.

### API surface

| Endpoint | Purpose |
|---|---|
| `GET /` | API identity/operational response |
| `GET /api/health` | Health and environment information |
| `GET /api/profile` | Full profile payload for frontend |
| `GET /api/projects` | Project list |
| `GET /api/projects/{slug}` | One project by slug or ID |
| `GET /api/experience`, `/api/skills`, `/api/certifications`, `/api/education` | Profile subsections |
| `GET /api/chat/suggested` | Suggested chatbot questions |
| `POST /api/chat` | Chat request and grounded response |
| `GET /api/chat/rag-status` | Static knowledge-base cache/status information |
| `POST /api/chat/reload-rag` | Reload static chatbot knowledge into process memory |
| `POST /api/contact` | Validate/persist a contact request and attempt notification |
| `POST /api/admin/verify` | Verify admin key |
| `/api/admin/projects`, `/skills`, `/experiences`, `/certifications` | Protected CRUD operations |
| `PUT /api/admin/profile` | Save profile fields, including document URLs |
| `POST /api/admin/upload-file` | Upload PDFs and general supported files |
| `POST /api/admin/.../upload-*` | Upload project images, experience logos, certification badges |
| `GET /api/admin/messages` | Protected contact inbox listing |

FastAPI automatically exposes OpenAPI docs at `/docs`.

### Pydantic request validation

`backend/app/schemas/profile_schemas.py` defines typed request models. For example, chat messages have length constraints, contact submissions validate email and bound field lengths, and admin update models make fields optional so callers can patch only selected profile properties. FastAPI parses JSON/multipart payloads and returns validation errors before handlers run when the request shape is invalid.

### CORS

The FastAPI application installs Starlette's `CORSMiddleware`. It accepts configured origins from `CORS_ORIGINS` and currently has a regex for HTTPS Vercel domains. This is what allows browser JavaScript served from the frontend Vercel origin to call the separate API origin. CORS is a browser policy; it is not admin authentication and does not stop non-browser clients from making requests.

For browser debugging, inspect the **actual frontend Origin**, preflight `OPTIONS` result, and response headers. A successful direct API call does not prove a frontend request is correct if its URL points to the wrong deployment or has a redirecting double slash.

## 5. Database and data ownership

### Engine selection

`backend/app/core/database.py` creates an async SQLAlchemy engine:

- Local default: `sqlite+aiosqlite:///./portfolio.db`.
- Hosted PostgreSQL: convert a standard `postgres://` or `postgresql://` URL to `postgresql+asyncpg://`.
- Vercel: reject SQLite because a serverless function's local filesystem is not a persistent database.
- Neon: enable SSL and remove connection parameters that asyncpg cannot accept directly, including `sslmode` and `channel_binding`.

`AsyncSessionLocal` creates async sessions. `get_db()` yields a session to route handlers and closes it in `finally`. SQLAlchemy ORM models map application entities to relational tables.

### Tables

The main models are:

- `ProfileModel`: identity, bio, contact details, resume/cover-letter URLs, profile links, achievements, beliefs, customization fields.
- `ProjectModel`: slug, descriptive content, technology lists, external URLs, image URL, ordering.
- `SkillModel`: category/name/order.
- `ExperienceModel`: role/company/time period, skills, contributions, spotlight project and logo.
- `CertificationModel`: issuer, status, verification URL, badge/image.
- `EducationModel`: institution, program, degree and details.
- `ContactMessageModel`: submitted contact form, read state, client IP and creation time.

JSON columns store structured lists/objects where a relational table per nested property would add unnecessary complexity.

### Seed and profile reads

`backend/app/knowledge_base/profile.json` provides initial content. `seed_database_if_empty()` inserts it into relational tables only when no profile exists. The API profile service starts with that JSON structure, then overlays saved database values. Database-backed collections replace their static counterparts when rows exist.

This creates two types of data:

- **Editable operational content:** database rows changed through admin APIs.
- **Initial/static content:** the checked-in JSON used for initial seeding and chatbot context.

The JSON is not a live synchronization mechanism for later database edits. The chatbot's cache is based on the static JSON file; do not assume every admin database edit automatically changes chatbot grounding unless the service is explicitly wired to reload/read those DB records.

### Time handling fix

SQLAlchemy `DateTime` columns are declared without timezone support. The UTC helper therefore returns a UTC clock value with timezone metadata removed to match these naive database columns. This avoided asyncpg rejecting aware datetime input for a timestamp-without-time-zone column. A more comprehensive design could use timezone-aware columns consistently, but changing existing production schema requires a proper migration plan.

## 6. Chat request flow and AI behavior

Typical request:

```text
Chat modal -> sendChatMessage()
           -> POST {backend}/api/chat
           -> Pydantic ChatRequest validation
           -> rate-limit check
           -> scope/guardrail check
           -> select relevant JSON profile sections
           -> Gemini 3.8 Flash generation using verified context
           -> explicit API error if Gemini is unavailable
           -> ChatResponse to browser
```

The service includes:

1. **In-memory per-process rate limiting.** Timestamps are tracked by client IP. This is simple but not globally coordinated across serverless instances and resets when a process is recycled.
2. **Scope guardrail.** Regex patterns block common off-topic or prompt-injection-style requests; keyword/reference checks allow portfolio-related questions.
3. **Context selection.** Query keywords select relevant experience, project, skill, education, certification, or link sections from `profile.json`. This is a lightweight keyword-based grounding/context selection, not a vector database or embedding similarity search in this repository.
4. **Gemini generation.** The backend requires `GEMINI_API_KEY` for in-scope questions and sends the selected profile context and system instructions to Gemini 3.8 Flash through HTTPX. The API key is sent in a request header, not in the URL.
5. **Visible failures.** A missing key returns HTTP 503; Gemini timeouts or upstream failures return explicit errors. Neither the backend nor frontend fabricates a successful fallback answer.

The browser receives `reply`, `provider`, and `sources`. Out-of-scope refusals and rate-limit replies remain deterministic guardrails and do not invoke Gemini.

## 7. Contact form flow

The browser sends a JSON body to `POST /api/contact`. Pydantic validates email and input lengths. The contact service:

1. Checks the honeypot field and silently discards likely bot submissions.
2. Saves a `ContactMessageModel` row in the database.
3. Attempts email notification in a worker thread with a timeout.
4. Returns success after message persistence.

SMTP is optional. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and optionally `NOTIFICATION_EMAIL` if email delivery is desired. Without SMTP credentials, the current implementation logs a notice rather than sending or queuing email. Database persistence and email delivery are separate outcomes.

## 8. Admin portal and upload lifecycle

### Admin authentication model

The admin portal prompts for `ADMIN_SECRET_KEY` and calls `/api/admin/verify`. Protected API calls send the same value in the `x-admin-key` header. The browser stores it in `sessionStorage` for the tab session. The backend checks it against its environment setting; when the secret is unset, admin endpoints are disabled.

This is a lightweight shared-secret admin model, not a multi-user identity system. Protect the secret, use HTTPS, and do not put it in `NEXT_PUBLIC_*` variables.

### Uploading and saving a resume or cover letter

Uploading and saving profile data are two separate operations:

1. Browser sends multipart form data with a `file` and `doc_type` (`resume` or `cover_letter`) to `POST /api/admin/upload-file`.
2. Backend validates file extension and enforces a 4 MiB maximum.
3. `upload_persistent_file()` reads `BLOB_READ_WRITE_TOKEN` and uploads the bytes to the Vercel Blob REST endpoint under `documents/`.
4. Blob returns a public HTTPS URL. The admin page updates its form state with that URL.
5. Clicking **Save All Profile Changes Live** sends that URL to `PUT /api/admin/profile`.
6. The backend writes the URL into `profiles.resume_url` or `profiles.cover_letter_url` in Neon.
7. `GET /api/profile` returns the saved URL, which public UI links open directly.

Therefore: Blob holds PDF bytes; Neon holds the URL. Neon does not contain the PDF. An upload success by itself does not update the database profile URL until the admin profile form is saved.

Other admin capabilities include profile text/link/achievement updates, project CRUD, skill CRUD, experience CRUD, certification CRUD, image/logo uploads, and reviewing contact messages. All protected calls should include the admin header.

### Vercel Blob versus Neon

These are separate services with different jobs:

- `DATABASE_URL` connects the backend to Neon PostgreSQL.
- `BLOB_READ_WRITE_TOKEN` lets the backend write uploaded files to Blob.
- Blob store ID and public access URL are not substitutes for the read-write token.
- The Blob store should be **Public** for the current direct-download URL design.
- The token belongs in the **backend Vercel project's** environment variables, enabled for the production environment. It is not a frontend setting and must never be exposed in browser code.

The upload path returns `503` if the backend process cannot read the token. This was the cause of the repeated `POST /api/admin/upload-file` 503 responses. After a successful upload, a Blob URL can preview the PDF even before the URL is saved in Neon.

## 9. Environment variables and where they belong

| Variable | Project/process | Purpose |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Frontend Vercel project | Backend origin, no trailing slash or `/api` |
| `DATABASE_URL` | Backend Vercel project | Neon PostgreSQL connection URL |
| `ADMIN_SECRET_KEY` | Backend Vercel project | Shared secret for admin verification/protected routes |
| `BLOB_READ_WRITE_TOKEN` | Backend Vercel project | Write access for PDF/image uploads to Blob |
| `CORS_ORIGINS` | Backend Vercel project | JSON array of allowed frontend origins (when explicitly configuring origins) |
| `ENVIRONMENT` | Backend | Environment label and production behavior |
| `GEMINI_API_KEY` | Backend only | Required for in-scope chatbot answers; never expose in frontend variables |
| `CHAT_RATE_LIMIT_PER_MINUTE` | Backend | Per-process chat request limit |
| `CONTACT_RATE_LIMIT_PER_MINUTE` | Backend | Declared setting; current contact route does not enforce it |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | Backend | Optional email notification delivery |
| `NOTIFICATION_EMAIL` | Backend | Contact notification destination |

The frontend's `NEXT_PUBLIC_*` values are public by design. Never place database credentials, admin secrets, provider API keys, or Blob write tokens in frontend variables.

## 10. Hosting/deployment architecture

### Current Vercel + Neon + Blob shape

1. **Frontend Vercel project:** repository root directory `frontend`, Next.js framework, `NEXT_PUBLIC_API_URL` set to backend production domain.
2. **Backend Vercel project:** repository root directory `backend`, Python function entrypoint under `backend/api/index.py`, FastAPI app imported from `app.main`.
3. **Neon:** create a PostgreSQL database and set its connection string as backend `DATABASE_URL`.
4. **Blob:** create/connect a public Blob store to the backend project, ensure the backend receives `BLOB_READ_WRITE_TOKEN` for Production.
5. **CORS:** allow the frontend's production origin. The application currently also has a Vercel-domain regex.
6. Redeploy a project after changing its environment variables. Frontend API URL changes require a frontend rebuild; Blob/database changes must be present in the backend deployment.
7. Validate backend `GET /` and `/api/health`, then `GET /api/profile`, then test a browser chat request and admin upload.

Vercel can assign both stable project domains and deployment-specific domains. Use the stable Production domain in `NEXT_PUBLIC_API_URL`; the deployment-specific URL may change on a future deploy.

### Local development

Backend, from `backend/`:

```powershell
python -m venv portfolio-venv
.\portfolio-venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
python -m pytest
uvicorn app.main:app --reload --port 8000
```

Frontend, in a separate terminal:

```powershell
cd frontend
npm install
npm run dev
```

Set frontend `NEXT_PUBLIC_API_URL` to the local backend origin, commonly `http://localhost:8000`. If the backend is started on another port, keep the frontend value aligned with that port. The checked-in `.env.local` is local developer configuration and should not be used as the production value.

### Docker

`docker-compose.yml` starts the backend and frontend containers, exposes ports 8000 and 3000, gives the backend a persistent Docker volume, and sets frontend API URL to the Compose backend service name. The backend container uses `backend/Dockerfile`; the frontend has its own Dockerfile. Review Compose environment overrides when selecting PostgreSQL for a non-local environment: the current Compose file explicitly sets a SQLite URL for its backend.

## 11. Deployment/debugging history: symptoms and root causes

These are useful real interview examples: the first visible error was not always the root cause.

### PostgreSQL connection parameter rejected

**Symptom:** asyncpg raised `TypeError: connect() got an unexpected keyword argument 'channel_binding'`.

**Root cause:** a connection URL parameter supported by some PostgreSQL client URLs was being forwarded to asyncpg's connect function. The DB setup now removes `channel_binding` (as well as converting SSL URL options to asyncpg's SSL argument). A regression test covers a Neon-style URL.

### Profile seed timestamp rejected

**Symptom:** asyncpg complained it could not subtract offset-naive and offset-aware datetimes while inserting the profile.

**Root cause:** ORM `DateTime` columns did not declare timezone support, while the default timestamp helper returned an aware UTC datetime. The helper now returns a naive representation of UTC to match the current schema; the test verifies the helper's timezone metadata.

### Chat CORS/request URL issue

**Symptoms:** browser reported a CORS error while calling chat.

**Debug approach:** inspect the frontend's exact Request URL and Origin, then test both preflight and POST from that origin. The backend's `/api/chat` worked with the expected CORS response when requested correctly. The frontend had been configured with an unsuitable base URL at one point; a trailing slash also made the composed URL contain `//api/chat`, which redirected without the desired CORS header. This is why the backend domain, frontend domain, and exact final request path must all be checked.

### Resume/cover-letter links

**Symptom:** first click opened `/resume.pdf`, while a later click opened the uploaded PDF.

**Root cause:** UI rendered a local placeholder before the browser fetch completed. The fix tracks profile-load completion and hides links that are still placeholders.

### Upload returns 503 despite environment setup

**Symptom:** admin verification succeeded, profile update succeeded, but `/api/admin/upload-file` returned 503.

**Root cause:** admin key and database access can work while Blob write access is unavailable. The upload handler checks for a non-empty `BLOB_READ_WRITE_TOKEN` in the backend runtime. Verify project, exact variable name, Production scope, and redeploy the backend. A successful `PUT /api/admin/profile` is not proof the separate Blob upload succeeded.

### Cover letter still missing

The live profile was observed with a Blob `resumeUrl` but placeholder `coverLetterUrl`. Each PDF has its own upload action. Upload the cover letter, verify the form field changes to a Blob HTTPS URL, then save the profile form. Check `/api/profile` to confirm both database values.

## 12. Testing and useful checks

Backend tests:

```powershell
cd backend
.\portfolio-venv\Scripts\python.exe -m pytest
```

They cover health/profile/project/chat/contact paths, admin authorization and CRUD behavior, storage error/configuration behavior, SQLite-on-Vercel rejection, PostgreSQL URL normalization, and UTC timestamp shape.

Frontend type check:

```powershell
cd frontend
npx tsc --noEmit
```

Production build:

```powershell
cd frontend
npm run build
```

The frontend build may attempt profile/API fetches during static generation for project pages. If the local backend is not running or the local API URL is wrong, it can log `ECONNREFUSED`; set the correct API URL or run the backend when validating the full build.

Manual production checks:

1. `GET <backend-domain>/` returns the API identity JSON.
2. `GET <backend-domain>/api/health` returns `status: healthy`.
3. `GET <backend-domain>/api/profile` includes the persisted profile and expected document URLs.
4. Browser Network panel shows frontend requests going to the backend, with a single `/api/...` path.
5. `OPTIONS /api/chat` from the exact frontend origin returns the CORS allow-origin header; then test a chat POST.
6. Upload one PDF from admin; verify the upload response contains a Blob HTTPS URL and opens as `application/pdf`.
7. Save the admin profile; verify `/api/profile` returns that Blob URL after save.

## 13. Trade-offs and honest limitations to discuss

- **Fallback behavior:** `initialProfile` makes the UI resilient when API data cannot be fetched, but can hide a broken API if the visitor does not notice stale/fallback content. Document links are now withheld when their values are placeholders.
- **Keyword grounding vs vector RAG:** the checked-in chatbot retrieval is keyword-based section selection. It should not be described as embedding/vector search unless that subsystem is actually added.
- **In-memory rate limit:** this is process-local, not distributed. Serverless scale-out means separate instances do not share counters. A shared Redis/managed limiter would be needed for global limits.
- **Schema changes:** startup table creation plus conditional `ALTER TABLE` is convenient for a small portfolio, but production systems normally use versioned migrations such as Alembic.
- **Admin security:** a shared key is simple but does not provide users, roles, rotation workflows, or server-managed sessions. Admin key is stored in browser `sessionStorage`, which is still readable by same-origin JavaScript.
- **CORS:** controls browser cross-origin access, not authorization. Admin mutations must rely on backend authentication, not CORS.
- **Blob/database are separate writes:** the file upload can succeed while saving the URL to Neon fails, or the profile save can run while upload failed. The UI workflow should be checked as two operations.
- **Static knowledge vs editable profile:** profile admin changes are stored in the database, while the current chatbot's grounding source is JSON-backed. This can cause them to diverge unless the chatbot is changed to read database content or the knowledge source is synchronized.
- **Email delivery:** persistence of a contact submission is separate from optional SMTP delivery. Without SMTP credentials, the code logs a notice; this should not be described as a guaranteed email delivery queue.
- **External AI dependency:** in-scope chatbot answers require Gemini. Missing credentials or provider failures are shown as errors; the chatbot does not substitute canned content.
- **Production domains:** stable project domains should be configured and used; Vercel preview/deployment URLs change over time.

## 14. Interview walkthrough / sample explanation

> “I built a decoupled Next.js and FastAPI portfolio. The React frontend fetches a typed profile payload from the backend and renders it through reusable components. FastAPI validates input with Pydantic, uses async SQLAlchemy sessions, and stores editable profile and portfolio data in Neon PostgreSQL. The database is seeded from a checked-in JSON profile on first startup. Admin operations use a shared secret header. PDF and image bytes are uploaded to public Vercel Blob; the resulting URLs, rather than the bytes, are saved in PostgreSQL. The backend retrieves relevant profile sections using keyword rules and requires Gemini 3.8 Flash to generate in-scope chatbot answers; provider failures surface as errors instead of being hidden by canned fallbacks. I deployed frontend and backend as separate Vercel projects, configured CORS between their domains, and used environment variables for the API origin, Neon, admin key, Blob token, and Gemini API key. During deployment I diagnosed asyncpg URL/timestamp incompatibilities and a frontend loading race that briefly exposed placeholder document links.”

Be precise when asked about “RAG”: this code retrieves relevant profile sections using keyword rules and can pass that context to an LLM; it is not a vector database implementation.

## 15. Key files to revisit before an interview

- Frontend request and admin upload client: `frontend/lib/api.ts`
- Main browser state and profile loading: `frontend/app/page.tsx`
- Document-link readiness behavior: `frontend/components/hero/Hero.tsx`, `frontend/components/layout/Footer.tsx`, `frontend/components/contact/ContactSection.tsx`, `frontend/components/layout/CommandPalette.tsx`
- Admin UI and upload/save interaction: `frontend/app/admin/page.tsx`
- FastAPI lifecycle and CORS: `backend/app/main.py`
- Vercel function entrypoint: `backend/api/index.py`
- Environment settings: `backend/app/core/config.py`
- Database URL/session setup: `backend/app/core/database.py`
- ORM models: `backend/app/models/db_models.py`
- Request schemas: `backend/app/schemas/profile_schemas.py`
- Profile seed/read: `backend/app/services/profile_service.py`
- Chat selection/provider/fallback: `backend/app/services/chatbot_service.py`
- Upload storage and Blob behavior: `backend/app/services/storage_service.py`
- Deployment setup: `docs/deployment.md`
- Architecture overview: `docs/architecture.md`
