/**
 * Google Sheets CSV fetch + parse utilities.
 */

function parseCSV(text) {
  const lines = text.trim().split(/\r?\n/);
  if (lines.length < 2) return [];

  const headers = parseCSVLine(lines[0]).map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));
  const rows = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.every((v) => !v.trim())) continue;

    const row = {};
    headers.forEach((header, idx) => {
      row[header] = values[idx] !== undefined ? values[idx].trim() : "";
    });
    rows.push(normalizeApplication(row));
  }

  return rows;
}

function parseCSVLine(line) {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}

function normalizeApplication(row) {
  const num = (v) => {
    const n = Number(String(v).replace(/[^0-9.-]/g, ""));
    return Number.isFinite(n) ? n : v;
  };

  return {
    ...row,
    loan_amount_kes: num(row.loan_amount_kes),
    monthly_income_kes: num(row.monthly_income_kes),
    dependents: num(row.dependents),
    triage_score: row.triage_score !== "" ? num(row.triage_score) : "",
    risk_flag_count: row.risk_flag_count !== "" ? num(row.risk_flag_count) : "",
    pipeline_stage: row.pipeline_stage || inferStage(row),
  };
}

function inferStage(row) {
  if (row.final_decision && row.final_decision !== "pending_human") return "complete";
  if (row.hunter_status) return "hunter";
  if (row.guardian_status) return "guardian";
  if (row.scout_status) return "scout";
  return "intake";
}

async function fetchApplicationsFromSheet(url) {
  if (!url) return null;

  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) throw new Error(`Sheet fetch failed: ${response.status}`);

  const text = await response.text();
  return parseCSV(text);
}
