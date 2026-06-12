/**
 * Ujima Pride Dashboard — main application logic
 */

let applications = [];
let selectedId = null;
let refreshTimer = null;

document.addEventListener("DOMContentLoaded", init);

async function init() {
  document.getElementById("brand-tagline").textContent = UJIMA_CONFIG.TAGLINE;
  document.getElementById("refresh-btn").addEventListener("click", loadData);

  const searchInput = document.getElementById("search-input");
  const filterStage = document.getElementById("filter-stage");
  if (searchInput) searchInput.addEventListener("input", renderTable);
  if (filterStage) filterStage.addEventListener("change", renderTable);

  await loadData();

  if (UJIMA_CONFIG.AUTO_REFRESH_MS > 0) {
    refreshTimer = setInterval(loadData, UJIMA_CONFIG.AUTO_REFRESH_MS);
  }
}

async function loadData() {
  const pill = document.getElementById("data-source-pill");
  const refreshBtn = document.getElementById("refresh-btn");
  refreshBtn.disabled = true;

  try {
    let data = null;
    const sheetUrl = UJIMA_CONFIG.SHEET_CSV_URL;

    if (sheetUrl && !UJIMA_CONFIG.USE_SAMPLE_DATA) {
      data = await fetchApplicationsFromSheet(sheetUrl);
      pill.textContent = "Live · Google Sheets";
      pill.classList.remove("sample");
    }

    if (!data || data.length === 0) {
      data = SAMPLE_APPLICATIONS;
      pill.textContent = "Sample Data";
      pill.classList.add("sample");
    }

    applications = data.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    updateMetrics();
    updatePipelineCounts();
    renderTable();
    renderActivityFeed();

    if (selectedId) {
      const app = applications.find((a) => a.application_id === selectedId);
      if (app) renderDetail(app);
    }
  } catch (err) {
    console.error(err);
    applications = SAMPLE_APPLICATIONS;
    pill.textContent = "Fallback Sample";
    pill.classList.add("sample");
    renderTable();
  } finally {
    refreshBtn.disabled = false;
  }
}

function updateMetrics() {
  const today = new Date().toISOString().slice(0, 10);
  const todayApps = applications.filter((a) => (a.timestamp || "").startsWith(today));

  const vendorApps = applications.filter((a) =>
    (a.occupation || "").toLowerCase().includes("vendor") ||
    (a.occupation || "").toLowerCase().includes("trader")
  );
  const vendorApproved = vendorApps.filter((a) => a.final_decision === "approved").length;
  const vendorRate = vendorApps.length
    ? Math.round((vendorApproved / vendorApps.length) * 100)
    : 0;

  const autoApproved = applications.filter(
    (a) => a.guardian_decision === "auto_approve" || a.final_decision_by === "Guardian Agent"
  ).length;

  const escalated = applications.filter((a) => a.pipeline_stage === "hunter").length;

  setText("metric-total", todayApps.length || applications.length);
  setText("metric-total-sub", `${applications.length} total in pipeline`);
  setText("metric-vendor", `${vendorRate}%`);
  setText("metric-auto", autoApproved);
  setText("metric-hunter", escalated);
}

function updatePipelineCounts() {
  const stages = { intake: 0, scout: 0, guardian: 0, hunter: 0, complete: 0 };
  applications.forEach((a) => {
    const stage = a.pipeline_stage || "intake";
    if (stages[stage] !== undefined) stages[stage]++;
  });

  Object.entries(stages).forEach(([stage, count]) => {
    const el = document.getElementById(`count-${stage}`);
    if (el) el.textContent = count;
  });
}

function getFilteredApplications() {
  const query = (document.getElementById("search-input")?.value || "").toLowerCase();
  const stageFilter = document.getElementById("filter-stage")?.value || "";

  return applications.filter((a) => {
    const matchesQuery =
      !query ||
      [a.client_name, a.occupation, a.county, a.application_id, a.loan_purpose]
        .join(" ")
        .toLowerCase()
        .includes(query);

    const matchesStage = !stageFilter || a.pipeline_stage === stageFilter;
    return matchesQuery && matchesStage;
  });
}

function renderTable() {
  const tbody = document.getElementById("applications-body");
  if (!tbody) return;

  const filtered = getFilteredApplications();

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" class="loading-cell">No applications match your filters.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map((app) => {
      const selected = app.application_id === selectedId ? "selected" : "";
      return `
        <tr data-id="${esc(app.application_id)}" class="${selected}">
          <td><code>${esc(app.application_id)}</code></td>
          <td><strong>${esc(app.client_name)}</strong><br><small>${esc(app.county)}</small></td>
          <td>${esc(app.occupation)}</td>
          <td>${formatKES(app.loan_amount_kes)}</td>
          <td>${stageBadge(app.pipeline_stage)}</td>
          <td>${agentDot(app.scout_status)}</td>
          <td>${agentDot(app.guardian_status || "pending")}</td>
          <td>${agentDot(app.hunter_status || (app.pipeline_stage === "hunter" ? "active" : "pending"))}</td>
          <td>${decisionBadge(app.final_decision)}</td>
        </tr>`;
    })
    .join("");

  tbody.querySelectorAll("tr[data-id]").forEach((row) => {
    row.addEventListener("click", () => {
      selectedId = row.dataset.id;
      tbody.querySelectorAll("tr").forEach((r) => r.classList.remove("selected"));
      row.classList.add("selected");
      const app = applications.find((a) => a.application_id === selectedId);
      if (app) renderDetail(app);
    });
  });
}

