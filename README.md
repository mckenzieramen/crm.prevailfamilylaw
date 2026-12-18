# Prevail Family Law — CRM
A self-contained, original client-management application built with Python 3, SQLite, HTML, CSS and vanilla JavaScript. No npm build or additional Python packages are necessary. The responsive cream, charcoal and muted-gold interface includes original typography, icons, navigation and working CRUD screens.

## Quick start (demo)
1. Extract the ZIP to a folder.
2. Install **Python 3.10 or later** if you don't already have it.
3. Windows: double-click `START-DEMO.bat`. Mac/Linux: run `./start-demo.sh` (or `python3 app.py --demo`).
4. Browse to **http://127.0.0.1:8080**.
5. Sign in: **owner@prevail.demo** / **PrevailDemo!2026**.
6. Keep the server window open while using the application. Press Ctrl+C to stop it.

Demo records are entirely fictional. Demo mode runs on the local computer only and is stored separately in `data/demo.sqlite3`. It is not intended for actual client information. To reset demo data, stop the server and remove the demo SQLite database and any associated -wal/-shm files.

## Included modules
| Module | Working features |
|---|---|
| Overview | Live database-driven counts, sources, pipeline breakdown, consultation and callback lists |
| Lead Pipeline | Board/list views, drag and drop, manual stage edit, search, filters, add/edit/delete, automatic prospective contact capture |
| Contacts | Client records, contact history, quick actions to create follow-ups, calls, intake and consultations |
| Conversations | Record email, SMS, WhatsApp and other communication, search, optional actual SMTP outbound email |
| Phone System | Dialpad opens installed phone/VoIP app, call outcomes, call notes, callback dates |
| Intake Forms | Record sent/completed/review status; link to the firm's external form |
| Calendar | Sydney local monthly and list views, consultation scheduling, overlap and business hours checks |
| Tasks | Priority, due date, assignment, completion toggle and notifications |
| Payments | Record AUD fees, paid/pending/refunded/waived states; no card collection |
| Matters | Retained-client matter tracking and reference numbers |
| Marketing | Database lead-source attribution and retention reporting; not actual live ad analytics |
| Reports | Lead and call performance, CSV exports |
| Settings | Firm details, $99/30-minute default consultation, office hours, integrations, passwords, user management, audit log |

Each record is stored in SQLite rather than browser local storage. Users can search and filter lists, paginate records, export CSV and use global search (Ctrl/Cmd+K). Owner, Solicitor and Staff are supported; owners alone manage configuration, team access and deletions. **All active roles currently have read/write access to all CRM records.** No matter-level access boundaries or ethical walls are implemented. Related activity is linked by the contact name entered in each record; use unique names consistently and verify any duplicate-name matches. New leads create a contact unless a matching email or normalized phone already exists. Pipeline stage changes are manual (including drag/drop); there is no automatic matter creation, lead-to-payment conversion, or reminder dispatch.

## Start a separate non-demo workspace
The server initially binds only to localhost. Run these commands from the extracted folder.

**Windows PowerShell**
```powershell
$env:CRM_ADMIN_EMAIL = "your-authorized-email@example.com"
$env:CRM_ADMIN_NAME = "Your name"
$env:CRM_ADMIN_PASSWORD = "replace-with-a-unique-strong-password"
python app.py
```

**macOS/Linux**
```bash
export CRM_ADMIN_EMAIL='your-authorized-email@example.com'
export CRM_ADMIN_NAME='Your name'
export CRM_ADMIN_PASSWORD='replace-with-a-unique-strong-password'
python3 app.py
```

Replace the examples with actual authorized credentials before running. The admin environment variables are used only when no user exists; afterward change passwords from Settings. Default non-demo database: `data/crm.sqlite3`. Use `--db /private/path/crm.sqlite3` for a different database. Never expose demo credentials online.

