/**
 * Ujima Pride — Dashboard Configuration
 * Replace SHEET_CSV_URL with your published Google Sheet CSV link.
 */
const UJIMA_CONFIG = {
  // File → Share → Publish to web → CSV
  SHEET_CSV_URL: "",

  // Refresh interval (ms). 0 = manual refresh only.
  AUTO_REFRESH_MS: 60000,

  // Branding
  SACCO_NAME: "Ujima SACCO",
  TAGLINE: "Agent Pride · Scout → Guardian → Hunter",

  // Thresholds (match Guardian RANK boundaries from capstone)
  GUARDIAN_AUTO_APPROVE_LIMIT_KES: 15000,
  HUMAN_REVIEW_LIMIT_KES: 50000,
  HUNTER_ESCALATION_SCORE_MIN: 70,
  HUNTER_ESCALATION_SCORE_MAX: 89,

  // Feature flags
  USE_SAMPLE_DATA: true,
};
