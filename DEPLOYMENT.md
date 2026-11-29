# KoeTalk deployment guide

This guide compares ways to host KoeTalk without Vercel. It describes the work needed; **the current app is a local development app and is not ready to expose publicly unchanged**. Prices and free-tier terms can change; confirm them before creating resources.

## What needs hosting

| Component | Current implementation | Hosting need |
| --- | --- | --- |
| Frontend | React + Vite in `frontend/` | Static files and HTTPS |
| Backend | FastAPI in `backend/` | A Python service with CPU and memory for Whisper |
| Database | SQLite in `backend/linguapath.db` | Persistent disk and backups, or a PostgreSQL migration |
| Speech model | `faster-whisper` downloads the `base` model on first use | Disk space, download access and enough RAM; processing occurs on the backend host |

Voice playback uses the learner's installed system voices. Recordings are sent to the backend for transcription, held in a temporary file and deleted afterwards. Hosting the backend means audio leaves the learner's device; publish an appropriate privacy notice.

## Hosting options

### Option 1: one Oracle Cloud Always Free VM

**Best starting point for a single-user or small private demo:** host the frontend, API, speech model and SQLite on one virtual machine. This avoids changing databases initially.

- [Oracle Always Free](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm) offers eligible compute and block storage in the home region. Availability varies; idle instances may be reclaimed.
- Setup is more hands-on: Linux administration, updates, firewall, reverse proxy, HTTPS, monitoring and backups are your responsibility. Registration may require card verification.
- The Arm-based free VM is a candidate for Whisper, but its dependency installation and performance have **not** been tested for this project. Audio checks can be slow on CPU.
- Keep SQLite and the model cache on persistent storage, back up SQLite separately, and test restoring the backup. A disk is not a backup.

**Outline after completing the changes in “Before public deployment”:**

1. Create an eligible VM and persistent storage; configure firewall rules for HTTPS and SSH. Keep the API itself private behind the proxy.
2. Clone the GitHub repository. Install Python 3.10–3.12 and Node.js 20+; install backend dependencies using `pip install -r backend/requirements.txt`.
3. Run `npm ci` and `npm run build` in `frontend/`. Serve `frontend/dist/` with an HTTPS reverse proxy such as Caddy or Nginx.
4. Run FastAPI as a supervised service from `backend/`, for example `uvicorn main:app --host 127.0.0.1 --port 8000`. Configure the proxy to forward `/api/` to it.
5. Configure the frontend to use `/api`, make authentication and secrets production-safe, and set up automatic updates and off-machine backups. Test a restore, login, lesson progress and speech verification before inviting users.

The current frontend API URL is hardcoded to `http://127.0.0.1:8000/api`; step 5 requires a code change. Opening a deployed site without that change makes each visitor's browser contact their own computer, not your server.

### Option 2: Cloudflare Pages + Render + Supabase

**A managed-services alternative**, requiring more application changes:

1. Host the Vite frontend on [Cloudflare Pages](https://developers.cloudflare.com/pages/). Connect the GitHub repository, use `frontend` as the root directory, build with `npm ci && npm run build`, and publish `dist`.
2. Host FastAPI as a [Render web service](https://render.com/docs/free). With `backend` as its root, the build command is `pip install -r requirements.txt`; the start command is `uvicorn main:app --host 0.0.0.0 --port "$PORT"`.
3. Migrate users and progress to [Supabase PostgreSQL](https://supabase.com/pricing). Set the database connection as a backend secret, not a frontend variable.
4. Configure the frontend API URL and backend CORS allowlist for the deployed HTTPS origins. Add production authentication and test the complete flow.

**Free-tier limits:** Render's free service sleeps after inactivity, uses an ephemeral filesystem and cannot use a persistent disk. Its free Postgres expires after 30 days. Whisper may exceed a free instance's resources or respond slowly; this deployment has not been tested. Supabase's free tier has a limited database and may pause inactive projects. Check the linked provider pages for current limits and possible charges. Use a paid service if reliable availability or sufficient speech-model resources are needed.

## Database options

| Database | Suitable for | Changes and cautions |
| --- | --- | --- |
| SQLite on a persistent VM disk | Personal use and small single-server deployments | Already implemented. Back up `backend/linguapath.db` using SQLite's backup mechanism and store copies off the VM. Do not rely on ephemeral hosting storage. |
| Supabase PostgreSQL | Multiple users or managed hosting | Free tier available with limits. Requires changing SQLite-specific queries, connection handling and schema initialization, plus migrating and testing existing data. |
| Render PostgreSQL | A Render-based prototype | PostgreSQL migration required. Free databases expire after 30 days; use a paid plan for longer-lived data. |
| Other managed PostgreSQL | Production or scaling | Same migration work; compare backups, connection limits, availability and cost. |

The current code **does not support PostgreSQL by setting a connection string alone**. Do not delete the existing SQLite file until the migration and a restore have been verified.

## Before public deployment

- Replace the hardcoded API address in `frontend/src/SpeakingApp.jsx` with a deployment-configurable URL or same-origin `/api` route; update CORS in `backend/main.py` for the actual frontend origin.
- Replace the hardcoded demo token-signing secret with a strong environment-managed secret, and review authentication, password handling, session storage, rate limits and authorization for a public multi-user service. Never commit production secrets.
- Use HTTPS for the website and API; browser microphone access generally requires HTTPS or localhost. Set appropriate network restrictions and keep software patched.
- Choose persistent storage and test backup/restore. Do not use Render free local SQLite for real accounts or progress.
- Restrict audio uploads and protect resource-intensive transcription from abuse. Confirm temporary audio cleanup and tell users where recordings are processed.
- Load-test the chosen instance, including concurrent speech checks, first model download and restart behavior. Set monitoring and spending limits.
- Test each language's installed browser voice, registration, login, lesson unlocking, recording, recognition, review and progress after a restart.

## Sources

- [Oracle Always Free resources](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm)
- [Cloudflare Pages](https://developers.cloudflare.com/pages/)
- [Render free resources and limitations](https://render.com/docs/free)
- [Supabase pricing](https://supabase.com/pricing)