## Configuration and integration
- **Firm settings:** Set real firm contact details and HTTPS intake/booking URLs from Settings. Consultation defaults are AUD 99 for 30 minutes, Monday–Friday, 8:30 AM–5:30 PM Sydney.
- **Email delivery:** The client can log messages without sending anything. To enable actual outbound SMTP outside demo mode, set `CRM_SMTP_HOST`, `CRM_SMTP_PORT` (465 default, or 587 with STARTTLS), `CRM_SMTP_FROM`, `CRM_SMTP_USER` and `CRM_SMTP_PASSWORD` server-side. Then explicitly select Send email in a new outbound conversation. Provider acceptance is not a delivery receipt. No inbound inbox sync is included.
- **Lead intake webhook:** Set a long random `CRM_WEBHOOK_SECRET` (24+ characters). POST JSON to `/api/webhooks/lead` using an Authorization bearer header. Example:
```json
{"name":"Example Lead","email":"lead@example.test","phone":"","source":"Website","service":"Family law advice","status":"New enquiry","priority":"Normal","assigned":"","next_followup":"","notes":""}
```
  Use an authenticated server-side integration bridge for Google Ads, Meta and website forms. Do not embed the secret in a public webpage. This generic webhook does not automatically verify provider-specific request signatures, synchronize campaigns or deduplicate repeated lead submissions.
- **Phone calls:** The dialpad opens a `tel:` link in the computer's installed calling application. It is not an in-browser VoIP connection. Configure an approved Australian VoIP provider independently and confirm number privacy, caller ID and permission settings there. Provider IDs, SIP credentials, inbound calling, recordings and automatic call logs are not supplied.
- **SMS/WhatsApp:** Record communications manually; sending and live sync require a provider or device app.
- **Payments:** This is a ledger, not a payment gateway, invoice service or accounting reconciliation. Record external payment status only. No card/bank credentials required.
- **Intake:** Tracks status and supports a link to the firm's form, rather than collecting confidential legal details through a new public intake form.
- **Calendar:** Internal scheduling, not Google/Outlook synchronization or a public booking widget. No email/SMS reminders are automatically sent.

## Deployment boundary and data protection
This ZIP contains a functional local CRM and an integration-ready foundation, not a certified production legal-practice management system. It has password hashing, expiring server-side sessions, HttpOnly/SameSite cookies, CSRF checks, access controls, parameterized SQL, input checks and an action audit trail. Those controls do not substitute for a professional security and privacy review.

Before entering actual matter or client data:
- Use approved hosting in accordance with the firm's privacy and confidentiality policies; require HTTPS and set `CRM_SECURE_COOKIE=1` only behind a correctly configured HTTPS reverse proxy.
- Store the database, backups and logs in restricted storage with encryption at rest. SQLite data is not encrypted by this application.
- Add MFA, granular matter-level permissions, account recovery, retention/deletion policy, conflict checks, logging/monitoring, robust abuse protection, disaster recovery and secure backup procedures.
- Review email and telephony providers, legal confidentiality requirements, consent for recordings and handling of personal information.
- Keep credentials in environment variables or a secret manager; rotate initial passwords and webhook secrets.
- The bundled Python development server is suitable for local evaluation. For real multi-user deployment, place a hardened service behind an HTTPS reverse proxy, improve server and session management, and have the entire setup reviewed. Static-only platforms cannot run this Python backend (for example, upload of HTML/CSS/JS alone will not provide the CRM database/API).
- No actual client data, live service secrets, provider credentials, paid service accounts or deployment to Prevail's existing portal are included.

## Project structure
```
app.py                HTTP API, SQLite persistence, login, roles, webhook
static/index.html     Application entrypoint
static/styles.css     Responsive original CRM interface
static/app.js         Navigation, dashboard, record forms, interaction
tests/test_api.py     Backend integration tests (all major record types)
tests/test_views.js   JavaScript render smoke tests (optional Node.js)
START-DEMO.bat        Windows demo launcher
start-demo.sh         macOS/Linux demo launcher
.env.example          Optional configuration reference
```

## Tests
Run `python tests/test_api.py` (or `python3 tests/test_api.py`). Optional: `node tests/test_views.js`. Tests create a separate temporary database and do not contact live external providers.
