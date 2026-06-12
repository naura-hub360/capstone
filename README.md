# Ujima Pride — SACCO Loan Intelligence Platform

**Capstone Phase 4: Agent Savannah** · Live prototype for the Four-Terrain Journey

A no-code/low-code loan assessment ecosystem for Kenyan SACCOs, orchestrating **Scout → Guardian → Hunter** agents through Make.com, with Google Forms intake, Google Sheets as the single source of truth, and this GitHub Pages dashboard as the public command center.

## The Pride Pipeline

```
Sacco Staff → Google Forms → Google Sheets → Make.com Agents → This Dashboard
                                    ↑              │
                                    └──────────────┘
                              (agent results written back)
```

| Platform | Role |
|----------|------|
| **Google Forms** | Sacco staff submit loan applications on behalf of members |
| **Google Sheets** | Stores applications + Scout/Guardian/Hunter agent outputs |
| **Make.com** | Automates the Agent Pride: literacy coaching, triage, officer briefings |
| **GitHub Pages** | Displays live application status, metrics, and ethical guardrails |

## Agent Roles (from Capstone Blueprint)

| Agent | Role | RANK Boundary |
|-------|------|---------------|
| **Scout** | Financial literacy coach · harvest-cycle alignment | Max 3 SMS/day · never recommend specific loans |
| **Guardian** | Tier-1 loan screening · risk flagging | Auto-approve ≤ KES 15,000 · escalate complex cases |
| **Hunter** | Human-in-the-loop coordinator | Never approve/deny · prepares officer briefing packets |

## Quick Start (GitHub Pages)

1. Push this repo to GitHub
2. Enable **Settings → Pages → Deploy from branch → `main` / `docs` or root**
3. In `js/config.js`, set your published Google Sheet CSV URL
4. Visit `https://<username>.github.io/<repo>/`

## Google Sheets Setup

See [`docs/SHEET_SCHEMA.md`](docs/SHEET_SCHEMA.md) for exact column headers Make.com should read/write.

**Publish your sheet for the dashboard:**
1. File → Share → Publish to web → Sheet1 → CSV
2. Copy the URL into `js/config.js`

## Make.com Scenario Outline

1. **Trigger:** New row in Google Sheets (Form response)
2. **Scout module:** Analyze occupation, harvest calendar, savings pattern → write Scout columns
3. **Router:** If stress signal → notify Guardian with context
4. **Guardian module:** Score application, count risk flags → approve/deny/escalate
5. **Hunter module:** Match officer, generate briefing packet → write Hunter columns
6. **Webhook (optional):** Ping dashboard refresh endpoint

## Capstone Deliverables Mapping

| PDF Deliverable | This Repo |
|-----------------|-----------|
| Live Prototype (Option A/C) | ✅ Make.com + Sheets + GitHub Pages |
| Agent Pride Blueprint | Dashboard pipeline visualization |
| Impact Assessment Report | `/impact.html` metrics panel |
| Ethical Architecture Dossier | `/ethics.html` ETHOS/TRACK/OASIS summary |

## License

Capstone project — Ujima SACCO Agent Pride prototype.
