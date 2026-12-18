# Prevail Family Law — CRM v2 (Cloudflare Pages)
The original Prevail CRM interface is now compatible with Cloudflare Pages. The hosted version uses Pages Functions for its authenticated API and Cloudflare D1 for durable records. The original Python local mode remains in this repository for offline demonstration only; it is not used by Cloudflare.

## Deploy to the existing Pages project
Connect `mckenzieramen/crm.prevailfamilylaw` on the `main` branch to your Cloudflare Pages project.

Recommended Git build configuration:
- Framework preset: **None**
- Root directory: repository root (leave blank)
- Build command: **npm run build**
- Build output directory: **dist**
- Node version: **22** or later
- Production branch: **main**

The root index and the static folder also remain compatible with a no-build deployment rooted at the repository root or static folder. The recommended dist output publishes only the required public assets. The Functions directory must remain at the repository root. For Pages Git builds, Cloudflare automatically builds and deploys Functions with the frontend.

### One-time Cloudflare account setup
1. In Cloudflare, create a D1 database named e.g. `prevail-crm`.
2. Open the existing **crm-prevailfamilylaw** Pages project → Settings → Bindings → Add → D1 database. Set variable name **DB**, select the database and save. Use separate databases for production and previews (do not reuse production D1 for preview deployments).
3. In the project's production **Variables and Secrets**, configure:
   - `CRM_ADMIN_EMAIL`: the authorised owner email.
   - `CRM_ADMIN_NAME`: owner display name.
   - `CRM_ADMIN_PASSWORD`: a unique strong password, at least 14 characters (use Secret).
   - `CRM_AUTH_PEPPER`: **separate random secret of at least 32 characters**. Keep this stable and backed up securely; changing it invalidates password verification.
   - Optional: `CRM_WEBHOOK_SECRET`: separate random secret of at least 24 characters.
4. Redeploy the latest main commit. Open https://crm-prevailfamilylaw.pages.dev/.
5. Sign in with the admin email and password configured in Cloudflare. The first successful login creates the owner account if the users table is empty. Tables are initialized automatically. Remove the bootstrap email/password environment variables after successful owner creation (keep the pepper) and redeploy. No public demo passwords or real records are included in the hosted version.

If the login screen displays setup instructions, the D1 binding or required environment values are not yet configured. A successful static build does not by itself mean the backend is connected.

Cloudflare official references:
- https://developers.cloudflare.com/pages/functions/bindings/
- https://developers.cloudflare.com/pages/functions/routing/
- https://developers.cloudflare.com/pages/configuration/build-configuration/

## Modules
Overview, leads (Kanban/list with drag-and-drop), contacts, conversations, call logs and external dialer, intake records, Sydney consultation calendar, follow-up tasks, payment ledger, matter records, marketing attribution, reports/CSV exports, settings, owner/user access and audit history. Consultation defaults: AUD 99 / 30 minutes, weekdays 08:30–17:30 Sydney time.

D1 stores all authenticated record changes. Creating a lead creates a prospective contact unless an email or normalized phone match exists. Booking overlap validation is enforced in database triggers, including concurrent inserts and updates. Leads are linked to activity by the contact name, so unique consistent names are necessary in this version. Lead stages remain manually managed.

## Integrations
- Lead webhook: POST JSON to `/api/webhooks/lead` with `Authorization: Bearer <CRM_WEBHOOK_SECRET>`. Configure a server-side bridge for website, Meta and Google Ads leads. Never expose webhook secrets in browser code. Example body:
```json
{"name":"Example Lead","email":"lead@example.test","phone":"","source":"Website","service":"Family law advice","status":"New enquiry","priority":"Normal"}
```
- Phone: opens an installed call application via tel: link; does not perform VoIP, record calls or guarantee private caller ID. An approved Australian provider still needs configuration.
- Conversations: manual email/SMS/WhatsApp logging. The hosted version does not send email through SMTP, receive messages, or sync inboxes.
- Intake: record tracker with configured HTTPS external form link; no new public legal-intake collection.
- Calendar: internal consultations; no Google/Outlook sync or reminder dispatch.
- Payments: manual ledger; does not charge cards or synchronize accounts.
- Marketing: CRM source data, not live ad-platform campaign statistics.

## Testing
Install Node 22+ then run `npm test` and `npm run build`. The test suite exercises the Pages Functions API through a D1-shaped adapter backed by SQLite, all nine record types and SQL conflict triggers, sessions, roles, CSRF, webhook, team and audit, and 17 UI render views. It is not a live Cloudflare D1 deployment or browser layout test.

## Law-firm security and production limitations
This is a functional CRM foundation, not a certified legal practice management system. Cloud-side sessions expire, cookies are HttpOnly/Secure on HTTPS, mutations require CSRF tokens, passwords use salted PBKDF2 with an external secret pepper, and role restrictions are enforced server-side. There is a database-backed login rate limit. Owners alone manage users, settings and deletions. All active roles currently have access to all CRM records; no matter-level ethical walls, MFA, conflict checks, encrypted application-level fields, restore UI, or legal retention policies are included.

Before entering actual client records, have the firm review hosting, confidentiality and data handling; gate access with an approved identity/MFA layer such as Cloudflare Access; use a separate protected preview environment; set documented retention and backup/restore policies; review role boundaries; configure approved telephone/email integrations; and complete production security testing. Do not store actual secrets or client data in this public Git repository. Protect the D1 database and credentials.
