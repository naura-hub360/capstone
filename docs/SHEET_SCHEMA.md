# Google Sheets Column Schema

Use **Sheet1** with row 1 as headers. Google Forms can map directly to columns A–L; Make.com agents write to M–AA.

## Intake (Google Forms → Columns A–L)

| Col | Header | Type | Example |
|-----|--------|------|---------|
| A | `application_id` | text | APP-2026-0042 |
| B | `timestamp` | datetime | 2026-06-12 09:14:00 |
| C | `sacco_name` | text | Ujima SACCO Kakamega |
| D | `client_name` | text | Grace Wanjiku |
| E | `phone` | text | +254712345678 |
| F | `occupation` | dropdown | market vendor / formal employee / maize farmer / shea butter trader |
| G | `county` | text | Kakamega |
| H | `loan_amount_kes` | number | 28000 |
| I | `loan_purpose` | text | School fees |
| J | `monthly_income_kes` | number | 18500 |
| K | `dependents` | number | 3 |
| L | `submitted_by` | text | Sacco officer name |

## Scout Agent Output (Make.com → Columns M–R)

| Col | Header | Type | Notes |
|-----|--------|------|-------|
| M | `scout_status` | text | complete / pending / paused |
| N | `harvest_alignment` | text | aligned / misaligned / unknown |
| O | `literacy_gap` | text | e.g. "school fee timing" |
| P | `stress_signal` | Y/N | Triggers Guardian handoff |
| Q | `scout_notes` | long text | Agent reasoning |
| R | `scout_updated` | datetime | Last write timestamp |

## Guardian Agent Output (Make.com → Columns S–Y)

| Col | Header | Type | Notes |
|-----|--------|------|-------|
| S | `guardian_status` | text | approved / denied / escalated / review |
| T | `triage_score` | number | 0–100 |
| U | `risk_flags` | text | Comma-separated: e.g. "income_variance,school_fee_mismatch" |
| V | `risk_flag_count` | number | ≥3 required for denial |
| W | `guardian_decision` | text | auto_approve / auto_deny / escalate_hunter |
| X | `guardian_notes` | long text | Empathetic denial/approval rationale |
| Y | `guardian_updated` | datetime | |

## Hunter Agent Output (Make.com → Columns Z–AF)

| Col | Header | Type | Notes |
|-----|--------|------|-------|
| Z | `hunter_status` | text | briefing_ready / officer_assigned / complete |
| AA | `officer_assigned` | text | e.g. "Sarah — maize farmers" |
| AB | `briefing_packet` | long text | Officer-ready summary |
| AC | `priority` | text | high / normal / low |
| AD | `hunter_updated` | datetime | |
| AE | `final_decision` | text | approved / denied / pending_human |
| AF | `final_decision_by` | text | officer or system |

## Pipeline Status (Column AG)

| Col | Header | Values |
|-----|--------|--------|
| AG | `pipeline_stage` | `intake` → `scout` → `guardian` → `hunter` → `complete` |

## HUNT Handoff Triggers (Make.com Router Rules)

**Scout → Guardian:** `stress_signal = Y` OR SMS keyword "loan shark" OR "no money for school fees"

**Guardian → Hunter:**
- `loan_amount_kes > 15000`
- `dependents` includes children under 5 (capture in form)
- `risk_flag_count >= 2` but `triage_score` between 70–89
- Applicant mentions debt collector (keyword in purpose/notes)

**Guardian auto-approve:** `loan_amount_kes <= 15000` AND `risk_flag_count < 3` AND `triage_score >= 70`

## GUARD Safety Rails (Make.com Filters)

- Block decisions using gender/ethnicity proxy fields
- Reject denial messages containing "unreliable" or "risky"
- Flag sub-county approval rate drops >30% vs baseline
- Mandatory human review: loans > KES 50,000
