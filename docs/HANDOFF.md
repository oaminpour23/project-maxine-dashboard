# Project Maxine dashboard: handoff

**What it is:** a dashboard for Project Maxine, the Aurora to CockroachDB migration for Tier-0 services. This is a simulated interview case. Every value is made up to match the Week 7 of Q1 status update in the program doc.

**Links**
- Repo: https://github.com/oaminpour23/project-maxine-dashboard (public)
- Data: Google Sheet "Project Maxine dashboard data", https://docs.google.com/spreadsheets/d/1BU4yUYJdc3CZfvgXi9ALwd8C91CINIGJQYz6fxfxZOk/edit (private; shared read-only with the service account)
- Program doc: https://docs.google.com/document/d/1w_kbWx0aZj1AbOA-uRVmmBdRllpQ7KcAILSmjH6GStQ/edit
- Vercel: https://project-maxine-dashboard.vercel.app (Hobby, deploys from `main`; live check 2026-12-08: all tabs match the sheet, Refresh picks up sheet edits, dark mode works)

**Setup**
- Service account: `tpm-dashboards@general-dashboards-project.iam.gserviceaccount.com`. This is the general account, separate from DataIn.
- Vercel needs `GOOGLE_SERVICE_ACCOUNT_EMAIL` and `GOOGLE_PRIVATE_KEY`. Omid pastes them in himself; the key never goes in the repo.
- Theme: the DoorDash palette (Scarlet `#EB1700`, Cod Gray `#191919`, white). The colors come from Mobbin, not from DoorDash. Status colors were darkened to pass 4.5:1 contrast.

**Sheet tabs:** the five standard tabs, plus `migrations` (service, team, quarter, gate, path, parity_pct). The `migrations` tab feeds the Migrations summary tab, which groups services by gate.

**Dark mode:** taken from the template's `feat/dark-mode` branch (2026-12-08). The dark colors are generated: scarlet becomes `#F05140`, and the progress color `#191919` becomes `#8C8C8C`. There's no `themeDark` override.

**Changes from the template:** `server/readSheets.test.ts` skips its sample-mode GET test when `program.json` uses real sheet IDs, because that test only makes sense in the template.

**Open items**
- Headline (since 2026-12-08): Tier-0 tables passing parity across all services, 47 of ~310 = 15.2% at Q1 wk 7, target 25%. Only orders' 35 of 41 comes from the status update; Dasher's 12 tables, the ~310 total and earlier weeks are simulated. Write traffic on CockroachDB (0% vs 25%) is a health item. The 25% target moved from the end of Q1 to Q2 wk 4.
- Tab icon: 🪳 (`public/favicon.svg`).
- Migrations tab column is "Parity passed (%)" (Omid's call 2026-12-08): Orders and checkout 15, Dasher assignment 100, the rest 0. Simulated. Write traffic stays 0% on Health.
- The line under the overall status pill is `statusNote` in `program.json` (from the status update and exec email). Change it there, then redeploy.
