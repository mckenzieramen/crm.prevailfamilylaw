# Prevail Family Law — CRM v3 (Cloudflare Pages + Firebase Authentication)
The original Prevail CRM interface is now compatible with Cloudflare Pages. The hosted version uses Pages Functions for its API, Firebase Authentication for email/password identity, and Cloudflare D1 for durable CRM records. The original Python local mode remains in this repository for offline demonstration only; it is not used by Cloudflare.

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

### One-time Firebase and Cloudflare setup

**Firebase project:** `crmprevailfamilylaw` (https://console.firebase.google.com/project/crmprevailfamilylaw/authentication/users)

1. In Firebase → Authentication → Sign-in method, enable **Email/Password**.
2. In Authentication → Users, add the approved owner (e.g. the firm's authorised Melissa account) with a strong unique password. Copy its **User UID**. Do not use demo credentials or commit passwords.
3. In Cloudflare, create a D1 database named e.g. `prevail-crm`.
4. Open the existing **crm-prevailfamilylaw** Pages project → Settings → Bindings → Add → D1 database. Set variable name **DB**, select the database and save. Use separate databases for production and previews.
5. In the Pages project's production **Variables and Secrets**, configure:
   - `CRM_FIREBASE_API_KEY`: the Firebase web configuration's API key (set as a Secret). It must allow the Identity Toolkit API. Do not use a privileged service-account key.
   - `CRM_ADMIN_EMAIL`: the exact Firebase owner's email.
   - `CRM_ADMIN_UID`: the exact Firebase owner's user UID.
   - `CRM_ADMIN_NAME`: owner display name.
   - Optional: `CRM_WEBHOOK_SECRET`: separate random secret of at least 24 characters.
6. Redeploy the latest main commit. Open https://crm-prevailfamilylaw.pages.dev/ and authenticate with the email and password created in Firebase. The first successful sign-in grants the Owner role only when the Firebase UID and email match the Cloudflare settings. Tables initialize automatically. After successful bootstrap, remove the admin email and UID setup variables if desired, retaining the Firebase API key. Legacy `CRM_ADMIN_PASSWORD` and `CRM_AUTH_PEPPER` variables are no longer used. 
7. To add another staff member, first create their account in Firebase Authentication. In the CRM as Owner, go to Settings → Team access → Add team member. Paste their exact Firebase UID and email, choose the authorized role, and save. Users that exist in Firebase but are not linked in the CRM cannot sign in to CRM records. The CRM does not offer public account registration.

**Authentication:** The Cloudflare API uses Google's Firebase Auth HTTPS sign-in endpoint and validates the returned project, UID and email. It issues a short-lived server-side session only after verifying the UID against the CRM allowlist. Passwords, Firebase ID tokens and refresh tokens are not stored in D1. Password reset email is requested explicitly from My account. Deactivation in CRM revokes its database sessions immediately; deactivation in Firebase alone prevents future sign-ins, but an existing CRM session may last up to one hour.

**Migration:** Existing Python/demo passwords and old server-side sessions are not accepted by the hosted Firebase login. Existing CRM records remain in D1. If a legacy Owner already exists, use that owner's exact existing email and the new authorized Firebase UID to link the first owner. Explicitly link other existing users from Team access.

If the login screen displays setup instructions, the D1 binding or Firebase settings have not been configured. A successful static build does not by itself mean Firebase or the database is ready.

Cloudflare official references:
- https://developers.cloudflare.com/pages/functions/bindings/
- https://developers.cloudflare.com/pages/functions/routing/
- https://developers.cloudflare.com/pages/configuration/build-configuration/
- https://firebase.google.com/docs/auth/web/password-auth
- https://firebase.google.com/docs/reference/rest/auth/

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
Install Node 22+ then run `npm test` and `npm run build`. The test suite exercises the Pages Functions API through a D1-shaped adapter backed by SQLite and a mocked Firebase HTTPS response, Firebase UID allowlisting and owner setup, all nine record types and SQL conflict triggers, sessions, roles, CSRF, webhook, team and audit, password reset requests, and 17 UI render views. It is not a live Cloudflare D1 deployment or browser layout test.

## Law-firm security and production limitations
This is a functional CRM foundation, not a certified legal practice management system. Cloud-side sessions expire, cookies are HttpOnly/Secure on HTTPS, mutations require CSRF tokens, password verification is delegated to Firebase and CRM access is UID-allowlisted, and role restrictions are enforced server-side. There is a database-backed login rate limit. Owners alone manage users, settings and deletions. All active roles currently have access to all CRM records; no matter-level ethical walls, MFA, conflict checks, encrypted application-level fields, restore UI, or legal retention policies are included.

Before entering actual client records, have the firm review hosting, confidentiality and data handling; gate access with an approved identity/MFA layer such as Cloudflare Access; use a separate protected preview environment; set documented retention and backup/restore policies; review role boundaries; configure approved telephone/email integrations; and complete production security testing. Do not store actual secrets or client data in this public Git repository. Protect the D1 database and credentials.
