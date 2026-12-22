# Prevail Family Law CRM — Firebase-only (v5.1)
The production CRM now uses the existing **crmprevailfamilylaw Firebase project** for both Authentication and Cloud Firestore. Cloudflare Pages serves the frontend and a small same-origin HTTPS relay to Firebase. **No Cloudflare D1, additional database, service-account key, or Cloudflare environment variables are required.** The official Prevail logo supplied by the user is included as the unmodified WebP asset.

## 1. Firebase setup — required
Open the [Firebase project](https://console.firebase.google.com/project/crmprevailfamilylaw/overview).

1. Authentication → Sign-in method → enable Email/Password.
2. Authentication → Users → Add user. Use the authorised owner's email and strong temporary password. Copy the exact User UID.
3. Firestore Database → Data: create or verify a collection named **users** (lowercase). Create a document whose **Document ID equals the User UID** from Authentication. Use the following fields:
   | Field | Type | Value |
   |---|---|---|
   | Admin | boolean | true |
   | Active | boolean | true |
   | Name (optional) | string | Melissa Gok |
   | Email (optional) | string | exact Firebase Authentication email, lowercase |
   | Role (optional) | string | Owner |
   Setting Admin and Active to boolean true, not the string "true", is required for the first Owner. An unrelated collection or random document ID won't grant access.
4. Authentication → Settings → Authorized domains: add `crm-prevailfamilylaw.pages.dev`. Check that the Firebase web API key allows the Identity Toolkit and required Firebase APIs and, if website-restricted, the CRM origin. Do not remove all API restrictions.
5. Firestore Database → **Rules**: review and publish the [firestore.rules](firestore.rules) in this repository. These rules assume this is a dedicated CRM project and deny all unrelated collections. If other applications share the Firebase project, review their existing rules before changing them. **Never select test mode or a publicly writable rule for confidential data.**
6. Open the CRM and login with the credentials created in Firebase Authentication. If permission is denied, check the Rules and exact UID document.

The production email/password flow calls a same-origin Pages Function, which forwards requests to the fixed Firebase Authentication HTTPS endpoint. Firebase ID tokens authorize Firestore REST requests via the same relay. The relay has no privileged credential, does not store passwords or tokens, and does not log request bodies. Firestore Security Rules still govern every request. There is no Auth SDK accounts:lookup or Firestore WebChannel polling. The login button distinguishes sign-in and workspace loading. The app stores refresh/ID tokens only in the browser tab session and removes them on sign-out; passwords are never persisted. Firestore Security Rules authorize every data request. Owner-only team and audit lists load on demand rather than delaying dashboard launch.

No password is saved in Firestore. Every record operation requires a Firebase Authentication session and Active boolean membership. Admin boolean members have the Owner role. An Owner can add additional Firebase users by UID in Settings → Team access; first create those identities in Firebase Authentication. Solicitor/Staff members must have Admin false and Active true, and may have the optional Role field. The app never exposes self-registration.

The user-supplied Firebase web configuration is in static/firebase-config.js. This is public app configuration, not a service-account key. Restrict its API key to the necessary Firebase services in Google Cloud; no privileged key or private credentials should be committed.

## 2. Cloudflare Pages
Existing Pages Git connection should deploy the latest `main` commit automatically. Recommended build:
- Framework: None
- Root: repository root
- Build command: `npm run build`
- Output directory: `dist`
- Node 22+
- Production branch: main

Both the repository root and the static directory also have valid index files for no-build setups. The repository-root functions/api/firebase route is deployed with the Pages project. Keep the generated _routes.json in the output directory so that only /api/firebase/* invokes the relay. The relay is required for the production HTTPS build. The /api/firebase/health endpoint probes Firebase Authentication with an empty sign-in request and reports a sanitized upstream status without any user credentials. Old Cloudflare D1 and Firebase-related Variables/Secrets are obsolete for this version and not referenced. Existing D1 resources are not deleted by this change. A database migration from D1 is not included; no real records were supplied for migration.

## Workspace design (v5)
The signed-in workspace now uses the user's navy-and-gold reference: an application header with global search, quick dial and notifications, persistent sidebar, dashboard pipeline tiles, separate Leads and Pipeline pages, Phone System keypad, Call History, and three-column Conversations with a contact list, message/annotation/call/activity views and editable existing lead/intake status controls. Calendar supports month, week, day and agenda. All counts come from actual Firebase data; no mock contacts or messages are deployed. The login, public Firebase config, REST bridge, database schema and rules are unchanged.

The Make a Call button launches the device's registered telephone application using a validated number, after a business caller ID reminder. The CRM does not initiate a server-side or browser SIP call, check caller ID, detect whether the call was answered, or make recordings. Users manually log call outcomes. Crazytel or another firm-approved provider must be provisioned separately before in-browser voice, call recordings or live synchronization can be enabled. Message composition logs communication and notes; it does not send live SMS, email or WhatsApp messages.

## Solicitor Desk and My Work (v5.1)
The Solicitor Desk is available to Owner/Solicitor accounts. The assistant's My Work page groups leads and tasks assigned to the signed-in account, including instructions, assigner, priority, due date, start and completion actions. Both use the existing Firestore collections. An owner can choose an active user from the existing team directory; assignments use that user's Firebase UID (and a display name). A solicitor without owner directory access may enter the recipient's exact CRM email, which is matched against that account on My Work. The lead + task handoff writes the lead, auto-created contact if necessary, task and audit entry in one atomic commit. Lead-only and task-only flows are also available. No new Firestore rules or collections are required; optional assignment metadata is stored in the existing record maps. Atty. Melissa needs her own Firebase Authentication user and an active profile with a Name and Email for a friendly team directory. Assignment does not change existing record access permissions. My Work can refresh with the Refresh button or when returning to the tab; it is not a realtime push notification integration.

The improved record dialogs use grouped inputs, sticky actions, loading feedback, required fields and an unsaved-changes prompt. Existing account data and Firebase Authentication are retained.

## Modules
Overview; lead pipeline with drag and drop; contacts; conversations; call logs and external dialer; intake tracking; Sydney appointment calendar; tasks; payment ledger; matters; marketing attribution; reports and CSV; firm and team settings. Records are persisted under crmRecords, audit events under crmAudit, firm settings under crmSettings, and appointment date locks under calendarDays. Collections are created when records are first saved by an authorized member. The initial workspace has no fabricated client records. The default consultation is AUD 99 for 30 minutes, weekdays 8:30–17:30 Sydney.

This version is built with Firebase Authentication and Firestore REST APIs. Atomic Firestore writes with version preconditions serialize booking-date edits from the app, although server-side validation of every business rule is not implemented. API integration webhooks, inbound email/SMS/WhatsApp sync, actual VoIP calls/recordings, payment processing, public booking and calendar synchronization are not enabled; these require approved provider integrations, including Firebase Cloud Functions when a server-side endpoint is needed.

## Safety and testing
Run `npm test` and `npm run build`. Model tests cover UID/boolean roles, record validation and overlap calculation. Mock REST integration tests cover authentication, membership, all nine record types, atomic write preconditions, team roles, password-reset requests and logout. Relay unit tests cover route translation, permitted requests, and rejection of out-of-scope requests. Render smoke tests cover 17 views. They do not exercise live Firebase rules, actual Authentication accounts, or a full browser visual test.

The included Firestore Security Rules must be published and tested in the actual project before any real client information is entered. All Active members can read and edit all CRM records; only Admin members can edit user roles/settings and delete records. There are no matter-specific ethical walls, MFA enforcement, legal retention controls, immutable server-side audit guarantees, conflict checks, or certified production security review. Discuss the firm's confidentiality requirements and backup/restore strategy, and add granular matter access, stronger validation, verified audit logging and MFA before production use.

## Version 5.2 — independent solicitor portal and quick dial

The CRM root is the staff workspace. Open **/solicitor/** (also reachable from /solicitor) for the separate solicitor portal, including its own sign-in screen, dedicated navigation, Overview, Leads, Tasks, and account settings. Active Owner/Solicitor accounts may enter this portal; Staff accounts see a role notice. Solicitor accounts signing in at the CRM root are directed to their portal. Owner accounts may use either workspace. Both use the same Firebase project and existing records/rules. This is workspace/navigation separation, not separate Firestore-level client or matter permissions.

The top-bar phone icon and call buttons on contact/lead tables, details, conversations and assigned leads open a **non-modal floating dial panel on the current page**. The panel stays open across CRM tabs, supports minimize/expand, retains the contact/number during navigation and pre-fills the call-log dialog. The keypad opens the installed business calling application using a validated tel: link. It does not connect to Crazytel, establish browser-based media, confirm call outcome or record audio. Use only the approved business app and confirm caller ID privacy there. The panel is cleared on sign-out; numbers are not stored in local storage. No provider credentials are embedded.

## Version 5.3 — Crazytel Hybrid WebRTC browser calling

The floating dial panel now supports **actual SIP registration and audio calling** with Crazytel Hybrid SIP. The self-hosted SIP.js 0.21.2 bundle (MIT; license in static/vendor) is pinned in package-lock.json. No CDN scripts load and no phone credentials are stored in Firebase, localStorage, sessionStorage or source files. Rebuild the vendor bundle with npm ci and npm run bundle:phone; the checked-in bundle also supports Cloudflare root/no-build deployments.

1. In Crazytel, use an authorised Hybrid SIP trunk (Standard SIP does not provide the native WebRTC browser service). Enable WebRTC in Manage → Settings → WebRTC.
2. Configure the approved business caller ID and private outgoing caller ID in the Crazytel account. Do not turn on recording without the firm's approved recording/consent process.
3. Sign in to the CRM, open the top-bar phone panel, choose Connect, and enter the Hybrid trunk username and separate WebRTC password. Do not share them in chat or commit them to GitHub. The password is used only for the browser's SIP connection and is discarded on disconnect/sign-out/page close. Optional TURN username and password should be entered only if supplied by Crazytel.
4. Wait for successful SIP registration (Connected); then dial a firm-approved test number, allow microphone permission, check two-way audio and verify private caller ID. The call starts only from an explicit click on Call. Calls may be charged at the provider's rates.
5. The panel shows real SIP call events, elapsed connected time, mute and hang-up. After ending a call, choose Log outcome to prefill the existing Firebase call-log form. The user confirms the outcome before saving. No recording or automated calling is implemented. The installed business calling app remains an explicit fallback. The browser is a single-call endpoint; inbound caller identity is not exposed by the simple SIP client and requires manual identification/logging. Any inbound routing changes must be configured separately in Crazytel.

Fixed Crazytel WSS endpoint: wss://hybrid.sip.crazytel.net.au:8443. ICE relay host: turn.crazytel.net. Microphone permission is enabled for the same origin only. The browser must be HTTPS and able to reach the authorized provider. Provider registration and two-way audio must be verified on the actual firm account; automated tests use a fake SIP client and never make external calls.


## Version 5.3.1 — Separate solicitor workspace

The main CRM sidebar no longer contains a Solicitor Desk item. The dedicated `/solicitor/` route opens an Overview with lead and task totals and recent records. Use Leads or Tasks to review submissions, and Add lead or Assign task to open the focused entry form. Existing Firebase permissions, records, and Crazytel calling features are unchanged. Owner and Solicitor accounts retain access to the separate portal.

## Version 5.4.7 — Automatic Crazytel registration after CRM sign-in

Manual SIP credentials still live only in the current browser tab. To enable automatic registration after a reload or browser restart for one firm-approved CRM account, an administrator must provision an encrypted Cloudflare Pages secret:

1. Find the intended user's exact Firebase UID in the CRM Connect Crazytel dialog or Firebase Authentication.
2. In Cloudflare Workers & Pages → the CRM Pages project → Settings → Variables and Secrets → Add, select the Production environment and the **Secret / encrypted** type.
3. Name the secret `CRAZYTEL_WEBRTC_CONFIG`. Enter the following JSON, replacing all placeholders locally in Cloudflare (never send the real password in chat or commit it):

    ```json
    {"uid":"FIREBASE_USER_UID","username":"HybridTrunkUsername","password":"WEBRTC_PASSWORD"}
    ```

   Use the separate WebRTC password from Crazytel. Optional `turnUsername` and `turnPassword` are a matched pair only if Crazytel provides them. Save and redeploy the Pages project. Use a dedicated authorized SIP trunk and one browser client at a time; no automatic outbound call is placed.

4. Refresh the CRM and sign in if required. The server verifies Firebase's ID token using Identity Toolkit and checks current Active membership in Firestore; only the exact configured UID receives the SIP credentials over HTTPS with no-store cache headers. The browser holds them in memory to register directly with Crazytel. This is not an always-on server-side SIP gateway; the phone cannot receive calls through a closed browser.

Manual disconnect pauses auto-registration on this browser (only a non-secret preference is stored in localStorage); clicking Connect again resumes. Logout terminates the current SIP client and the next authorized sign-in can auto-register. Remove the encrypted secret or rotate the WebRTC password in Crazytel to revoke the saved configuration. If missing, invalid or denied, manual connection remains available. No changes to existing Firestore Security Rules are required.

The encrypted secret is not in the repository, and configuration must be completed in Cloudflare before this feature can register an actual account. The endpoint never logs credentials, and never returns them to an unconfigured or inactive membership. Like any browser-based SIP client, the active authorized browser must receive the WebRTC password in memory; it is not a backend media proxy.


### AI lead table imports
In the private team chat, choose New lead and upload an individual enquiry or a lead-table screenshot (PNG/JPEG/WebP, 8 MB total, up to 20 images and 30 detected rows). Confirm firm-authorised processing, choose a due date and submit. The existing individual-enquiry annotation/enrichment workflow remains available. Multi-row imports skip existing records matching normalized email, phone or name; they do not overwrite them. Missing/unclear contact details, invalid email syntax, common email domain typos and unclear phone numbers are flagged for review rather than guessed or corrected. Review the import summary in the private chat (or the task dialog if chat confirmation is unavailable). Email syntax and typo checks do not guarantee deliverability. Source/service defaults remain Referral/Not specified where the CRM requires those fields. Each successful row atomically writes the lead, linked contact, follow-up task and annotation using the signed-in user's Firestore permissions. The existing notification polling synchronizes other active workspaces. A failed/uncertain save stops the remaining batch; check CRM before retrying. Duplicate protection uses both email and phone checks and deterministic AI record IDs; it is not a global uniqueness guarantee for unrelated manual writes. No changes to Firestore rules or account restrictions are required.

Run `node tests/test_ai_lead_import.mjs` for the mocked multi-row import and relay contract test. It does not contact OpenAI or write real client records.

### Private solicitor workflow upgrades
- **Call summaries:** after a completed browser call, Cliff or Melissa can write an editable solicitor summary or generate an AI draft from the typed notes. Original notes remain intact; the confirmed summary is included in the existing private lead update. To enable model generation, the firm must approve this separate processing purpose and set the Cloudflare Pages production (and preview, if required) environment variable `OPENAI_CALL_SUMMARY_ENABLED=true` alongside the existing encrypted `OPENAI_API_KEY`. The existing lead extraction flag is unchanged. Remove unnecessary identifiers before selecting the consent checkbox, review the draft, and save. No recording, photo, or complete lead profile is sent to the model. Manual notes and summaries remain available if AI is disabled or unavailable.
- **Lead replies:** the recipient can use Reply on a call/annotation update in the private Team Chat. The response contains a validated reference to the original lead update; the same private Firestore access rules apply. Replies are not delivered to clients.
- **Daily activity report:** Cliff's authenticated browser checks for the most recently completed Sydney business day (Monday–Friday, 5:30 PM cutoff) on workspace load, focus, and every minute. It sends a fresh aggregate activity report once per day in Team Chat, with a deterministic message ID to prevent duplicates across tabs. If the workspace is closed, it catches up on the latest completed weekday at the next sign-in, not every missed day. This is browser-driven, not a background server cron. Consultation bookings are firm-wide because appointment records have no author UID.
- **Conversation pictures:** internal notes support clipboard paste, drag/drop, or a file picker for up to three PNG/JPEG/WebP pictures (8 MB input limit per image). Images are re-encoded as compact JPEGs (max. 65 KB each in the UI) in the existing authenticated note record; no public URL, separate storage service or AI image processing is used. This is intended for small reference screenshots, not original-quality evidence files. Pictures use existing CRM-record permissions, while the automatic Team Chat update includes only note text and the attachment count.


## Owner-controlled CRM role permissions (v5.6.91)
The same role policy applies to both CRM entry points. Owner (`Admin: true`) retains full access; only Owner can edit the shared `crmSettings/rolePermissions` document. Solicitor and Staff can each be restricted from viewing, creating or editing CRM records. Turning View off also denies create/edit and access to booking calendar records. Deletion, team administration, firm settings and audit history remain protected system permissions. Individual member activation is unchanged. The policy defaults preserve existing access until an Owner explicitly changes it. The UI shows a preview-only state until the new Firestore rules are published; preview changes are not saved. Publish the reviewed `firestore.rules` in the dedicated Firebase project before enabling these switches. Test active Owner, Solicitor and Staff accounts, denied operations, atomic booking and AI import batches, and restoring permissions with an Owner before production rollout. Existing browser-loaded data may remain visible until refresh; no further server access is granted by stale UI. Rules evaluation may add Firestore document reads for non-owner CRM operations. No role assignments or member records are changed by deploying this version. Team Management deep links: `#team`, `#team/roles`, `#team/audit`.


## Dialer microphone troubleshooting (v5.6.92)
Open Quick dial → Microphone & audio. Test microphone while idle, speak for a few seconds, and refresh the device list to see permitted device labels. Select the correct headset or system input for the next outbound or inbound call. While connected, reconnect the chosen mic without dropping the SIP call; the existing mute status is retained. Live diagnostics report microphone track state, optional source level and changes in outbound audio RTP packet counts. They do not confirm the telephone recipient can hear the caller. The local test does not record, upload or persist audio or device selection. If the microphone works locally but outgoing audio packets do not progress, check the ICE/network state and consult Crazytel on TURN/media connectivity. No SIP credentials, authentication, Firebase rules or TURN endpoints were changed.