function renderDetail(app) {
  const empty = document.getElementById("detail-empty");
  const content = document.getElementById("detail-content");
  if (!empty || !content) return;

  empty.classList.add("hidden");
  content.classList.remove("hidden");

  content.innerHTML = `
    <div class="detail-header">
      <h3>${esc(app.client_name)}</h3>
      <div class="detail-meta">
        <span>${esc(app.application_id)}</span>
        <span>${esc(app.county)}</span>
        <span>${formatKES(app.loan_amount_kes)}</span>
        <span>${esc(app.loan_purpose)}</span>
      </div>
    </div>

    <div class="agent-block scout">
      <h4>🔭 Scout Agent · Financial Literacy Coach</h4>
      ${field("Status", app.scout_status || "pending")}
      ${field("Harvest Alignment", app.harvest_alignment || "—")}
      ${field("Stress Signal", app.stress_signal || "N")}
      ${field("Literacy Gap", app.literacy_gap || "None identified")}
      <p>${esc(app.scout_notes || "Awaiting Scout processing via Make.com…")}</p>
    </div>

    <div class="agent-block guardian">
      <h4>🛡️ Guardian Agent · Loan Triage</h4>
      ${field("Status", app.guardian_status || "pending")}
      ${field("Triage Score", app.triage_score !== "" ? `${app.triage_score}/100` : "—")}
      ${field("Risk Flags", app.risk_flags || "None")}
      ${field("Decision", app.guardian_decision || "—")}
      <p>${esc(app.guardian_notes || "Guardian awaits Scout handoff or Form intake.")}</p>
    </div>

    <div class="agent-block hunter">
      <h4>🎯 Hunter Agent · Officer Coordinator</h4>
      ${field("Status", app.hunter_status || "—")}
      ${field("Officer", app.officer_assigned || "Not assigned")}
      ${field("Priority", app.priority || "—")}
      ${field("Final Decision", app.final_decision || "pending")}
      <p>${esc(app.briefing_packet || "No briefing packet yet — triggered when Guardian escalates.")}</p>
    </div>
  `;
}

function renderActivityFeed() {
  const feed = document.getElementById("activity-feed");
  if (!feed) return;

  const events = [];

  applications.forEach((app) => {
    if (app.scout_updated) {
      events.push({
        time: app.scout_updated,
        agent: "scout",
        text: `<strong>Scout</strong> processed ${esc(app.client_name)} — ${esc(app.scout_status)}${app.stress_signal === "Y" ? " · stress signal sent to Guardian" : ""}`,
      });
    }
    if (app.guardian_updated) {
      events.push({
        time: app.guardian_updated,
        agent: "guardian",
        text: `<strong>Guardian</strong> triaged ${esc(app.client_name)} — ${esc(app.guardian_decision || app.guardian_status)} (score: ${app.triage_score || "—"})`,
      });
    }
    if (app.hunter_updated) {
      events.push({
        time: app.hunter_updated,
        agent: "hunter",
        text: `<strong>Hunter</strong> prepared briefing for ${esc(app.client_name)} → ${esc(app.officer_assigned || "officer pending")}`,
      });
    }
  });

  events.sort((a, b) => new Date(b.time) - new Date(a.time));

  feed.innerHTML = events
    .slice(0, 12)
    .map(
      (e) => `
      <li class="activity-item ${e.agent}">
        <span class="activity-time">${formatTime(e.time)}</span>
        <span class="activity-text">${e.text}</span>
      </li>`
    )
    .join("");
}

function field(label, value) {
  return `<div class="field-row"><span class="field-label">${label}</span><span class="field-value">${esc(String(value))}</span></div>`;
}

function stageBadge(stage) {
  const labels = {
    intake: "Intake",
    scout: "Scout",
    guardian: "Guardian",
    hunter: "Hunter",
    complete: "Complete",
  };
  return `<span class="badge badge-${stage || "intake"}">${labels[stage] || stage}</span>`;
}

function decisionBadge(decision) {
  if (!decision) return `<span class="badge badge-review">Pending</span>`;
  const cls =
    decision === "approved" ? "approved" : decision === "denied" ? "denied" : "review";
  return `<span class="badge badge-${cls}">${decision.replace(/_/g, " ")}</span>`;
}

function agentDot(status) {
  if (!status || status === "pending") return `<span class="agent-dot pending" title="Pending"></span>`;
  if (["complete", "approved", "briefing_ready", "officer_assigned"].includes(status)) {
    return `<span class="agent-dot done" title="${esc(status)}"></span>`;
  }
  if (["active", "escalated", "in_progress"].includes(status) || status === "escalated") {
    return `<span class="agent-dot active" title="${esc(status)}"></span>`;
  }
  return `<span class="agent-dot done" title="${esc(status)}"></span>`;
}

function formatKES(amount) {
  if (amount === "" || amount === undefined) return "—";
  return `KES ${Number(amount).toLocaleString()}`;
}

function formatTime(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleTimeString("en-KE", { hour: "2-digit", minute: "2-digit" });
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function esc(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
