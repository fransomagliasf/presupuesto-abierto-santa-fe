const DATA_FILES = [
  "data/processed/gastos_por_objeto_2026-01-31.csv", "data/processed/gastos_por_objeto_2026-02-28.csv", "data/processed/gastos_por_objeto_2026-03-31.csv",
  "data/processed/gastos_por_objeto_2026-04-30.csv", "data/processed/gastos_por_objeto_2026-05-31.csv", "data/processed/gastos_por_objeto_2026-06-30.csv",
  "data/processed/gastos_por_objeto_2026-07-31.csv", "data/processed/gastos_por_objeto_2026-08-31.csv", "data/processed/gastos_por_objeto_2026-09-30.csv",
  "data/processed/gastos_por_objeto_2026-10-31.csv", "data/processed/gastos_por_objeto_2026-11-30.csv",
];
const RESOURCE_DATA_FILES = [
  "data/processed/recursos_por_rubro_2026-01-31.csv", "data/processed/recursos_por_rubro_2026-02-28.csv", "data/processed/recursos_por_rubro_2026-03-31.csv",
  "data/processed/recursos_por_rubro_2026-04-30.csv", "data/processed/recursos_por_rubro_2026-05-31.csv", "data/processed/recursos_por_rubro_2026-06-30.csv",
  "data/processed/recursos_por_rubro_2026-07-31.csv", "data/processed/recursos_por_rubro_2026-08-31.csv", "data/processed/recursos_por_rubro_2026-09-30.csv",
  "data/processed/recursos_por_rubro_2026-10-31.csv", "data/processed/recursos_por_rubro_2026-11-30.csv",
];
const FUND_DATA_FILES = [
  "data/processed/fondos_especiales_2026-01-31.csv", "data/processed/fondos_especiales_2026-02-28.csv", "data/processed/fondos_especiales_2026-03-31.csv",
  "data/processed/fondos_especiales_2026-04-30.csv", "data/processed/fondos_especiales_2026-05-31.csv", "data/processed/fondos_especiales_2026-06-30.csv",
  "data/processed/fondos_especiales_2026-07-31.csv", "data/processed/fondos_especiales_2026-08-31.csv", "data/processed/fondos_especiales_2026-09-30.csv",
  "data/processed/fondos_especiales_2026-10-31.csv", "data/processed/fondos_especiales_2026-11-30.csv",
];
const DESCRIPTION_DATA_FILE = "data/processed/presupuesto_descripciones_2026.json";
const BUDGET_FUNCTION_DATA_FILE = "data/processed/presupuesto_finalidad_funcion_2019_2027.csv";
const PROJECT_BUDGET_DATA_FILE = "data/processed/proyecto_presupuesto_2027.json";
const CLOSING_BUDGET_DATA_FILE = "data/processed/credito_vigente_cierres_2020_2026.json";
const BUDGET_CLASSIFICATION_DATA_FILE = "data/processed/presupuesto_clasificaciones_2020_2027.json";
const BUDGET_PROJECT_YEAR = "2027";
const $ = (selector) => document.querySelector(selector);
const currency = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
const exactCurrency = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const dateFormat = new Intl.DateTimeFormat("es-AR", { month: "short", year: "numeric", timeZone: "UTC" });
const updateDateFormat = new Intl.DateTimeFormat("es-AR", { month: "long", year: "numeric", timeZone: "UTC" });
let data = [], selectedPeriods = new Set(), selectedPrograms = new Set(), expandedSecretaries = new Set(), activeChart = "bar", showBarValues = true, bridgeFocusPeriod = null, budgetChart = null, budgetSizeChart = null, rankingExecutionChart = null, rankingFundingChart = null, contributionChart = null, tableSort = { key: "name", direction: "asc" };
let resourceData = [], resourceSelectedPeriods = new Set(), resourceSelectedMajors = new Set(), resourceSelectedDetails = new Set(), resourceExpandedMajors = new Set(), resourceActiveChart = "collection", resourceGrowthDimension = "major", resourceShowValues = true, resourceChart = null, resourceGrowthChart = null, resourceOriginChart = null, resourceConcentrationChart = null;
let fundData = [], fundSelectedPeriods = new Set(), fundExpandedOrigins = new Set(), fundActiveChart = "flow", fundRankingMetric = "perceived", fundShowValues = true, fundChart = null, fundOriginChart = null;
let financingCompositionChart = null, financingExecutionChart = null;
let descriptionData = { source: "Presupuesto 2026 de la Municipalidad de Santa Fe", policies: [], programs: [] };
let budgetFunctionData = [], selectedBudgetFunction = "310", selectedBudgetTableFinality = "", budgetYearsChart = null, budgetFunctionChart = null, budgetCompositionChart = null, budgetTableExpanded = false, budgetTableSort = { key: BUDGET_PROJECT_YEAR, direction: "desc" };
let projectBudgetData = { meta: {}, programas: [], recursos: [], objetos_gasto: [], fuentes_financiamiento: [] };
let closingBudgetData = { meta: {}, cierres: [] }, budgetEarlierYearsExpanded = false;
let budgetClassificationData = { meta: {}, totales: [], objeto_gasto: [], caracter_economico: [] }, budgetCompositionView = "object", selectedBudgetEconomicConcept = "2121000", budgetEconomicChart = null, budgetEconomicSort = { key: BUDGET_PROJECT_YEAR, direction: "desc" };
let budgetSecretaryView = "bars", selectedBudgetSecretaryYear = BUDGET_PROJECT_YEAR, budgetSecretaryTableExpanded = false, budgetSecretarySort = { key: BUDGET_PROJECT_YEAR, direction: "desc" };
const TABLE_PAGE_SIZE = 5;
let expenseTablePage = 1, resourceTablePage = 1, fundTablePage = 1, guideTablePage = 1, guideExpandedSecretaries = new Set(), activeDownloadView = "expenses";
let heatmapExpanded = false;

function parseCSV(text) {
  const records = []; let record = [], field = "", quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index], next = text[index + 1];
    if (char === '"' && quoted && next === '"') { field += '"'; index += 1; }
    else if (char === '"') quoted = !quoted;
    else if (char === "," && !quoted) { record.push(field); field = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) { if (char === "\r" && next === "\n") index += 1; record.push(field); if (record.some(Boolean)) records.push(record); record = []; field = ""; }
    else field += char;
  }
  record.push(field); if (record.some(Boolean)) records.push(record);
  const [columns, ...rows] = records;
  return rows.map((row) => Object.fromEntries(columns.map((column, index) => [column, row[index] ?? ""])));
}
function cents(row, field) { return Number(row[field] || 0); }
function date(row) { const [day, month, year] = row.fecha_corte.split("/"); return new Date(Date.UTC(year, month - 1, day)); }
function labelPeriod(value) { return dateFormat.format(date({ fecha_corte: value })); }
function unique(values) { return [...new Set(values)].sort((a, b) => a.localeCompare(b, "es")); }
function escapeHtml(value) { return String(value).replace(/[&<>"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[char]); }
function normalizeDescriptionKey(value) { return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
function projectExpenseAmount(jurisdiction = $("#jurisdiction-filter")?.value || "", programNames = null) {
  if ($("#source-filter")?.value || $("#object-filter")?.value) return null;
  let rows = projectBudgetData.programas;
  if (jurisdiction) rows = rows.filter((row) => row.jurisdiccion_nombre === jurisdiction);
  if (programNames) {
    const keys = new Set([...programNames].map(normalizeDescriptionKey));
    rows = rows.filter((row) => keys.has(normalizeDescriptionKey(row.programa_nombre)));
  } else if (jurisdiction) {
    const available = programsForSelectedJurisdiction();
    if (selectedPrograms.size !== available.length) {
      const keys = new Set([...selectedPrograms].map(normalizeDescriptionKey));
      rows = rows.filter((row) => keys.has(normalizeDescriptionKey(row.programa_nombre)));
    }
  }
  if (!rows.length && (jurisdiction || programNames)) return null;
  return rows.reduce((total, row) => total + Number(row.monto_centavos || 0), 0);
}
function projectResourceRows() {
  const majorCodes = new Set(resourceData.filter((row) => resourceSelectedMajors.has(row.rubro_mayor_nombre)).map((row) => row.rubro_mayor_codigo));
  const detailCodes = new Set(resourceData.filter((row) => resourceSelectedDetails.has(row.rubro_nombre)).map((row) => row.rubro_codigo));
  return projectBudgetData.recursos.filter((row) => (!majorCodes.size || majorCodes.has(row.rubro_mayor_codigo)) && (!detailCodes.size || detailCodes.has(row.rubro_codigo)));
}
function projectResourceAmount() { const rows = projectResourceRows(); return rows.length || (!resourceSelectedMajors.size && !resourceSelectedDetails.size) ? rows.reduce((total, row) => total + Number(row.monto_centavos || 0), 0) : null; }
function projectResourceAmountForCodes(codes) {
  const codeSet = new Set(codes), rows = projectBudgetData.recursos.filter((row) => codeSet.has(row.rubro_codigo));
  return rows.length ? rows.reduce((total, row) => total + Number(row.monto_centavos || 0), 0) : null;
}
function policyDescription(jurisdiction) { return descriptionData.policies.find((item) => normalizeDescriptionKey(item.name) === normalizeDescriptionKey(jurisdiction)) || null; }
function programDescription(jurisdiction, code) { const shortCode = String(code || "").split(".")[0].padStart(2, "0"); return descriptionData.programs.find((item) => normalizeDescriptionKey(item.jurisdiction) === normalizeDescriptionKey(jurisdiction) && item.code === shortCode) || null; }
function descriptionPages(pages) { if (!pages?.length) return ""; const sorted = [...new Set(pages)].sort((a, b) => a - b); return sorted.length === 1 ? `página ${sorted[0]}` : `páginas ${sorted[0]}–${sorted.at(-1)}`; }
function descriptionBodyHtml(paragraphs) { let html = "", bullets = []; const flushBullets = () => { if (!bullets.length) return; html += `<ul>${bullets.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`; bullets = []; }; (paragraphs || []).forEach((paragraph) => { if (paragraph.startsWith("*")) bullets.push(paragraph.replace(/^\*\s*/, "")); else { flushBullets(); html += `<p>${escapeHtml(paragraph)}</p>`; } }); flushBullets(); return html; }
function openDescriptionDialog(item, displayName, kind) { if (!item) return; $("#description-dialog-kind").textContent = kind; $("#description-dialog-title").textContent = displayName; $("#description-dialog-context").textContent = kind === "Descripción del programa" ? `Programa de ${item.jurisdiction}` : "Objetivos y líneas de acción institucionales para 2026"; $("#description-dialog-body").innerHTML = descriptionBodyHtml(item.paragraphs); $("#description-dialog-source").textContent = `Fuente: ${descriptionData.source} · ${descriptionPages(item.pages)}.`; $("#description-dialog").showModal(); }
function formatCents(value) { return currency.format(value / 100); }
function formatExactCents(value) { return exactCurrency.format(value / 100); }
function formatAxisAmount(value) { const pesos = Math.abs(value) / 100, sign = value < 0 ? "−" : ""; if (pesos >= 1e9) return `${sign}$ ${(pesos / 1e9).toLocaleString("es-AR", { maximumFractionDigits: 1 })} mil M`; if (pesos >= 1e6) return `${sign}$ ${(pesos / 1e6).toLocaleString("es-AR", { maximumFractionDigits: 1 })} M`; return `${sign}${currency.format(pesos)}`; }
function niceStep(value) { if (!value || value <= 0) return 1; const magnitude = 10 ** Math.floor(Math.log10(value)), fraction = value / magnitude, rounded = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10; return rounded * magnitude; }
function sum(rows, field) { return rows.reduce((total, row) => total + cents(row, field), 0); }
function executionPercent(accrued, current) { return current > 0 ? accrued / current * 100 : null; }
function formatPercent(value) { return value === null ? "—" : `${value.toLocaleString("es-AR", { maximumFractionDigits: 1 })}%`; }
function formatBillions(value) { return `${value < 0 ? "−" : ""}$ ${(Math.abs(value) / 100000000000).toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} mil M`; }
function signedVariation(value, base) {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  const percentage = base ? Math.abs(value / base * 100) : null;
  return `${sign}${formatCents(Math.abs(value))}${percentage === null ? "" : ` (${sign}${formatPercent(percentage)})`}`;
}
function populateSelect(id, values, label) { $(id).innerHTML = `<option value="">${label}</option>${values.map((v) => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join("")}`; }
function populateSelectOptions(id, options, label) { $(id).innerHTML = `<option value="">${label}</option>${options.map((option) => `<option value="${escapeHtml(option.value)}">${escapeHtml(option.label)}</option>`).join("")}`; }
function selectedOptionText(selector, fallback) { const select = $(selector); return select.value ? select.selectedOptions[0]?.textContent || fallback : fallback; }
function setFilterEnabled(id, enabled) { const select = $(id); select.disabled = !enabled; select.closest(".filter-step")?.classList.toggle("is-disabled", !enabled); }
function updatedLabel(period) { return period ? `Actualizado a ${updateDateFormat.format(date({ fecha_corte: period }))}` : "Sin datos disponibles"; }
function paginate(items, requestedPage, pageSize = TABLE_PAGE_SIZE) { const pages = Math.max(1, Math.ceil(items.length / pageSize)), page = Math.min(Math.max(1, requestedPage), pages), start = (page - 1) * pageSize; return { items: items.slice(start, start + pageSize), page, pages, start, pageSize }; }
function renderPagination(selector, state, type, total) {
  if (!total) { $(selector).innerHTML = ""; return; }
  const pageButtons = state.pages > 1 ? Array.from({ length: state.pages }, (_, index) => `<button type="button" class="${index + 1 === state.page ? "active" : ""}" data-pagination="${type}" data-page="${index + 1}" aria-label="Página ${index + 1}" aria-current="${index + 1 === state.page ? "page" : "false"}">${index + 1}</button>`).join("") : "";
  $(selector).innerHTML = `<span>${state.start + 1}–${Math.min(state.start + state.pageSize, total)} de ${total}</span>${state.pages > 1 ? `<button type="button" data-pagination="${type}" data-page="${state.page - 1}" ${state.page === 1 ? "disabled" : ""} aria-label="Página anterior">‹</button>${pageButtons}<button type="button" data-pagination="${type}" data-page="${state.page + 1}" ${state.page === state.pages ? "disabled" : ""} aria-label="Página siguiente">›</button>` : ""}`;
}
function periods() { return unique(data.map((row) => row.fecha_corte)).sort((a, b) => date({ fecha_corte: a }) - date({ fecha_corte: b })); }
function periodYearMarkup(year, yearPeriods, yearAttribute, periodAttribute) {
  return `<section class="period-year"><div class="period-year-heading"><button class="period-year-expander" type="button" data-period-year-toggle aria-expanded="false"><span aria-hidden="true">›</span><strong>${year}</strong><small>${yearPeriods.length} meses cargados</small></button><button class="small-action" type="button" ${yearAttribute}="${year}">Todo el año</button></div><div class="month-list" hidden>${yearPeriods.map((period) => `<button type="button" class="month-option active" ${periodAttribute}="${period}" aria-pressed="true">${escapeHtml(labelPeriod(period).split(" ")[0])}</button>`).join("")}</div></section>`;
}

function fillFilters() {
  selectedPeriods = new Set(periods());
  const byYear = new Map();
  periods().forEach((period) => { const year = period.split("/")[2]; byYear.set(year, [...(byYear.get(year) || []), period]); });
  $("#period-filter").innerHTML = [...byYear.entries()].map(([year, yearPeriods]) => periodYearMarkup(year, yearPeriods, "data-year", "data-period")).join("");
  populateSelect("#jurisdiction-filter", unique(data.map((r) => r.jurisdiccion_nombre)), "Todas las secretarías");
  fillExpenseDependentFilters();
}
function programsForSelectedJurisdiction() { const jurisdiction = $("#jurisdiction-filter").value, programs = new Map(); data.filter((row) => row.jurisdiccion_nombre === jurisdiction).forEach((row) => programs.set(row.programa_codigo, row.programa_nombre)); return [...programs.entries()].sort(([codeA], [codeB]) => codeA.localeCompare(codeB, "es", { numeric: true })).map(([, name]) => name); }
function expenseRowsForDependentFilters() {
  const jurisdiction = $("#jurisdiction-filter").value;
  if (!jurisdiction) return data;
  return data.filter((row) => row.jurisdiccion_nombre === jurisdiction && selectedPrograms.has(row.programa_nombre));
}
function fillExpenseObjectFilter() {
  const previous = $("#object-filter").value, source = $("#source-filter").value;
  const rows = source ? expenseRowsForDependentFilters().filter((row) => row.fuente_financiamiento_nombre === source) : [];
  const options = [...new Map(rows.map((row) => [row.objeto_gasto_codigo, { value: row.objeto_gasto_codigo, label: row.objeto_gasto_nombre }])).values()].sort((a, b) => a.label.localeCompare(b.label, "es"));
  populateSelectOptions("#object-filter", options, source ? "Todos los objetos" : "Seleccioná una fuente primero");
  if (options.some((option) => option.value === previous)) $("#object-filter").value = previous;
  syncExpenseFilterState();
}
function fillExpenseDependentFilters() {
  const previous = $("#source-filter").value;
  const ready = Boolean($("#jurisdiction-filter").value) && selectedPrograms.size > 0;
  const options = ready ? unique(expenseRowsForDependentFilters().map((row) => row.fuente_financiamiento_nombre)) : [];
  populateSelect("#source-filter", options, ready ? "Todas las fuentes" : "Seleccioná una secretaría primero");
  if (options.includes(previous)) $("#source-filter").value = previous;
  fillExpenseObjectFilter();
}
function syncExpenseFilterState() {
  const hasJurisdiction = Boolean($("#jurisdiction-filter").value), hasPrograms = hasJurisdiction && selectedPrograms.size > 0;
  setFilterEnabled("#source-filter", hasPrograms);
  setFilterEnabled("#object-filter", hasPrograms && Boolean($("#source-filter").value));
}
function renderProgramChips() {
  const panel = $("#program-panel"), programs = programsForSelectedJurisdiction(), jurisdiction = $("#jurisdiction-filter").value, jurisdictionInfo = policyDescription(jurisdiction), jurisdictionButton = $("#jurisdiction-description-button");
  jurisdictionButton.hidden = !jurisdictionInfo; if (jurisdictionInfo) jurisdictionButton.dataset.descriptionJurisdiction = jurisdiction; else delete jurisdictionButton.dataset.descriptionJurisdiction;
  panel.hidden = !programs.length;
  if (!programs.length) return;
  $("#program-title").textContent = `Programas de ${jurisdiction}`;
  $("#program-filter").innerHTML = programs.map((program) => { const row = data.find((item) => item.jurisdiccion_nombre === jurisdiction && item.programa_nombre === program), info = programDescription(jurisdiction, row?.programa_codigo); return `<div class="program-option"><label><input type="checkbox" data-program="${escapeHtml(program)}" ${selectedPrograms.has(program) ? "checked" : ""}><span>${escapeHtml(program)}</span></label><div class="program-option-actions">${info ? `<button class="description-trigger description-trigger-compact" type="button" data-description-jurisdiction="${escapeHtml(jurisdiction)}" data-description-program="${escapeHtml(row.programa_codigo)}" data-description-name="${escapeHtml(program)}" aria-label="Información sobre ${escapeHtml(program)}"><span aria-hidden="true">i</span></button>` : ""}<button class="only-program" type="button" data-only-program="${escapeHtml(program)}">Únicamente</button></div></div>`; }).join("");
}
function filteredRows(includeAllPeriods = false) {
  const jurisdiction = $("#jurisdiction-filter").value, source = $("#source-filter").value, object = $("#object-filter").value;
  return data.filter((row) => (includeAllPeriods || selectedPeriods.has(row.fecha_corte)) && (!jurisdiction || row.jurisdiccion_nombre === jurisdiction) && (!jurisdiction || selectedPrograms.has(row.programa_nombre)) && (!source || row.fuente_financiamiento_nombre === source) && (!object || row.objeto_gasto_codigo === object));
}
function aggregatePeriods(rows) {
  const byPeriod = new Map();
  rows.forEach((row) => { const values = byPeriod.get(row.fecha_corte) || { period: row.fecha_corte, approved: 0, current: 0, accrued: 0 }; values.approved += cents(row, "credito_aprobado_centavos"); values.current += cents(row, "credito_vigente_centavos"); values.accrued += cents(row, "devengado_centavos"); byPeriod.set(row.fecha_corte, values); });
  return [...byPeriod.values()].sort((a, b) => date({ fecha_corte: a.period }) - date({ fecha_corte: b.period }));
}
function selectedPeriodSequence() { return [...selectedPeriods].sort((a, b) => date({ fecha_corte: a }) - date({ fecha_corte: b })); }
function selectionDetails(latestPeriod, previousPeriod) {
  const jurisdictionSelected = $("#jurisdiction-filter").value;
  const availablePrograms = programsForSelectedJurisdiction();
  const selectedNames = availablePrograms.filter((program) => selectedPrograms.has(program));
  let programs = "Todos los programas";
  if (jurisdictionSelected) {
    if (!selectedNames.length) programs = "Ningún programa";
    else if (selectedNames.length === availablePrograms.length) programs = `Todos (${selectedNames.length})`;
    else if (selectedNames.length <= 2) programs = selectedNames.join("; ");
    else programs = `${selectedNames.slice(0, 2).join("; ")} y ${selectedNames.length - 2} más`;
  }
  return {
    jurisdiction: jurisdictionSelected || "Todas las secretarías",
    programs,
    period: latestPeriod ? labelPeriod(latestPeriod) : "Sin período seleccionado",
    previous: previousPeriod ? labelPeriod(previousPeriod) : "",
    source: $("#source-filter").value,
    object: selectedOptionText("#object-filter", ""),
  };
}
function selectionDescription(latestPeriod, previousPeriod) {
  const details = selectionDetails(latestPeriod, previousPeriod);
  const pieces = [`Secretaría: ${details.jurisdiction}`, `Programas: ${details.programs}`, `Período: ${details.period}`];
  if (details.previous) pieces.push(`Comparación: ${details.previous}`);
  if (details.source) pieces.push(`Fuente: ${details.source}`);
  if (details.object) pieces.push(`Objeto: ${details.object}`);
  return pieces.join(" · ");
}
function renderMetrics(rows, latestPeriod, previousPeriod) {
  const values = totals(rows), approved = values.approved, current = values.current, accrued = values.accrued, available = values.available;
  const execution = executionPercent(accrued, current);
  $("#metric-current").textContent = formatCents(current); $("#metric-available").textContent = formatCents(available);
  const modification = current - approved;
  const currentNote = $("#metric-current-change"); currentNote.classList.remove("positive", "negative"); currentNote.textContent = `Vs. crédito aprobado: ${signedVariation(modification, approved)}`; if (modification !== 0) currentNote.classList.add(modification > 0 ? "positive" : "negative");
  const availableShare = current ? available / current * 100 : null;
  const availableNote = $("#metric-available-change"); availableNote.classList.remove("positive", "negative"); availableNote.textContent = availableShare === null ? "Sin crédito vigente para comparar" : `${formatPercent(availableShare)} del crédito vigente aún sin devengar`;
  $("#metric-execution").textContent = formatPercent(execution);
  const monthNumber = latestPeriod ? Number(latestPeriod.split("/")[1]) : 0;
  const expected = monthNumber ? monthNumber * 100 / 12 : null;
  const executionDifference = execution === null || expected === null ? null : execution - expected;
  const executionNote = $("#metric-execution-benchmark"); executionNote.classList.remove("positive", "negative"); executionNote.textContent = executionDifference === null ? "Sin período" : `${executionDifference >= 0 ? "+" : "−"}${Math.abs(executionDifference).toLocaleString("es-AR", { maximumFractionDigits: 1 })} p.p. frente al ritmo esperado`; if (executionDifference !== null && executionDifference !== 0) executionNote.classList.add(executionDifference > 0 ? "positive" : "negative");
  $("#summary-context").textContent = selectionDescription(latestPeriod, previousPeriod);
}
function renderBudgetSize(rows, latestPeriod) {
  if (budgetSizeChart) { budgetSizeChart.destroy(); budgetSizeChart = null; }
  const canvas = $("#budget-size-chart"), empty = $("#budget-size-empty"), jurisdiction = $("#jurisdiction-filter").value, byProgram = Boolean(jurisdiction), groups = new Map();
  rows.forEach((row) => { const label = byProgram ? row.programa_nombre : row.jurisdiccion_nombre; groups.set(label, (groups.get(label) || 0) + cents(row, "credito_vigente_centavos")); });
  const ranked = [...groups.entries()].map(([label, value]) => ({ label, value })).filter((item) => item.value > 0).sort((a, b) => b.value - a.value), total = ranked.reduce((sumValue, item) => sumValue + item.value, 0), top = ranked.slice(0, 5), otherValue = ranked.slice(5).reduce((sumValue, item) => sumValue + item.value, 0), palette = ["#1264a3", "#008a81", "#7b3fc6", "#e0a71b", "#c45059", "#9aa7b7"], items = [...top, ...(otherValue > 0 ? [{ label: "Otros", value: otherValue }] : [])].map((item, index) => ({ ...item, color: palette[index] }));
  $("#budget-size-context").textContent = latestPeriod ? `${byProgram ? "Programas" : "Secretarías"} · ${labelPeriod(latestPeriod)}` : "Sin período seleccionado";
  $("#budget-size-note").textContent = items.length ? `Cada tramo representa crédito vigente, no ejecución. ${byProgram ? `Se muestran los cinco programas con mayor crédito dentro de ${jurisdiction}; el resto se agrupa como Otros.` : "Se muestran las cinco secretarías con mayor crédito; el resto se agrupa como Otros."}` : "No hay crédito vigente para la selección actual.";
  $("#budget-size-legend").innerHTML = items.map((item) => `<li><i style="background:${item.color}"></i><span>${escapeHtml(item.label)}</span><strong>${formatCents(item.value)}</strong><small>${columnShare(item.value, total)}</small></li>`).join("");
  canvas.hidden = !items.length; empty.hidden = Boolean(items.length); if (!items.length) { empty.textContent = "No hay datos para esta selección."; return; }
  if (typeof Chart === "undefined") { canvas.hidden = true; empty.hidden = false; empty.textContent = "No se pudo cargar la biblioteca de gráficos."; return; }
  budgetSizeChart = new Chart(canvas, { type: "bar", data: { labels: ["Crédito vigente"], datasets: items.map((item) => ({ label: item.label, data: [total ? item.value / total * 100 : 0], rawValue: item.value, backgroundColor: item.color, borderColor: "#fff", borderWidth: 1, borderRadius: 3, barThickness: 42 })) }, options: { indexAxis: "y", responsive: true, maintainAspectRatio: false, interaction: { mode: "nearest", intersect: true }, plugins: { legend: { display: false }, tooltip: { backgroundColor: "#fff", titleColor: "#15233b", bodyColor: "#46556d", borderColor: "#c7d5e2", borderWidth: 1, padding: 11, callbacks: { label: (context) => `${context.dataset.label}: ${formatCents(context.dataset.rawValue)} (${formatPercent(context.parsed.x)})` } } }, scales: { x: { stacked: true, min: 0, max: 100, grid: { color: "#e4e9ef" }, ticks: { stepSize: 20, callback: (value) => `${value}%` } }, y: { stacked: true, display: false } } } });
}
const barValueLabelsPlugin = {
  id: "barValueLabels",
  afterDatasetsDraw(chart) {
    if (!showBarValues || !["bar", "current"].includes(activeChart)) return;
    const meta = chart.getDatasetMeta(0), dataset = chart.data.datasets[0], values = dataset.displayValues || dataset.data, context = chart.ctx;
    context.save(); context.font = "700 11px system-ui, sans-serif"; context.textAlign = "center";
    meta.data.forEach((bar, index) => {
      const value = values[index], label = formatAxisAmount(value), height = 17, halfWidth = context.measureText(label).width / 2 + 5;
      let y = bar.y + (value >= 0 ? -12 : 12); y = Math.max(chart.chartArea.top + height / 2, Math.min(chart.chartArea.bottom - height / 2, y));
      const x = Math.max(chart.chartArea.left + halfWidth, Math.min(chart.chartArea.right - halfWidth, bar.x));
      context.fillStyle = "rgba(255,255,255,.9)"; context.beginPath(); context.roundRect(x - halfWidth, y - height / 2, halfWidth * 2, height, 4); context.fill();
      context.fillStyle = value >= 0 ? "#187347" : "#a93642"; context.textBaseline = "middle"; context.fillText(label, x, y);
    });
    context.restore();
  },
};
const rankingExpectedLinePlugin = {
  id: "rankingExpectedLine",
  afterDatasetsDraw(chart, _args, options) {
    if (!Number.isFinite(options?.value)) return;
    const x = chart.scales.x.getPixelForValue(options.value), context = chart.ctx; context.save(); context.strokeStyle = "#a56f00"; context.lineWidth = 2; context.setLineDash([5, 5]); context.beginPath(); context.moveTo(x, chart.chartArea.top); context.lineTo(x, chart.chartArea.bottom); context.stroke(); context.restore();
  },
};
const rankingGroupDividerPlugin = {
  id: "rankingGroupDivider",
  afterDraw(chart, _args, options) {
    const split = Number(options?.split || 0), bars = chart.getDatasetMeta(0).data;
    if (!split || split >= bars.length) return;
    const y = (bars[split - 1].y + bars[split].y) / 2, context = chart.ctx; context.save(); context.strokeStyle = "#aeb9c6"; context.lineWidth = 1; context.setLineDash([4, 4]); context.beginPath(); context.moveTo(chart.chartArea.left, y); context.lineTo(chart.chartArea.right, y); context.stroke(); context.restore();
  },
};
const rankingPercentLabelsPlugin = {
  id: "rankingPercentLabels",
  afterDatasetsDraw(chart, _args, options) {
    const values = options?.values || [], meta = chart.getDatasetMeta(0), context = chart.ctx; context.save(); context.font = "800 12px system-ui, sans-serif"; context.textBaseline = "middle";
    meta.data.forEach((bar, index) => {
      const label = formatPercent(values[index]), width = context.measureText(label).width + 10, anchor = Math.max(chart.chartArea.left, Math.min(chart.chartArea.right, bar.x));
      let x = anchor - width - 4, fill = "#fff", text = "#173b5d";
      if (bar.x - bar.base >= width + 12) { x = anchor - width - 5; fill = "rgba(12,74,45,.82)"; text = "#fff"; }
      else { x = Math.min(chart.chartArea.right - width, anchor + 5); }
      context.fillStyle = fill; context.beginPath(); context.roundRect(x, bar.y - 10, width, 20, 5); context.fill(); context.fillStyle = text; context.textAlign = "center"; context.fillText(label, x + width / 2, bar.y);
    });
    context.restore();
  },
};
const rankingFundingLabelsPlugin = {
  id: "rankingFundingLabels",
  afterDatasetsDraw(chart, _args, options) {
    const values = options?.values || [], meta = chart.getDatasetMeta(0), context = chart.ctx; context.save(); context.font = "800 12px system-ui, sans-serif"; context.textBaseline = "middle";
    meta.data.forEach((bar, index) => {
      const value = values[index], label = `${value > 0 ? "+" : ""}${formatPercent(value)}`, width = context.measureText(label).width + 12, positive = value >= 0;
      let x = positive ? bar.x + 6 : bar.x - width - 6; x = Math.max(chart.chartArea.left, Math.min(chart.chartArea.right - width, x));
      context.fillStyle = "rgba(255,255,255,.92)"; context.beginPath(); context.roundRect(x, bar.y - 10, width, 20, 5); context.fill(); context.fillStyle = positive ? "#187347" : "#a93642"; context.textAlign = "center"; context.fillText(label, x + width / 2, bar.y);
    });
    context.restore();
  },
};
const mainBarValueLabelsPlugin = {
  id: "mainBarValueLabels",
  afterDatasetsDraw(chart, _args, options) {
    if (!options?.display) return;
    const context = chart.ctx; context.save(); context.font = "700 10px system-ui, sans-serif"; context.textAlign = "center";
    const barDatasets = chart.data.datasets.filter((dataset) => (dataset.type || chart.config.type) === "bar");
    chart.data.datasets.forEach((dataset, datasetIndex) => { if ((dataset.type || chart.config.type) !== "bar") return; const meta = chart.getDatasetMeta(datasetIndex), dense = barDatasets.length === 1 && meta.data.length > 8; let previousBox = null; meta.data.forEach((bar, index) => { const value = Number(dataset.data[index] || 0), label = formatAxisAmount(value), halfWidth = context.measureText(label).width / 2, offset = 6 + (dense && index % 2 ? 15 : 0); let labelY = bar.y + (value >= 0 ? -offset : offset); if (dense && previousBox && Math.abs(previousBox.x - bar.x) < previousBox.halfWidth + halfWidth + 3 && Math.abs(previousBox.y - labelY) < 13) labelY += value >= 0 ? -14 : 14; labelY = value >= 0 ? Math.max(chart.chartArea.top + 11, labelY) : Math.min(chart.chartArea.bottom - 11, labelY); previousBox = { x: bar.x, y: labelY, halfWidth }; context.fillStyle = value >= 0 ? "#155c39" : "#a93642"; context.textBaseline = value >= 0 ? "bottom" : "top"; context.fillText(label, bar.x, labelY); }); });
    context.restore();
  },
};
const financingBarLabelsPlugin = {
  id: "financingBarLabels",
  afterDatasetsDraw(chart) {
    const meta = chart.getDatasetMeta(0), values = chart.data.datasets[0].data, context = chart.ctx;
    context.save(); context.font = "800 13px system-ui, sans-serif"; context.textBaseline = "middle";
    meta.data.forEach((bar, index) => { const label = formatPercent(values[index]), width = context.measureText(label).width, outside = chart.chartArea.right - bar.x > width + 14; context.fillStyle = outside ? "#173b5d" : "#fff"; context.textAlign = outside ? "left" : "right"; context.fillText(label, bar.x + (outside ? 8 : -8), bar.y); });
    context.restore();
  },
};
const resourceGrowthLabelsPlugin = {
  id: "resourceGrowthLabels",
  afterDatasetsDraw(chart) {
    const dataset = chart.data.datasets[0], meta = chart.getDatasetMeta(0), context = chart.ctx;
    context.save(); context.font = "700 11px system-ui, sans-serif"; context.textBaseline = "middle";
    meta.data.forEach((bar, index) => { const value = dataset.data[index], label = `${formatBillions(value)} (${formatPercent(dataset.shares[index])})`; context.fillStyle = value >= 0 ? "#187347" : "#a93642"; context.textAlign = value >= 0 ? "left" : "right"; context.fillText(label, bar.x + (value >= 0 ? 8 : -8), bar.y); });
    context.restore();
  },
};
const contributionValueLabelsPlugin = {
  id: "contributionValueLabels",
  afterDatasetsDraw(chart) {
    const dataset = chart.data.datasets[0], meta = chart.getDatasetMeta(0), context = chart.ctx;
    context.save(); context.font = "700 11px system-ui, sans-serif"; context.textBaseline = "middle";
    meta.data.forEach((bar, index) => { const value = dataset.data[index]; context.fillStyle = value >= 0 ? "#187347" : "#a93642"; context.textAlign = value >= 0 ? "left" : "right"; context.fillText(`${value > 0 ? "+" : ""}${formatAxisAmount(value)}`, bar.x + (value >= 0 ? 8 : -8), bar.y); });
    context.restore();
  },
};
function monthlyModificationBreakdown(period, previousPeriod, rows) {
  const aggregate = (targetPeriod) => { const groups = new Map(); if (!targetPeriod) return groups; rows.filter((row) => row.fecha_corte === targetPeriod).forEach((row) => { const values = groups.get(row.jurisdiccion_nombre) || { approved: 0, current: 0 }; values.approved += cents(row, "credito_aprobado_centavos"); values.current += cents(row, "credito_vigente_centavos"); groups.set(row.jurisdiccion_nombre, values); }); return new Map([...groups].map(([label, values]) => [label, values.current - values.approved])); };
  const current = aggregate(period), previous = aggregate(previousPeriod), labels = new Set([...current.keys(), ...previous.keys()]);
  const items = [...labels].map((label) => ({ label, value: (current.get(label) || 0) - (previous.get(label) || 0) })).filter((item) => item.value !== 0).sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
  const grossTotal = items.reduce((total, item) => total + Math.abs(item.value), 0);
  return { grossTotal, items: items.map((item) => ({ ...item, share: grossTotal ? Math.abs(item.value) / grossTotal * 100 : null })) };
}
function monthlyProgramModificationHighlights(period, previousPeriod, rows) {
  const aggregate = (targetPeriod) => {
    const groups = new Map(); if (!targetPeriod) return groups;
    rows.filter((row) => row.fecha_corte === targetPeriod).forEach((row) => { const key = `${row.jurisdiccion_nombre}\u0000${row.programa_nombre}`, item = groups.get(key) || { secretary: row.jurisdiccion_nombre, program: row.programa_nombre, approved: 0, current: 0 }; item.approved += cents(row, "credito_aprobado_centavos"); item.current += cents(row, "credito_vigente_centavos"); groups.set(key, item); });
    return new Map([...groups].map(([key, item]) => [key, { ...item, modification: item.current - item.approved }]));
  };
  const current = aggregate(period), previous = aggregate(previousPeriod), keys = new Set([...current.keys(), ...previous.keys()]);
  const items = [...keys].map((key) => { const currentItem = current.get(key), previousItem = previous.get(key), reference = currentItem || previousItem; return { secretary: reference.secretary, program: reference.program, value: (currentItem?.modification || 0) - (previousItem?.modification || 0) }; }).filter((item) => item.value !== 0);
  const positives = items.filter((item) => item.value > 0).sort((a, b) => b.value - a.value), negatives = items.filter((item) => item.value < 0).sort((a, b) => a.value - b.value);
  const positive = positives[0] || null, negative = negatives[0] || [...positives].reverse().find((item) => item !== positive) || positive || null;
  return { positive, negative, negativeFallback: !negatives.length && Boolean(negative) };
}
function renderBridgeExplanation(items, focusIndex) {
  const item = items[focusIndex], previousButton = $("#bridge-previous"), nextButton = $("#bridge-next");
  if (!item) { $("#bridge-explanation-title").textContent = "Breve explicación"; $("#bridge-explanation-period").textContent = "Sin período"; $("#bridge-explanation-summary").textContent = "No hay información para los filtros seleccionados."; $("#bridge-explanation-leaders").innerHTML = ""; $("#bridge-program-highlights").innerHTML = ""; previousButton.disabled = true; nextButton.disabled = true; return; }
  const sign = item.change > 0 ? "+" : item.change < 0 ? "−" : "";
  $("#bridge-explanation-title").textContent = `Breve explicación · ${labelPeriod(item.period)}`;
  $("#bridge-explanation-period").textContent = `Movimiento neto: ${sign}${formatCents(Math.abs(item.change))}`;
  $("#bridge-explanation-summary").textContent = `Durante el mes hubo movimientos por ${formatCents(item.breakdown.grossTotal)} entre aumentos y reducciones. La modificación acumulada llegó a ${item.end >= 0 ? "+" : "−"}${formatCents(Math.abs(item.end))}.`;
  $("#bridge-explanation-leaders").innerHTML = item.leaders.length ? item.leaders.map((leader) => `<li><strong>${escapeHtml(leader.label)}</strong><small class="${leader.value >= 0 ? "positive" : "negative"}">${leader.value >= 0 ? "+" : "−"}${formatCents(Math.abs(leader.value))} · ${formatPercent(leader.share)} del movimiento mensual</small></li>`).join("") : "<li>Sin modificaciones registradas.</li>";
  const highlights = item.programHighlights, programRows = [];
  if (highlights.positive) programRows.push({ label: "Mayor aumento", ...highlights.positive });
  if (highlights.negative) programRows.push({ label: highlights.negativeFallback ? "Menor aumento (sin reducciones)" : "Mayor reducción", ...highlights.negative });
  $("#bridge-program-highlights").innerHTML = programRows.length ? programRows.map((program) => `<li><span>${escapeHtml(program.label)}</span><strong>${escapeHtml(program.program)}</strong><small>${escapeHtml(program.secretary)}</small><b class="${program.value >= 0 ? "positive" : "negative"}">${program.value >= 0 ? "+" : "−"}${formatCents(Math.abs(program.value))}</b></li>`).join("") : "<li>Sin modificaciones por programa.</li>";
  previousButton.disabled = focusIndex <= 0; nextButton.disabled = focusIndex >= items.length - 1;
}
function renderChart(rows) {
  const periodValues = aggregatePeriods(rows), allRows = filteredRows(true), comparisonValues = aggregatePeriods(allRows), latestSelectedPeriod = periodValues.at(-1)?.period;
  const values = periodValues.map((value) => ({ ...value, execution: executionPercent(value.accrued, value.current), expected: Number(value.period.split("/")[1]) * 100 / 12 })), canvas = $("#budget-chart"), empty = $("#chart-empty");
  $(".bridge-layout").classList.toggle("bridge-line-mode", activeChart !== "bar"); $(".bridge-explanation").hidden = activeChart !== "bar";
  $("#bar-value-control").hidden = activeChart === "line";
  empty.hidden = Boolean(values.length); canvas.hidden = !values.length;
  if (budgetChart) { budgetChart.destroy(); budgetChart = null; }
  if (!values.length) { renderBridgeExplanation([], -1); return; }
  if (typeof Chart === "undefined") { canvas.hidden = true; empty.hidden = false; empty.textContent = "No se pudo cargar la biblioteca de gráficos."; return; }
  empty.textContent = "No hay datos para esta combinación de filtros.";
  let labels = values.map((value) => labelPeriod(value.period)), datasets, yOptions, bridgeItems = [];
  const projectExpense = projectExpenseAmount(), hasProjectExpense = activeChart === "current" && projectExpense !== null;
  if (activeChart === "line") {
    const maximum = Math.max(100, Math.ceil(Math.max(...values.flatMap((value) => [value.execution || 0, value.expected])) / 25) * 25);
    datasets = [
      { id: "execution", label: "Ejecución real", data: values.map((value) => value.execution), borderColor: "#7b3fc6", backgroundColor: "#7b3fc6", pointBackgroundColor: "#7b3fc6", pointRadius: 4, pointHoverRadius: 6, borderWidth: 3, tension: .28 },
      { id: "expected", label: "Ritmo esperado", data: values.map((value) => value.expected), borderColor: "#d59a13", backgroundColor: "#d59a13", pointBackgroundColor: "#fff", pointBorderColor: "#d59a13", pointBorderWidth: 2, pointRadius: 4, borderWidth: 2, borderDash: [7, 6], tension: 0 },
    ];
    yOptions = { min: 0, max: maximum, ticks: { stepSize: 25, callback: (value) => `${value}%` } };
    $("#chart-title").textContent = "Ejecución real y ritmo esperado";
    $("#chart-legend").innerHTML = '<span class="legend-execution"></span>% ejecutado <span class="legend-expected"></span>% esperado';
  } else if (activeChart === "current") {
    if (hasProjectExpense) labels.push("Proyecto 2027");
    datasets = [{ id: "current", label: "Crédito vigente", data: [...values.map((value) => value.current), ...(hasProjectExpense ? [projectExpense] : [])], backgroundColor: [...values.map(() => "#174f7c"), ...(hasProjectExpense ? [budgetProjectPattern()] : [])], borderColor: [...values.map(() => "transparent"), ...(hasProjectExpense ? ["#9a7711"] : [])], borderWidth: [...values.map(() => 0), ...(hasProjectExpense ? [1] : [])], borderRadius: 6, maxBarThickness: 62 }];
    yOptions = { beginAtZero: true, ticks: { callback: formatAxisAmount } };
    $("#chart-title").textContent = "Evolución del crédito vigente";
    $("#chart-legend").innerHTML = `<span class="legend-current"></span>Crédito vigente de cada cierre${hasProjectExpense ? ' <span class="legend-project"></span>Proyecto de Presupuesto 2027' : ""}`;
  } else {
    let running = 0;
    const allBridgeItems = comparisonValues.map((value, index) => { const next = value.current - value.approved, change = next - running, previousPeriod = index ? comparisonValues[index - 1].period : null, breakdown = monthlyModificationBreakdown(value.period, previousPeriod, allRows), item = { ...value, start: running, end: next, change, breakdown, leaders: breakdown.items.slice(0, 3), programHighlights: monthlyProgramModificationHighlights(value.period, previousPeriod, allRows) }; running = next; return item; });
    if (!allBridgeItems.some((item) => item.period === bridgeFocusPeriod)) bridgeFocusPeriod = allBridgeItems.some((item) => item.period === latestSelectedPeriod) ? latestSelectedPeriod : allBridgeItems.at(-1)?.period;
    const focusIndex = Math.max(0, allBridgeItems.findIndex((item) => item.period === bridgeFocusPeriod));
    bridgeItems = allBridgeItems.slice(0, focusIndex + 1); running = bridgeItems.at(-1)?.end || 0; renderBridgeExplanation(allBridgeItems, focusIndex);
    const points = bridgeItems.map((value) => [value.start, value.end]), changes = bridgeItems.map((value) => value.change); labels = bridgeItems.map((value) => labelPeriod(value.period)); labels.push("Acumulado"); points.push([0, running]); changes.push(running);
    const largest = Math.max(...points.flat().map(Math.abs), 1), step = niceStep(largest / 3), limit = Math.max(step, Math.ceil(largest / step) * step);
    datasets = [{ id: "waterfall", label: "Modificación", data: points, displayValues: changes, backgroundColor: [...bridgeItems.map((value) => value.change > 0 ? "#26905f" : value.change < 0 ? "#c74c56" : "#8c99a9"), "#1264a3"], borderRadius: 5, maxBarThickness: 56 }];
    yOptions = { min: -limit, max: limit, ticks: { stepSize: step, callback: formatAxisAmount } };
    $("#chart-title").textContent = "Puente presupuestario";
    $("#chart-legend").innerHTML = '<span class="legend-positive"></span>Aumento mensual <span class="legend-negative"></span>Reducción mensual <span class="legend-cumulative"></span>Modificación acumulada';
  }
  budgetChart = new Chart(canvas, {
    type: activeChart === "line" ? "line" : "bar",
    data: { labels, datasets },
    plugins: [barValueLabelsPlugin],
    options: {
      responsive: true, maintainAspectRatio: false, animation: { duration: 350 }, interaction: { mode: "index", intersect: false },
      layout: { padding: { top: showBarValues && ["bar", "current"].includes(activeChart) ? 18 : 4, right: 12, bottom: showBarValues && ["bar", "current"].includes(activeChart) ? 18 : 0, left: 8 } },
      plugins: {
        legend: { display: false },
        tooltip: { backgroundColor: "#fff", titleColor: "#15233b", bodyColor: "#46556d", borderColor: "#c7d5e2", borderWidth: 1, padding: 12, displayColors: true, callbacks: {
          label: (context) => { if (activeChart === "line") return `${context.dataset.label}: ${formatPercent(context.parsed.y)}`; if (activeChart === "current") return `${context.label === "Proyecto 2027" ? "Proyecto de Presupuesto" : "Crédito vigente"}: ${formatCents(context.parsed.y)}`; const change = context.dataset.displayValues[context.dataIndex]; return context.dataIndex === bridgeItems.length ? `Modificación acumulada: ${change >= 0 ? "+" : ""}${formatCents(change)}` : `Movimiento del mes: ${change >= 0 ? "+" : ""}${formatCents(change)}`; },
          afterBody: (items) => { if (!items.length) return []; const index = items[0].dataIndex; if (activeChart === "line") { const value = values[index], difference = value.execution === null ? null : value.execution - value.expected; return [difference === null ? "Diferencia: —" : `Diferencia: ${difference >= 0 ? "+" : ""}${difference.toLocaleString("es-AR", { maximumFractionDigits: 1 })} p.p.`]; } if (activeChart === "current") { if (items[0].label === "Proyecto 2027") return ["Monto anual previsto; no representa ejecución."]; const previous = index ? values[index - 1].current : values[index].approved, change = values[index].current - previous; return [`Variación: ${change >= 0 ? "+" : "−"}${formatCents(Math.abs(change))}`]; } if (index === bridgeItems.length) return []; const leaders = bridgeItems[index].leaders; return leaders.length ? ["", "Mayor participación en el movimiento mensual:", ...leaders.map((item) => `${item.label}: ${item.value >= 0 ? "+" : "−"}${formatCents(Math.abs(item.value))} (${formatPercent(item.share)})`)] : ["Sin modificaciones por secretaría."]; },
        } },
      },
      scales: {
        x: { offset: ["bar", "current"].includes(activeChart), grid: { display: false }, border: { display: false }, ticks: { color: "#60708a", font: { size: 11 }, maxRotation: 0 } },
        y: { ...yOptions, border: { display: false }, grid: { color: (context) => context.tick.value === 0 ? "#526176" : "#dce3eb", lineWidth: (context) => context.tick.value === 0 ? 2 : 1 }, ticks: { ...yOptions.ticks, color: "#60708a", font: { size: 11 }, padding: 10 } },
      },
    },
  });
  $("#chart-note").textContent = values.length < 2 ? "Seleccioná más períodos para comparar la evolución." : activeChart === "line" ? "La línea esperada distribuye el 100% del crédito en doce meses. El proyecto 2027 no se incluye porque todavía no tiene ejecución." : activeChart === "current" ? hasProjectExpense ? "Las barras mensuales muestran cierres reales de 2026. La última barra rayada es el monto anual del Proyecto de Presupuesto 2027 y no representa ejecución. Los próximos cierres de 2026 se incorporarán antes de esa barra." : "El Proyecto 2027 no puede compararse con esta selección porque el documento no cruza programas con fuente u objeto del gasto." : "Cada barra enlaza la modificación acumulada de un cierre con el siguiente. El proyecto 2027 no se incluye porque no informa modificaciones mensuales.";
}
function rankingLabel(row, dimension) {
  if (dimension === "program") return `${row.jurisdiccion_nombre} · ${row.programa_nombre}`;
  if (dimension === "source") return row.fuente_financiamiento_nombre;
  if (dimension === "object") return row.objeto_gasto_nombre;
  return row.jurisdiccion_nombre;
}
function rankingGroups(rows, dimension, period) {
  const groups = new Map();
  rows.forEach((row) => { const label = rankingLabel(row, dimension), group = groups.get(label) || []; group.push(row); groups.set(label, group); });
  const expected = period ? Number(period.split("/")[1]) * 100 / 12 : 0;
  return [...groups.entries()].map(([label, group]) => {
    const values = totals(group), execution = executionPercent(values.accrued, values.current), first = group[0];
    const modification = values.current - values.approved;
    return { label, primary: dimension === "program" ? first.jurisdiccion_nombre : label, secondary: dimension === "program" ? first.programa_nombre : ({ jurisdiction: "Secretaría", source: "Fuente de financiamiento", object: "Objeto del gasto" })[dimension], values, execution, expected, modification, financingRate: values.approved ? modification / values.approved * 100 : 0, shortfall: execution === null ? null : expected - execution };
  });
}
function rankingDisplayLabel(item, dimension, rows) {
  if (dimension !== "program") return item.label;
  const jurisdictions = unique(rows.map((row) => row.jurisdiccion_nombre));
  return jurisdictions.length === 1 ? item.secondary : `${item.primary} · ${item.secondary}`;
}
function rankingTickLabel(label, maxLength = 27) {
  if (label.length <= maxLength) return label;
  const words = label.split(/\s+/), lines = [""];
  words.forEach((word) => { const line = lines.at(-1), next = line ? `${line} ${word}` : word; if (next.length > maxLength && lines.length < 2) lines.push(word); else lines[lines.length - 1] = next; });
  if (lines[1]?.length > maxLength) lines[1] = `${lines[1].slice(0, maxLength - 1)}…`;
  return lines;
}
function rankingExtremes(sorted, topCount = 3, bottomCount = 3) {
  const top = sorted.slice(0, topCount), used = new Set(top.map((item) => item.label)), bottom = [...sorted].reverse().filter((item) => !used.has(item.label)).slice(0, bottomCount).reverse();
  return { items: [...top, ...bottom], topLength: top.length, bottomLength: bottom.length };
}
function renderRankings(rows, latestPeriod) {
  const dimension = $("#ranking-dimension").value, groups = rankingGroups(rows, dimension, latestPeriod);
  const execution = rankingExtremes(groups.filter((item) => item.execution !== null).sort((a, b) => b.execution - a.execution));
  const funded = groups.filter((item) => item.financingRate > 0).sort((a, b) => b.financingRate - a.financingRate).slice(0, 3), defunded = groups.filter((item) => item.financingRate < 0).sort((a, b) => a.financingRate - b.financingRate).slice(0, 3).sort((a, b) => b.financingRate - a.financingRate);
  const fundingItems = [...funded, ...defunded], expected = latestPeriod ? Number(latestPeriod.split("/")[1]) * 100 / 12 : 0;
  const executionCanvas = $("#ranking-execution-chart"), executionEmpty = $("#ranking-execution-empty"), fundingCanvas = $("#ranking-funding-chart"), fundingEmpty = $("#ranking-funding-empty");
  if (rankingExecutionChart) rankingExecutionChart.destroy(); if (rankingFundingChart) rankingFundingChart.destroy(); rankingExecutionChart = null; rankingFundingChart = null;
  executionCanvas.hidden = !execution.items.length; executionEmpty.hidden = Boolean(execution.items.length); executionEmpty.textContent = "Sin grupos con crédito vigente para comparar.";
  fundingCanvas.hidden = !fundingItems.length; fundingEmpty.hidden = Boolean(fundingItems.length); fundingEmpty.textContent = "No se registran aumentos ni reducciones para esta selección.";
  if (typeof Chart !== "undefined" && execution.items.length) {
    const actual = execution.items.map((item) => item.execution), executed = actual.map((value) => Math.max(0, Math.min(100, value))), gap = executed.map((value) => Math.max(0, Math.min(100, expected) - value)), rest = executed.map((value, index) => Math.max(0, 100 - value - gap[index]));
    rankingExecutionChart = new Chart(executionCanvas, { type: "bar", plugins: [rankingExpectedLinePlugin, rankingPercentLabelsPlugin, rankingGroupDividerPlugin], data: { labels: execution.items.map((item) => rankingTickLabel(rankingDisplayLabel(item, dimension, rows))), datasets: [{ label: "Ejecutado", data: executed, backgroundColor: "#26905f", borderRadius: 4, stack: "total" }, { label: "Brecha al esperado", data: gap, backgroundColor: "#c74c56", stack: "total" }, { label: "Resto", data: rest, backgroundColor: "#e5eaf0", borderRadius: 4, stack: "total" }] }, options: { indexAxis: "y", responsive: true, maintainAspectRatio: false, animation: { duration: 300 }, layout: { padding: { right: 10 } }, plugins: { legend: { display: false }, rankingExpectedLine: { value: expected }, rankingPercentLabels: { values: actual }, rankingGroupDivider: { split: execution.topLength }, tooltip: { enabled: false } }, scales: { x: { stacked: true, min: 0, max: 100, ticks: { callback: (value) => `${value}%` }, grid: { color: "#e2e7ed" } }, y: { stacked: true, grid: { display: false }, ticks: { color: "#34445c", font: { size: 10, weight: "600" } } } } } });
  }
  if (typeof Chart !== "undefined" && fundingItems.length) {
    const rates = fundingItems.map((item) => item.financingRate), largest = Math.max(...rates.map(Math.abs), 1), step = Math.max(5, niceStep(largest / 3)), limit = Math.ceil(largest / step) * step;
    rankingFundingChart = new Chart(fundingCanvas, { type: "bar", plugins: [rankingFundingLabelsPlugin, rankingGroupDividerPlugin], data: { labels: fundingItems.map((item) => rankingTickLabel(rankingDisplayLabel(item, dimension, rows))), datasets: [{ data: rates, backgroundColor: rates.map((value) => value >= 0 ? "#26905f" : "#c74c56"), borderRadius: 4, maxBarThickness: 28 }] }, options: { indexAxis: "y", responsive: true, maintainAspectRatio: false, animation: { duration: 300 }, layout: { padding: { left: 42, right: 42 } }, plugins: { legend: { display: false }, rankingFundingLabels: { values: rates }, rankingGroupDivider: { split: funded.length }, tooltip: { callbacks: { label: (context) => { const item = fundingItems[context.dataIndex]; return `Variación: ${item.modification >= 0 ? "+" : "−"}${formatCents(Math.abs(item.modification))}`; } } } }, scales: { x: { min: -limit, max: limit, ticks: { stepSize: step, callback: (value) => `${value}%` }, grid: { color: (context) => context.tick.value === 0 ? "#60708a" : "#e2e7ed", lineWidth: (context) => context.tick.value === 0 ? 2 : 1 } }, y: { grid: { display: false }, ticks: { color: "#34445c", font: { size: 10, weight: "600" } } } } } });
  }
  const dimensionName = { jurisdiction: "secretaría", program: "programa", source: "fuente", object: "objeto del gasto" }[dimension];
  $("#ranking-context").textContent = latestPeriod ? `Tres valores superiores e inferiores por ${dimensionName} para ${labelPeriod(latestPeriod)}, dentro de los filtros seleccionados. La línea punteada marca el ritmo de ejecución esperado (${formatPercent(expected)}).` : "Seleccioná al menos un período para calcular las comparaciones.";
}
function groupedRows(rows, labelForRow) {
  const groups = new Map(); rows.forEach((row) => { const label = labelForRow(row), group = groups.get(label) || []; group.push(row); groups.set(label, group); }); return groups;
}
function heatClass(execution, expected) { if (execution === null) return "heat-unknown"; const difference = execution - expected; return difference < -10 ? "heat-red" : difference < -5 ? "heat-yellow" : difference <= 5 ? "heat-green" : difference < 10 ? "heat-yellow" : "heat-blue"; }
function renderHeatmap(rows, latestPeriod) {
  const container = $("#execution-heatmap"), visiblePeriods = aggregatePeriods(rows).map((value) => value.period);
  if (!latestPeriod || !visiblePeriods.length) { container.innerHTML = '<p class="insight-empty">No hay períodos seleccionados.</p>'; return; }
  const groups = groupedRows(rows, (row) => `${row.jurisdiccion_nombre}\u0000${row.programa_nombre}`), allRanked = [...groups.values()].map((group) => ({ secretary: group[0].jurisdiccion_nombre, program: group[0].programa_nombre, group, credit: sum(group.filter((row) => row.fecha_corte === latestPeriod), "credito_vigente_centavos") })).sort((a, b) => b.credit - a.credit), ranked = allRanked.slice(0, heatmapExpanded ? allRanked.length : 5).sort((a, b) => a.secretary.localeCompare(b.secretary, "es") || b.credit - a.credit);
  const header = visiblePeriods.map((period) => `<th>${escapeHtml(labelPeriod(period).split(" ")[0])}</th>`).join("");
  const body = ranked.map(({ secretary, program, group }) => `<tr><th><span class="heatmap-label"><strong>${escapeHtml(secretary)}</strong><span>${escapeHtml(program)}</span></span></th>${visiblePeriods.map((period) => { const periodRows = group.filter((row) => row.fecha_corte === period), values = totals(periodRows), execution = executionPercent(values.accrued, values.current), expected = Number(period.split("/")[1]) * 100 / 12; return `<td class="${heatClass(execution, expected)}" title="${formatPercent(execution)} ejecutado; ${formatPercent(expected)} esperado">${formatPercent(execution)}</td>`; }).join("")}</tr>`).join("");
  container.innerHTML = ranked.length ? `<table class="heatmap-table"><thead><tr><th>Secretaría y programa</th>${header}</tr></thead><tbody>${body}</tbody></table><p class="note">${heatmapExpanded ? `Se muestran los ${allRanked.length} programas disponibles.` : "Se muestran los 5 programas con mayor crédito vigente del último período seleccionado."}</p>` : '<p class="insight-empty">No hay programas para mostrar.</p>';
  $("#toggle-heatmap").hidden = allRanked.length <= 5; $("#toggle-heatmap").textContent = heatmapExpanded ? "Ver solo 5" : "Ver todos"; $("#toggle-heatmap").setAttribute("aria-expanded", String(heatmapExpanded));
}
function insightGrouping(rows) {
  const byProgram = Boolean($("#jurisdiction-filter").value), labelForRow = byProgram ? (row) => row.programa_nombre : (row) => row.jurisdiccion_nombre;
  return { byProgram, groups: groupedRows(rows, labelForRow) };
}
function renderContribution(rows, latestPeriod) {
  if (contributionChart) { contributionChart.destroy(); contributionChart = null; }
  const { byProgram, groups } = insightGrouping(rows), items = [...groups.entries()].map(([label, group]) => { const values = totals(group); return { label, value: values.current - values.approved }; }).filter((item) => item.value !== 0).sort((a, b) => Math.abs(b.value) - Math.abs(a.value)).slice(0, 8);
  $("#contribution-note").textContent = latestPeriod ? `Mayores aportes acumulados por ${byProgram ? "programa" : "secretaría"} a ${labelPeriod(latestPeriod)}.` : "Sin período seleccionado.";
  if (!items.length || typeof Chart === "undefined") return;
  const largest = Math.max(...items.map((item) => Math.abs(item.value)), 1), step = niceStep(largest / 3), limit = Math.ceil(largest / step) * step;
  contributionChart = new Chart($("#contribution-chart"), { type: "bar", data: { labels: items.map((item) => item.label), datasets: [{ data: items.map((item) => item.value), backgroundColor: items.map((item) => item.value >= 0 ? "#26905f" : "#c74c56"), borderRadius: 4 }] }, plugins: [contributionValueLabelsPlugin], options: { indexAxis: "y", responsive: true, maintainAspectRatio: false, layout: { padding: { left: 120, right: 95 } }, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (context) => `${context.parsed.x >= 0 ? "+" : ""}${formatCents(context.parsed.x)}` } } }, scales: { x: { min: -limit, max: limit, grid: { color: (context) => context.tick.value === 0 ? "#526176" : "#e3e8ef" }, ticks: { stepSize: step, callback: formatAxisAmount } }, y: { grid: { display: false }, ticks: { autoSkip: false, padding: 12, font: { size: 10 }, callback(value) { const label = this.getLabelForValue(value); return label.length > 24 ? `${label.slice(0, 23)}…` : label; } } } } } });
}
function renderAlerts(rows, latestPeriod) {
  const container = $("#budget-alerts"); if (!latestPeriod) { container.innerHTML = '<li class="insight-empty">Sin período seleccionado.</li>'; return; }
  const { byProgram, groups } = insightGrouping(rows), expected = Number(latestPeriod.split("/")[1]) * 100 / 12;
  const alerts = [...groups.entries()].map(([label, group]) => { const values = totals(group), execution = executionPercent(values.accrued, values.current), shortfall = execution === null ? 0 : expected - execution; return { label, values, execution, shortfall, score: Math.max(shortfall, 0) * values.current }; }).filter((item) => item.values.current > 0 && item.shortfall > 5).sort((a, b) => b.score - a.score).slice(0, 5);
  container.innerHTML = alerts.length ? alerts.map((item, index) => `<li><span>${index + 1}</span><div><strong>${escapeHtml(item.label)}</strong><small>${formatPercent(item.execution)} ejecutado · ${item.shortfall.toLocaleString("es-AR", { maximumFractionDigits: 1 })} p.p. bajo el ritmo · ${formatCents(item.values.current)} vigentes</small></div></li>`).join("") : `<li class="insight-empty">No hay ${byProgram ? "programas" : "secretarías"} con alertas relevantes.</li>`;
}
function renderInsights(rows, latestRows, latestPeriod) { renderHeatmap(rows, latestPeriod); renderContribution(latestRows, latestPeriod); renderAlerts(latestRows, latestPeriod); }
function totals(rows) { return { approved: sum(rows, "credito_aprobado_centavos"), current: sum(rows, "credito_vigente_centavos"), accrued: sum(rows, "devengado_centavos"), available: sum(rows, "credito_disponible_centavos") }; }
async function setupSummaryPriorities() {
  const project = budgetFunctionData.filter((row) => row.anio === BUDGET_PROJECT_YEAR);
  const projectTotal = sum(project, "monto_centavos");
  const byCode = new Map(project.map((row) => [row.funcion_codigo, row]));
  const getAmount = (code) => cents(byCode.get(code), "monto_centavos");
  const shareLabel = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
  const billionsLabel = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2 });
  const millionsLabel = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
  const differenceLabel = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 2, signDisplay: "exceptZero" });
  const shareText = (share) => `${shareLabel.format(share)}%`;
  const inMillions = (amount) => `$ ${millionsLabel.format(amount / 1e8)} millones`;
  const projectShare = (amount) => shareText(amount / projectTotal * 100);

  const urbanCodes = ["393", "380", "392"];
  const urbanMax = Math.max(...urbanCodes.map(getAmount));
  $("#summary-urban-spending").innerHTML = urbanCodes.map((code) => {
    const amount = getAmount(code);
    return `<li class="summary-urban-item" data-priority-code="${code}">
      <div class="summary-urban-label">
        <strong>${escapeHtml(byCode.get(code).funcion_nombre)}</strong>
        <span title="${exactCurrency.format(amount / 100)}">${inMillions(amount)}</span>
      </div>
      <div class="summary-urban-track" aria-hidden="true">
        <span class="summary-priority-project" style="width: ${amount / urbanMax * 100}%"></span>
      </div>
    </li>`;
  }).join("");

  const essentialCodes = ["310", "360", "370"];
  const essentialTotal = essentialCodes.reduce((total, code) => total + getAmount(code), 0);
  $("#summary-essential-spending-total").textContent = `En conjunto, las tres funciones representan el ${projectShare(essentialTotal)} del Proyecto 2027.`;
  $("#summary-essential-spending").innerHTML = essentialCodes.map((code) => {
    const amount = getAmount(code);
    return `<article class="summary-spending-metric" data-priority-code="${code}">
      <h4>${escapeHtml(byCode.get(code).funcion_nombre)}</h4>
      <strong>${projectShare(amount)}</strong>
      <p title="${exactCurrency.format(amount / 100)}">${inMillions(amount)}</p>
    </article>`;
  }).join("");

  const communication = [
    {
      name: "Dirección General de Comunicación Pública y Relaciones Institucionales",
      classification: "Por área municipal",
      amount: sum(projectBudgetData.programas.filter((row) => row.jurisdiccion_codigo === "1110182000"), "monto_centavos"),
    },
    {
      name: "Comunicaciones",
      classification: "Por finalidad y función",
      amount: getAmount("420"),
    },
  ];
  $("#summary-communication-spending").innerHTML = communication.map(({ name, classification, amount }) => `
    <article class="summary-spending-metric">
      <p class="summary-spending-classification">${classification}</p>
      <h4>${name}</h4>
      <strong title="${exactCurrency.format(amount / 100)}">${inMillions(amount)}</strong>
      <p>${projectShare(amount)} del Proyecto 2027</p>
    </article>`).join("");

  const comparisons = [
    { code: "391", baseYear: "2023" },
    { code: "341", baseYear: "2024" },
  ];
  const status = $("#summary-priority-status");
  try {
    const rows = await Promise.all(comparisons.map(async ({ code, baseYear }) => {
      const response = await fetch(`data/processed/ejecucion_finalidad_funcion_${baseYear}.json`);
      if (!response.ok) throw new Error(`Cuenta de Inversión ${baseYear}`);
      const base = await response.json();
      const baseAmount = base.funciones.find((item) => item.funcion_codigo === code).devengado_centavos;
      const amount2027 = getAmount(code);
      const bars = [
        { year: baseYear, amount: baseAmount, share: baseAmount / base.devengado_total_centavos * 100, tone: "base", source: "Cuenta de Inversión" },
        { year: BUDGET_PROJECT_YEAR, amount: amount2027, share: amount2027 / projectTotal * 100, tone: "project", source: "Proyecto de Presupuesto" },
      ];
      return { code, name: byCode.get(code).funcion_nombre, baseYear, bars, difference: bars[1].share - bars[0].share };
    }));
    const scale = Math.max(...rows.flatMap((row) => row.bars.map((bar) => bar.share)), 1);
    $("#summary-priority-pairs").innerHTML = rows.map((row) => `<li class="summary-priority-item" data-priority-code="${row.code}">
      <h4>${escapeHtml(row.name)}</h4>
      <p class="summary-priority-finality">${row.baseYear} y ${BUDGET_PROJECT_YEAR}</p>
      <div class="summary-priority-plot">
        ${row.bars.map(({ year, amount, share, tone, source }) => {
          const description = `${year}, ${source} · ${shareText(share)} del total · ${exactCurrency.format(amount / 100)}`;
          return `<div class="summary-priority-track">
            <div class="summary-priority-bar summary-priority-${tone}" style="--priority-height: ${share / scale * 100}%">
              <span class="summary-priority-values" role="img" aria-label="${escapeHtml(description)}" title="${escapeHtml(description)}"><strong>${shareText(share)}</strong><small>$${billionsLabel.format(amount / 1e11)}</small></span>
            </div>
          </div>`;
        }).join("")}
      </div>
      <p class="summary-priority-difference ${budgetChangeClass(row.difference)}">${differenceLabel.format(row.difference)} p.p.</p>
    </li>`).join("");
    status.hidden = true;
  } catch (error) {
    status.textContent = "No se pudo cargar la comparación con las Cuentas de Inversión.";
    console.error(error);
  }
}
function executionAssessment(values, period) {
  const actual = executionPercent(values.accrued, values.current);
  if (actual === null || !period) return { actual, expected: null, status: "unknown" };
  const month = Number(period.split("/")[1]), expected = month * 100 / 12, difference = actual - expected;
  const status = difference < -10 ? "red" : difference < -5 ? "yellow" : difference <= 5 ? "green" : difference < 10 ? "yellow" : "blue";
  return { actual, expected, status };
}
function columnShare(value, total) { return total ? `${(value / total * 100).toLocaleString("es-AR", { maximumFractionDigits: 1 })}%` : "—"; }
function amountCell(value, columnTotal) { return `<td class="number"><span>${formatCents(value)}</span><small class="cell-share">(${columnShare(value, columnTotal)} del total)</small></td>`; }
function modificationCell(value) { const sign = value > 0 ? "+" : value < 0 ? "−" : ""; return `<td class="number modification-cell ${value > 0 ? "positive" : value < 0 ? "negative" : ""}"><span>${sign}${formatCents(Math.abs(value))}</span></td>`; }
function totalCells(values, period, columnTotals) {
  const assessment = executionAssessment(values, period);
  const difference = assessment.actual === null ? null : assessment.actual - assessment.expected;
  const title = assessment.expected === null ? "Porcentaje no disponible" : `${formatPercent(assessment.actual)} ejecutado; ritmo lineal esperado a ${period}: ${formatPercent(assessment.expected)}; diferencia ${difference.toLocaleString("es-AR", { maximumFractionDigits: 1 })} puntos porcentuales.`;
  return `${amountCell(values.approved, columnTotals.approved)}${amountCell(values.current, columnTotals.current)}${modificationCell(values.current - values.approved)}${amountCell(values.accrued, columnTotals.accrued)}${amountCell(values.available, columnTotals.available)}<td class="number"><span class="execution-pill execution-${assessment.status}" title="${escapeHtml(title)}">${formatPercent(assessment.actual)}</span></td>`;
}
function projectAmountCell(value, total, unavailableText = "No desagregado") {
  if (value === null) return `<td class="number project-budget-column"><span>—</span><small>${escapeHtml(unavailableText)}</small></td>`;
  return `<td class="number project-budget-column"><span>${formatCents(value)}</span><small class="cell-share">(${columnShare(value, total)} del proyecto)</small></td>`;
}
function sortedGroups(entries) {
  const direction = tableSort.direction === "asc" ? 1 : -1;
  return [...entries].sort(([labelA, rowsA], [labelB, rowsB]) => {
    if (tableSort.key === "name" || tableSort.key === "breakdown") return labelA.localeCompare(labelB, "es") * direction;
    const valuesA = totals(rowsA), valuesB = totals(rowsB);
    const metric = tableSort.key === "execution" ? null : tableSort.key;
    const a = metric === "modification" ? valuesA.current - valuesA.approved : metric ? valuesA[metric] : executionPercent(valuesA.accrued, valuesA.current) ?? -Infinity;
    const b = metric === "modification" ? valuesB.current - valuesB.approved : metric ? valuesB[metric] : executionPercent(valuesB.accrued, valuesB.current) ?? -Infinity;
    return (a - b) * direction;
  });
}
function updateSortHeaders() {
  document.querySelectorAll(".sort-header").forEach((button) => { const active = button.dataset.sort === tableSort.key; button.classList.toggle("active", active); button.querySelector("span").textContent = active ? tableSort.direction === "asc" ? "↑" : "↓" : ""; });
}
function renderTable(rows) {
  const latestPeriod = aggregatePeriods(rows).at(-1)?.period, visibleRows = rows.filter((row) => row.fecha_corte === latestPeriod), breakdown = $("#detail-breakdown-filter").value;
  const columnTotals = totals(visibleRows);
  const bySecretary = new Map(); visibleRows.forEach((row) => { const group = bySecretary.get(row.jurisdiccion_nombre) || []; group.push(row); bySecretary.set(row.jurisdiccion_nombre, group); });
  const entries = sortedGroups([...bySecretary.entries()]), projectTotal = projectExpenseAmount();
  const pageState = paginate(entries, expenseTablePage); expenseTablePage = pageState.page;
  $("#detail-table").innerHTML = pageState.items.map(([name, secretaryRows]) => {
    const open = expandedSecretaries.has(name), subdivisions = new Map();
    secretaryRows.forEach((row) => { const label = breakdown === "program" ? row.programa_nombre : breakdown === "source" ? row.fuente_financiamiento_nombre : row.objeto_gasto_nombre; const group = subdivisions.get(label) || []; group.push(row); subdivisions.set(label, group); });
    const subdivisionEntries = breakdown === "program" && tableSort.key === "name" ? [...subdivisions.entries()].sort((a, b) => totals(b[1]).accrued - totals(a[1]).accrued) : sortedGroups([...subdivisions.entries()]);
    const children = open ? subdivisionEntries.map(([label, group]) => { const projectValue = breakdown === "program" ? projectExpenseAmount(name, new Set([label])) : null; return `<tr class="breakdown-row"><td></td><td>${escapeHtml(label)}</td>${totalCells(totals(group), latestPeriod, columnTotals)}${projectAmountCell(projectValue, projectTotal, breakdown === "program" ? "No figura en el proyecto" : "Sin cruce para esta selección")}</tr>`; }).join("") : "";
    const programs = new Set(secretaryRows.map((row) => row.programa_nombre)), allPrograms = new Set(data.filter((row) => row.jurisdiccion_nombre === name).map((row) => row.programa_nombre)), secretaryProject = projectExpenseAmount(name, programs.size === allPrograms.size ? null : programs);
    return `<tr class="secretary-total"><td><button class="expand-row" type="button" data-secretary="${escapeHtml(name)}" aria-expanded="${open}"><span aria-hidden="true">${open ? "▾" : "▸"}</span>${escapeHtml(name)}</button></td><td>Total de secretaría</td>${totalCells(totals(secretaryRows), latestPeriod, columnTotals)}${projectAmountCell(secretaryProject, projectTotal, "Sin cruce en el proyecto")}</tr>${children}`;
  }).join("");
  renderPagination("#expense-pagination", pageState, "expenses", entries.length);
  const breakdownName = { program: "programa", source: "fuente de financiamiento", object: "objeto del gasto" }[breakdown];
  $("#table-note").textContent = latestPeriod ? `Totales de ${labelPeriod(latestPeriod)}. La columna rayada corresponde al Proyecto de Presupuesto 2027. Sus totales por fuente y objeto están disponibles para toda la Municipalidad, pero el documento no los cruza por secretaría o programa. Los porcentajes muestran la participación sobre el total visible de cada columna. Usá la flecha para ver el detalle por ${breakdownName}.` : "No hay partidas para mostrar.";
  updateSortHeaders();
}
function renderAnnualProjectBreakdown() {
  const total = Number(projectBudgetData.meta.total_centavos || 0);
  const list = (rows, nameField) => rows.filter((row) => Number(row.monto_centavos) > 0).sort((a, b) => Number(b.monto_centavos) - Number(a.monto_centavos)).map((row) => `<li><i class="budget-project-key" aria-hidden="true"></i><span>${escapeHtml(row[nameField])}</span><strong>${formatCents(row.monto_centavos)}</strong><small>${columnShare(row.monto_centavos, total)}</small></li>`).join("");
  $("#project-object-list").innerHTML = list(projectBudgetData.objetos_gasto, "objeto_nombre");
  $("#project-source-list").innerHTML = list(projectBudgetData.fuentes_financiamiento, "fuente_nombre");
}
function render() {
  const rows = filteredRows(), periodsSelected = selectedPeriodSequence(), latestPeriod = periodsSelected.at(-1), previousPeriod = periodsSelected.at(-2);
  const latestRows = rows.filter((row) => row.fecha_corte === latestPeriod);
  renderMetrics(latestRows, latestPeriod, previousPeriod); renderBudgetSize(latestRows, latestPeriod); renderRankings(latestRows, latestPeriod); renderChart(rows); renderAnnualProjectBreakdown(); renderTable(rows); renderInsights(rows, latestRows, latestPeriod); renderFinancingAnalysis(latestRows, latestPeriod);
}
function guideDirectoryEntries() {
  const latestPeriod = periods().at(-1), rows = data.filter((row) => row.fecha_corte === latestPeriod), groups = new Map();
  rows.forEach((row) => { const item = groups.get(row.jurisdiccion_codigo) || { code: row.jurisdiccion_codigo, name: row.jurisdiccion_nombre, programs: new Map() }; item.programs.set(row.programa_codigo, row.programa_nombre); groups.set(row.jurisdiccion_codigo, item); });
  return [...groups.values()].map((item) => ({ ...item, programs: [...item.programs.entries()].map(([code, name]) => ({ code, name })).sort((a, b) => a.code.localeCompare(b.code, "es", { numeric: true })) })).sort((a, b) => a.name.localeCompare(b.name, "es"));
}
function renderGuideDirectory() {
  const entries = guideDirectoryEntries(), pageState = paginate(entries, guideTablePage, 10); guideTablePage = pageState.page;
  const programCount = entries.reduce((total, item) => total + item.programs.length, 0), referencePeriod = periods().at(-1);
  $("#guide-secretary-count").textContent = entries.length.toLocaleString("es-AR"); $("#guide-program-count").textContent = programCount.toLocaleString("es-AR"); $("#guide-reference-period").textContent = referencePeriod ? `Estructura observada en el informe de ${labelPeriod(referencePeriod)}.` : "Sin período de referencia disponible.";
  $("#guide-directory-table").innerHTML = pageState.items.map((item) => { const open = guideExpandedSecretaries.has(item.code), policy = policyDescription(item.name), policyButton = policy ? `<button class="description-trigger description-trigger-compact" type="button" data-description-jurisdiction="${escapeHtml(item.name)}" aria-label="Información sobre ${escapeHtml(item.name)}"><span aria-hidden="true">i</span></button>` : "", programs = open ? `<tr class="guide-program-row"><td colspan="3"><ul class="guide-programs">${item.programs.map((program) => { const info = programDescription(item.name, program.code); return `<li><span class="guide-code">${escapeHtml(program.code)}</span><span class="guide-program-name">${escapeHtml(program.name)}</span>${info ? `<button class="description-trigger description-trigger-compact" type="button" data-description-jurisdiction="${escapeHtml(item.name)}" data-description-program="${escapeHtml(program.code)}" data-description-name="${escapeHtml(program.name)}" aria-label="Información sobre ${escapeHtml(program.name)}"><span aria-hidden="true">i</span></button>` : ""}</li>`; }).join("")}</ul></td></tr>` : ""; return `<tr class="guide-directory-row"><td><div class="guide-name-actions"><button class="expand-row" type="button" data-guide-secretary="${escapeHtml(item.code)}" aria-expanded="${open}"><span aria-hidden="true">${open ? "▾" : "▸"}</span>${escapeHtml(item.name)}</button>${policyButton}</div></td><td><span class="guide-code">${escapeHtml(item.code)}</span></td><td>${item.programs.length.toLocaleString("es-AR")} programas</td></tr>${programs}`; }).join("");
  renderPagination("#guide-pagination", pageState, "guide", entries.length);
}
function financingLabel(code) { return ({ "110": "Tesoro Municipal", "131": "Origen municipal", "132": "Origen provincial", "133": "Origen nacional", "150": "Crédito interno" })[code] || code; }
function renderFinancingAnalysis(rows, latestPeriod) {
  if (financingCompositionChart) { financingCompositionChart.destroy(); financingCompositionChart = null; }
  if (financingExecutionChart) { financingExecutionChart.destroy(); financingExecutionChart = null; }
  const compositionCanvas = $("#financing-composition-chart"), executionCanvas = $("#financing-execution-chart");
  if (!rows.length) { compositionCanvas.hidden = true; executionCanvas.hidden = true; $("#financing-composition-legend").innerHTML = '<li class="ranking-empty">No hay datos para los períodos seleccionados.</li>'; $("#financing-execution-note").textContent = "Seleccioná al menos un período disponible."; $("#financing-quality-note").textContent = ""; return; }
  const colors = { "110": "#1264a3", "131": "#008a81", "132": "#438dcc", "133": "#7b3fc6", "150": "#d59a13" }, groups = new Map();
  rows.forEach((row) => { const code = row.fuente_financiamiento_codigo, item = groups.get(code) || { code, label: financingLabel(code), current: 0, accrued: 0, color: colors[code] || "#8c99a9" }; item.current += cents(row, "credito_vigente_centavos"); item.accrued += cents(row, "devengado_centavos"); groups.set(code, item); });
  const items = [...groups.values()].filter((item) => item.current !== 0 || item.accrued !== 0).sort((a, b) => b.current - a.current), totalCurrent = items.reduce((total, item) => total + item.current, 0), details = selectionDetails(latestPeriod, null), contextParts = [details.jurisdiction, `Programas: ${details.programs}`];
  if (details.source) contextParts.push(`Fuente: ${details.source}`); if (details.object) contextParts.push(`Objeto: ${details.object}`);
  $("#financing-context").textContent = `Composición y ejecución acumulada a ${labelPeriod(latestPeriod)} · ${contextParts.join(" · ")}.`;
  $("#financing-composition-legend").innerHTML = items.map((item) => `<li><i style="background:${item.color}"></i><span>${escapeHtml(item.label)}</span><span class="financing-amount">${formatCents(item.current)}</span><strong>${columnShare(item.current, totalCurrent)}</strong></li>`).join("");
  const expected = Number(latestPeriod.split("/")[1]) * 100 / 12, rates = items.map((item) => executionPercent(item.accrued, item.current) || 0);
  $("#financing-execution-note").textContent = `Referencia lineal a ${labelPeriod(latestPeriod)}: ${formatPercent(expected)}.`;
  $("#financing-quality-note").textContent = "Este panel responde a los filtros de período, secretaría, programa, fuente y objeto. Se calcula desde el detalle por objeto, cuyos totales municipales coinciden con los informes publicados por fuente de financiamiento.";
  compositionCanvas.hidden = false; executionCanvas.hidden = false;
  if (typeof Chart === "undefined") return;
  financingCompositionChart = new Chart(compositionCanvas, { type: "doughnut", data: { labels: items.map((item) => item.label), datasets: [{ data: items.map((item) => item.current), backgroundColor: items.map((item) => item.color), borderColor: "#fff", borderWidth: 3, hoverOffset: 5 }] }, options: { responsive: true, maintainAspectRatio: false, cutout: "62%", plugins: { legend: { display: false }, tooltip: { callbacks: { label: (context) => `${context.label}: ${formatCents(context.parsed)} (${columnShare(context.parsed, totalCurrent)})` } } } } });
  const expectedLine = { id: "financingExpectedLine", afterDraw(chart, _args, options) { const scale = chart.scales.x, area = chart.chartArea, x = scale.getPixelForValue(options.value), drawing = chart.ctx; drawing.save(); drawing.strokeStyle = "#d59a13"; drawing.lineWidth = 2; drawing.setLineDash([6, 5]); drawing.beginPath(); drawing.moveTo(x, area.top); drawing.lineTo(x, area.bottom); drawing.stroke(); drawing.restore(); } };
  financingExecutionChart = new Chart(executionCanvas, { type: "bar", plugins: [expectedLine, financingBarLabelsPlugin], data: { labels: items.map((item) => item.label), datasets: [{ data: rates, backgroundColor: "#174f7c", borderColor: "#123e63", borderWidth: 1, borderRadius: 5, maxBarThickness: 36 }] }, options: { indexAxis: "y", responsive: true, maintainAspectRatio: false, layout: { padding: { right: 58 } }, plugins: { legend: { display: false }, financingExpectedLine: { value: expected }, tooltip: { callbacks: { label: (context) => `Ejecutado: ${formatPercent(context.parsed.x)}` } } }, scales: { x: { beginAtZero: true, max: Math.max(100, Math.ceil(Math.max(...rates) / 10) * 10), grid: { color: "#e2e7ed" }, ticks: { callback: (value) => `${value}%` } }, y: { grid: { display: false }, ticks: { color: "#46556d", font: { size: 11, weight: "600" } } } } } });
}
function resetFilters() {
  selectedPeriods = new Set(periods()); selectedPrograms.clear(); expandedSecretaries.clear(); expenseTablePage = 1; bridgeFocusPeriod = null; tableSort = { key: "name", direction: "asc" }; $("#jurisdiction-filter").value = ""; $("#source-filter").value = ""; $("#object-filter").value = "";
  document.querySelectorAll(".month-option[data-period]").forEach((chip) => { chip.classList.add("active"); chip.setAttribute("aria-pressed", "true"); });
  $("#toggle-periods").textContent = "Quitar todos"; renderProgramChips(); fillExpenseDependentFilters(); render();
}
function downloadConfig(view) {
  const configs = {
    expenses: { title: "Ejecución de gastos", context: "#summary-context", period: selectedPeriodSequence().at(-1), metrics: [["Crédito vigente", "#metric-current", "#metric-current-change"], ["Disponible", "#metric-available", "#metric-available-change"], ["% ejecutado", "#metric-execution", "#metric-execution-benchmark"]], charts: [{ id: "budget-size", label: "Composición del crédito vigente", description: "Magnitud del crédito por secretaría o programa.", canvas: "#budget-size-chart", title: () => "Composición del crédito vigente", compact: true }, { id: "ranking-execution", label: "Comparador de ejecución", description: "Tres mayores y tres menores porcentajes de ejecución.", canvas: "#ranking-execution-chart", title: () => "Ejecución. Top 3 más altos y más bajos." }, { id: "ranking-funding", label: "Comparador de financiamiento", description: "Tres mayores aumentos y tres mayores reducciones de crédito.", canvas: "#ranking-funding-chart", title: () => "Financiamiento. Top 3 financiados y desfinanciados" }, { id: "main", label: "Gráfico principal", description: "Puente presupuestario, crédito vigente o porcentaje ejecutado.", canvas: "#budget-chart", title: () => $("#chart-title").textContent }, { id: "financing-composition", label: "Composición por fuente", description: "Participación de cada fuente en el crédito vigente.", canvas: "#financing-composition-chart", title: () => "Participación en el crédito vigente", compact: true }, { id: "financing-execution", label: "Ejecución por fuente", description: "Porcentaje ejecutado de cada origen de fondos.", canvas: "#financing-execution-chart", title: () => "Porcentaje ejecutado por fuente" }, { id: "contribution", label: "Contribución a las modificaciones", description: "Rubros que explican los cambios del crédito.", canvas: "#contribution-chart", title: () => "Contribución a las modificaciones" }] },
    resources: { title: "Ejecución de recursos", context: "#resource-summary-context", period: [...resourceSelectedPeriods].sort((a, b) => date({ fecha_corte: a }) - date({ fecha_corte: b })).at(-1), metrics: [["Recurso vigente", "#resource-metric-current", "#resource-current-note"], ["Recurso percibido", "#resource-metric-perceived", "#resource-perceived-note"], ["% recaudado", "#resource-metric-rate", "#resource-rate-note"]], charts: [{ id: "main", label: "Gráfico principal", description: "Visualización activa de recaudación, ingresos, modificaciones o recurso vigente.", canvas: "#resource-chart", title: () => $("#resource-chart-title").textContent }, { id: "growth", label: "Ingresos del mes", description: "Rubros que explican la variación mensual.", canvas: "#resource-growth-chart", title: () => "Rubros que explican los ingresos del mes" }, { id: "origin", label: "Procedencia de los recursos", description: "Composición del recurso percibido.", canvas: "#resource-origin-chart", title: () => "Procedencia del recurso percibido", compact: true }, { id: "concentration", label: "Concentración de la recaudación", description: "Participación de las cinco categorías principales y otros conceptos.", canvas: "#resource-concentration-chart", title: () => "Principales conceptos recaudadores", compact: true }] },
    funds: { title: "Fondos Especiales", context: "#fund-summary-context", period: [...fundSelectedPeriods].sort((a, b) => date({ fecha_corte: a }) - date({ fecha_corte: b })).at(-1), metrics: [["Recurso vigente", "#fund-metric-current", "#fund-current-note"], ["Recurso percibido", "#fund-metric-perceived", "#fund-perceived-note"], ["Gasto comprometido", "#fund-metric-committed", "#fund-committed-note"], ["Gasto pagado", "#fund-metric-paid", "#fund-paid-note"], ["Percibido menos pagado", "#fund-metric-balance", "#fund-balance-note"]], charts: [{ id: "main", label: "Gráfico principal", description: "Visualización activa de flujo, acumulado u origen.", canvas: "#fund-chart", title: () => $("#fund-chart-title").textContent }, { id: "origin", label: "Participación por origen", description: "Composición de los recursos percibidos.", canvas: "#fund-origin-chart", title: () => "Participación por origen", compact: true }] },
  };
  return configs[view];
}
function canvasAvailable(selector) { const canvas = $(selector); return Boolean(canvas && !canvas.hidden && canvas.width && canvas.height); }
function openDownloadDialog(view) {
  activeDownloadView = view; const config = downloadConfig(view), dialog = $("#download-dialog");
  $("#download-dialog-title").textContent = `Crear resumen · ${config.title}`; $("#download-error").hidden = true;
  const chartOptions = config.charts.map((chart) => { const available = canvasAvailable(chart.canvas); return `<label><input type="checkbox" value="${chart.id}" ${available ? "" : "disabled"}><span>${escapeHtml(chart.label)}</span><small>${escapeHtml(available ? chart.description : "No disponible para la selección actual.")}</small></label>`; }).join("");
  $("#download-options").innerHTML = `<label><input type="checkbox" value="summary" checked><span>Tarjetas del resumen</span><small>Indicadores, período y filtros aplicados.</small></label>${chartOptions}`;
  dialog.showModal();
}
function wrapCanvasText(context, text, x, y, maxWidth, lineHeight, maxLines = 2) {
  const words = String(text || "").split(/\s+/); let line = "", lines = 0;
  for (const word of words) { const next = line ? `${line} ${word}` : word; if (context.measureText(next).width > maxWidth && line) { context.fillText(line, x, y + lines * lineHeight); lines += 1; line = word; if (lines === maxLines - 1) break; } else line = next; }
  if (line && lines < maxLines) context.fillText(line, x, y + lines * lineHeight, maxWidth);
}
function exportDashboardImage(view, selectedItems) {
  const config = downloadConfig(view), includeSummary = selectedItems.includes("summary"), charts = config.charts.filter((chart) => selectedItems.includes(chart.id) && canvasAvailable(chart.canvas)).map((chart) => ({ ...chart, exportHeight: chart.compact ? 330 : 455 }));
  const margin = 64, gap = 18, cardHeight = 150, summaryHeight = includeSummary ? 52 + Math.ceil(config.metrics.length / 3) * (cardHeight + gap) : 0, chartsHeight = charts.reduce((total, chart) => total + chart.exportHeight, 0);
  const exportWidth = 1200, exportHeight = 230 + summaryHeight + chartsHeight + 76, exportScale = 2, canvas = document.createElement("canvas"), context = canvas.getContext("2d"); canvas.width = exportWidth * exportScale; canvas.height = exportHeight * exportScale; context.scale(exportScale, exportScale); context.imageSmoothingEnabled = true; context.imageSmoothingQuality = "high";
  context.fillStyle = "#f3f6fa"; context.fillRect(0, 0, exportWidth, exportHeight); const gradient = context.createLinearGradient(0, 0, exportWidth, 0); gradient.addColorStop(0, "#0b365b"); gradient.addColorStop(1, "#1264a3"); context.fillStyle = gradient; context.fillRect(0, 0, exportWidth, 210);
  context.fillStyle = "#bfdef5"; context.font = "700 18px system-ui, sans-serif"; context.fillText("MUNICIPALIDAD DE SANTA FE", margin, 42); context.fillStyle = "#fff"; context.font = "700 40px system-ui, sans-serif"; context.fillText(config.title, margin, 92);
  context.fillStyle = "#d8e9f7"; context.font = "400 16px system-ui, sans-serif"; wrapCanvasText(context, $(config.context).textContent, margin, 128, exportWidth - margin * 2, 24, 3); context.font = "600 15px system-ui, sans-serif"; context.fillText(updatedLabel(config.period), margin, 188);
  let y = 238;
  if (includeSummary) { context.textAlign = "left"; context.fillStyle = "#15233b"; context.font = "700 24px system-ui, sans-serif"; context.fillText("Indicadores principales", margin, y + 24); y += 52; const cardWidth = (exportWidth - margin * 2 - gap * 2) / 3; config.metrics.forEach(([label, valueSelector, noteSelector], index) => { const col = index % 3, row = Math.floor(index / 3), x = margin + col * (cardWidth + gap), cardY = y + row * (cardHeight + gap), centerX = x + cardWidth / 2; context.fillStyle = "#fff"; context.beginPath(); context.roundRect(x, cardY, cardWidth, cardHeight, 14); context.fill(); context.textAlign = "center"; context.fillStyle = "#60708a"; context.font = "600 17px system-ui, sans-serif"; context.fillText(label, centerX, cardY + 36); context.fillStyle = "#15233b"; context.font = "700 27px system-ui, sans-serif"; context.fillText($(valueSelector).textContent, centerX, cardY + 82, cardWidth - 40); context.fillStyle = "#60708a"; context.font = "400 13px system-ui, sans-serif"; wrapCanvasText(context, $(noteSelector).textContent, centerX, cardY + 114, cardWidth - 40, 17, 2); }); y += Math.ceil(config.metrics.length / 3) * (cardHeight + gap); }
  charts.forEach((chart) => { const source = $(chart.canvas), chartHeight = chart.exportHeight, panelWidth = exportWidth - margin * 2; context.fillStyle = "#fff"; context.beginPath(); context.roundRect(margin, y, panelWidth, chartHeight - gap, 14); context.fill(); context.fillStyle = "#15233b"; context.font = "700 22px system-ui, sans-serif"; context.textAlign = "center"; context.fillText(chart.title(), exportWidth / 2, y + 38); const maxWidth = panelWidth - 48, maxHeight = chartHeight - 88, naturalWidth = source.clientWidth || source.width / 2, naturalHeight = source.clientHeight || source.height / 2, fit = Math.min(1, maxWidth / naturalWidth, maxHeight / naturalHeight), targetWidth = naturalWidth * fit, targetHeight = naturalHeight * fit, targetX = (exportWidth - targetWidth) / 2, targetY = y + 58 + (maxHeight - targetHeight) / 2; context.drawImage(source, targetX, targetY, targetWidth, targetHeight); y += chartHeight; });
  context.textAlign = "left"; context.fillStyle = "#60708a"; context.font = "400 14px system-ui, sans-serif"; context.fillText("Fuente: Portal de Transparencia de la Municipalidad de Santa Fe", margin, exportHeight - 32);
  canvas.toBlob((blob) => { if (!blob) return; const url = URL.createObjectURL(blob), anchor = document.createElement("a"), filePeriod = (config.period || "santa-fe").replaceAll("/", "-"); anchor.href = url; anchor.download = `presupuesto-${view}-${filePeriod}.png`; anchor.click(); URL.revokeObjectURL(url); }, "image/png");
}

function resourcePeriods() { return unique(resourceData.map((row) => row.fecha_corte)).sort((a, b) => date({ fecha_corte: a }) - date({ fecha_corte: b })); }
function resourceTotals(rows) {
  return {
    estimated: sum(rows, "recurso_estimado_centavos"), current: sum(rows, "recurso_vigente_centavos"), accrued: sum(rows, "recurso_devengado_centavos"),
    perceived: sum(rows, "recurso_percibido_centavos"), gap: sum(rows, "devengado_menos_percibido_centavos"),
  };
}
function collectionPercent(perceived, current) { return current > 0 ? perceived / current * 100 : null; }
function renderResourceOptionButtons() {
  const majorOptions = [...new Map(resourceData.map((row) => [row.rubro_mayor_codigo, { code: row.rubro_mayor_codigo, name: row.rubro_mayor_nombre }])).values()].sort((a, b) => a.code.localeCompare(b.code, "es", { numeric: true })), majorNames = majorOptions.map((option) => option.name);
  const detailRows = resourceSelectedMajors.size ? resourceData.filter((row) => resourceSelectedMajors.has(row.rubro_mayor_nombre)) : [];
  const detailNames = unique(detailRows.map((row) => row.rubro_nombre));
  resourceSelectedDetails = new Set([...resourceSelectedDetails].filter((name) => detailNames.includes(name)));
  const checks = (names, selected, type) => names.length ? names.map((name) => `<label class="resource-check-option ${selected.has(name) ? "active" : ""}"><input type="checkbox" data-resource-filter="${type}" data-value="${escapeHtml(name)}" ${selected.has(name) ? "checked" : ""}><span>${escapeHtml(name)}</span></label>`).join("") : '<span class="multi-chip-empty">No hay opciones para esta combinación.</span>';
  $("#resource-major-options").innerHTML = checks(majorNames, resourceSelectedMajors, "major");
  const groupedDetails = new Map(); detailRows.forEach((row) => { const group = groupedDetails.get(row.rubro_mayor_nombre) || new Map(); group.set(row.rubro_codigo, row.rubro_nombre); groupedDetails.set(row.rubro_mayor_nombre, group); });
  $("#resource-detail-options").innerHTML = majorOptions.filter((option) => groupedDetails.has(option.name)).map((option) => { const names = [...groupedDetails.get(option.name).entries()].sort(([codeA], [codeB]) => codeA.localeCompare(codeB, "es", { numeric: true })).map(([, name]) => name); return `<section class="resource-detail-group"><div class="resource-detail-group-heading"><h3>${escapeHtml(option.name)}</h3><span class="resource-detail-count">${names.length} ${names.length === 1 ? "detalle" : "detalles"}</span></div><div class="resource-detail-checks">${checks(names, resourceSelectedDetails, "detail")}</div></section>`; }).join("") || '<span class="multi-chip-empty">Seleccioná uno o más rubros para ver y combinar sus detalles.</span>';
}
function fillResourceFilters() {
  resourceSelectedPeriods = new Set(resourcePeriods());
  const byYear = new Map();
  resourcePeriods().forEach((period) => { const year = period.split("/")[2]; byYear.set(year, [...(byYear.get(year) || []), period]); });
  $("#resource-period-filter").innerHTML = [...byYear.entries()].map(([year, yearPeriods]) => periodYearMarkup(year, yearPeriods, "data-resource-year", "data-resource-period")).join("");
  renderResourceOptionButtons();
}
function resourceFilteredRows(includeAllPeriods = false) {
  return resourceData.filter((row) => (includeAllPeriods || resourceSelectedPeriods.has(row.fecha_corte)) && (!resourceSelectedMajors.size || resourceSelectedMajors.has(row.rubro_mayor_nombre)) && (!resourceSelectedDetails.size || resourceSelectedDetails.has(row.rubro_nombre)));
}
function aggregateResourcePeriods(rows) {
  const grouped = new Map();
  rows.forEach((row) => { const values = grouped.get(row.fecha_corte) || { period: row.fecha_corte, estimated: 0, current: 0, accrued: 0, perceived: 0 }; values.estimated += cents(row, "recurso_estimado_centavos"); values.current += cents(row, "recurso_vigente_centavos"); values.accrued += cents(row, "recurso_devengado_centavos"); values.perceived += cents(row, "recurso_percibido_centavos"); grouped.set(row.fecha_corte, values); });
  return [...grouped.values()].sort((a, b) => date({ fecha_corte: a.period }) - date({ fecha_corte: b.period }));
}
function resourceContext(period) {
  const selection = (items, allLabel) => !items.size ? allLabel : items.size <= 2 ? [...items].join(" + ") : `${items.size} seleccionados`;
  return `Período: ${period ? labelPeriod(period) : "sin selección"} · Rubros: ${selection(resourceSelectedMajors, "Todos")} · Detalles: ${selection(resourceSelectedDetails, "Todos")}`;
}
function renderResourceMetrics(latestRows, previousRows, latestPeriod, previousPeriod) {
  const values = resourceTotals(latestRows), previous = previousRows ? resourceTotals(previousRows) : null, rate = collectionPercent(values.perceived, values.current), expected = latestPeriod ? Number(latestPeriod.split("/")[1]) * 100 / 12 : null;
  $("#resource-metric-current").textContent = formatCents(values.current); $("#resource-metric-perceived").textContent = formatCents(values.perceived); $("#resource-metric-rate").textContent = formatPercent(rate);
  const setNote = (selector, text, value) => { const element = $(selector); element.classList.remove("positive", "negative"); element.textContent = text; if (value !== null && value !== 0) element.classList.add(value > 0 ? "positive" : "negative"); };
  const modification = values.current - values.estimated;
  setNote("#resource-current-note", `Vs. recurso estimado: ${signedVariation(modification, values.estimated)}`, modification);
  const perceivedChange = previous ? values.perceived - previous.perceived : null;
  setNote("#resource-perceived-note", previousPeriod && perceivedChange !== null ? `Ingresado desde ${labelPeriod(previousPeriod)}: ${signedVariation(perceivedChange, previous.perceived)}` : "Sin período previo seleccionado", perceivedChange);
  const rateDifference = rate === null || expected === null ? null : rate - expected;
  setNote("#resource-rate-note", rateDifference === null ? "Sin período" : `${rateDifference >= 0 ? "+" : "−"}${Math.abs(rateDifference).toLocaleString("es-AR", { maximumFractionDigits: 1 })} p.p. frente al ritmo esperado`, rateDifference);
  $("#resource-summary-context").textContent = resourceContext(latestPeriod);
}
function renderResourceQuality() {
  const row = resourceData[0], container = $("#resource-quality-note");
  if (!row || row.total_general_reconcilia !== "no") { container.hidden = true; return; }
  const match = row.diferencias_total_general_centavos.match(/recurso_devengado=(-?\d+)/), difference = match ? Math.abs(Number(match[1])) : 0;
  container.hidden = false;
  container.innerHTML = `<strong>Control de calidad del documento fuente</strong><span>La suma de los conceptos es ${formatExactCents(difference)} menor que el TOTAL GENERAL impreso en devengado y percibido. La diferencia se repite en los nueve PDF; se muestran los conceptos extraídos sin alterar.</span>`;
}
function renderResourceChartReading(values) {
  const latest = values.at(-1), previous = values.at(-2), title = $("#resource-reading-title"), value = $("#resource-reading-value"), text = $("#resource-reading-text"), context = $("#resource-reading-context");
  if (!latest) { title.textContent = "Sin información disponible"; value.textContent = "—"; text.textContent = "Modificá los filtros o seleccioná al menos un período."; context.textContent = ""; return; }
  if (resourceActiveChart === "collection") {
    const difference = latest.rate === null ? null : latest.rate - latest.expected;
    title.textContent = "Nivel de recaudación"; value.textContent = formatPercent(latest.rate); text.textContent = difference === null ? "No hay recurso vigente para calcular el porcentaje." : `El ritmo lineal esperado a esta altura del año es ${formatPercent(latest.expected)}. La selección está ${Math.abs(difference).toLocaleString("es-AR", { maximumFractionDigits: 1 })} puntos ${difference >= 0 ? "por encima" : "por debajo"} de esa referencia.`;
  } else if (resourceActiveChart === "income") {
    const change = previous ? latest.monthlyPerceived - previous.monthlyPerceived : null;
    title.textContent = "Ingresos del último mes"; value.textContent = formatCents(latest.monthlyPerceived); text.textContent = change === null ? "Es el ingreso registrado desde el cierre anterior." : `Frente al movimiento del mes anterior, representa ${signedVariation(change, previous.monthlyPerceived)}.`;
  } else if (resourceActiveChart === "modification") {
    title.textContent = "Última modificación"; value.textContent = `${latest.monthlyModification >= 0 ? "+" : "−"}${formatCents(Math.abs(latest.monthlyModification))}`; text.textContent = `El cambio acumulado entre el recurso vigente y el estimado es ${latest.modification >= 0 ? "+" : "−"}${formatCents(Math.abs(latest.modification))}.`;
  } else {
    const change = previous ? latest.current - previous.current : latest.current - latest.estimated;
    title.textContent = "Recurso vigente actual"; value.textContent = formatCents(latest.current); text.textContent = `${previous ? `Frente a ${labelPeriod(previous.period)}` : "Frente al recurso estimado"}, la variación es ${signedVariation(change, previous?.current || latest.estimated)}.`;
  }
  value.classList.toggle("negative", resourceActiveChart === "income" ? latest.monthlyPerceived < 0 : resourceActiveChart === "modification" ? latest.monthlyModification < 0 : false);
  context.textContent = resourceContext(latest.period);
}
function renderResourceChart(rows) {
  const selected = aggregateResourcePeriods(rows), all = aggregateResourcePeriods(resourceFilteredRows(true)), allIndex = new Map(all.map((value, index) => [value.period, index])), canvas = $("#resource-chart"), empty = $("#resource-chart-empty");
  if (resourceChart) { resourceChart.destroy(); resourceChart = null; }
  empty.hidden = Boolean(selected.length); canvas.hidden = !selected.length;
  if (!selected.length) { empty.textContent = "No hay datos para esta selección."; renderResourceChartReading([]); return; }
  const values = selected.map((value) => { const index = allIndex.get(value.period), previous = index > 0 ? all[index - 1] : null; return { ...value, rate: collectionPercent(value.perceived, value.current), accruedRate: collectionPercent(value.accrued, value.current), expected: Number(value.period.split("/")[1]) * 100 / 12, monthlyPerceived: value.perceived - (previous?.perceived || 0), modification: value.current - value.estimated, monthlyModification: (value.current - value.estimated) - (previous ? previous.current - previous.estimated : 0) }; });
  renderResourceChartReading(values);
  let type = "line", datasets, y, tooltipFormatter, labels = values.map((value) => labelPeriod(value.period));
  if (resourceActiveChart === "collection") {
    datasets = [
      { label: "% percibido", data: values.map((value) => value.rate), borderColor: "#008a81", backgroundColor: "#008a81", borderWidth: 3, pointRadius: 4, tension: .25 },
      { label: "% devengado", data: values.map((value) => value.accruedRate), borderColor: "#1264a3", backgroundColor: "#1264a3", borderWidth: 2, pointRadius: 3, tension: .25 },
      { label: "Ritmo esperado", data: values.map((value) => value.expected), borderColor: "#d59a13", backgroundColor: "#d59a13", borderWidth: 2, borderDash: [7, 6], pointRadius: 3 },
    ];
    const maximum = Math.max(100, Math.ceil(Math.max(...values.flatMap((value) => [value.rate || 0, value.accruedRate || 0, value.expected])) / 25) * 25); y = { min: 0, max: maximum, ticks: { stepSize: 25, callback: (value) => `${value}%` } }; tooltipFormatter = (context) => `${context.dataset.label}: ${formatPercent(context.parsed.y)}`;
    $("#resource-chart-title").textContent = "Recaudación y ritmo esperado"; $("#resource-chart-legend").innerHTML = '<span class="legend-resource-perceived"></span>Percibido <span class="legend-resource-accrued"></span>Devengado <span class="legend-expected"></span>Esperado'; $("#resource-chart-note").textContent = "El percibido mide dinero ingresado; el devengado, derechos de cobro reconocidos. La distancia entre ambas líneas ayuda a leer demoras o anticipos de cobranza.";
  } else if (resourceActiveChart === "income") {
    type = "bar"; datasets = [
      { label: "Percibido del mes", data: values.map((value) => value.monthlyPerceived), backgroundColor: "rgba(0, 138, 129, .82)", borderRadius: 5, maxBarThickness: 64 },
    ]; y = { beginAtZero: true, ticks: { callback: formatAxisAmount } }; tooltipFormatter = (context) => `${context.dataset.label}: ${context.parsed.y >= 0 ? "+" : ""}${formatCents(context.parsed.y)}`;
    $("#resource-chart-title").textContent = "Ingresos percibidos en cada mes"; $("#resource-chart-legend").innerHTML = '<span class="legend-resource-perceived"></span>Percibido mensual'; $("#resource-chart-note").textContent = "Cada barra muestra el dinero ingresado desde el cierre anterior, no el importe acumulado del informe.";
  } else if (resourceActiveChart === "modification") {
    type = "bar"; const largest = Math.max(...values.flatMap((value) => [Math.abs(value.monthlyModification), Math.abs(value.modification)]), 1), step = niceStep(largest / 3), limit = Math.ceil(largest / step) * step;
    datasets = [
      { type: "bar", label: "Cambio mensual", data: values.map((value) => value.monthlyModification), backgroundColor: values.map((value) => value.monthlyModification >= 0 ? "#26905f" : "#c74c56"), borderRadius: 5, order: 1 },
      { type: "line", label: "Modificación acumulada", data: values.map((value) => value.modification), borderColor: "rgba(18, 100, 163, .55)", backgroundColor: "rgba(18, 100, 163, .55)", borderWidth: 2, pointRadius: 3, tension: .25, order: 2 },
    ]; y = { min: -limit, max: limit, ticks: { stepSize: step, callback: formatAxisAmount } }; tooltipFormatter = (context) => `${context.dataset.label}: ${context.parsed.y >= 0 ? "+" : ""}${formatCents(context.parsed.y)}`;
    $("#resource-chart-title").textContent = "Cambios en la estimación de recursos"; $("#resource-chart-legend").innerHTML = '<span class="legend-positive"></span>Aumento mensual <span class="legend-negative"></span>Reducción mensual <span class="legend-cumulative"></span>Acumulado'; $("#resource-chart-note").textContent = "Cada barra compara la modificación acumulada con el mes anterior; la línea muestra la diferencia total entre vigente y estimado.";
  } else {
    const projectValue = projectResourceAmount(), hasProjectResource = projectValue !== null; if (hasProjectResource) labels.push("Proyecto 2027");
    type = "bar"; datasets = [{ label: "Recurso vigente", data: [...values.map((value) => value.current), ...(hasProjectResource ? [projectValue] : [])], backgroundColor: [...values.map(() => "#174f7c"), ...(hasProjectResource ? [budgetProjectPattern()] : [])], borderColor: [...values.map(() => "transparent"), ...(hasProjectResource ? ["#9a7711"] : [])], borderWidth: [...values.map(() => 0), ...(hasProjectResource ? [1] : [])], borderRadius: 6, maxBarThickness: 64 }]; y = { beginAtZero: true, ticks: { callback: formatAxisAmount } }; tooltipFormatter = (context) => `${context.label === "Proyecto 2027" ? "Proyecto de Presupuesto" : "Recurso vigente"}: ${formatCents(context.parsed.y)}${context.label === "Proyecto 2027" ? " · monto anual, no recaudación" : ""}`;
    $("#resource-chart-title").textContent = "Evolución del recurso vigente"; $("#resource-chart-legend").innerHTML = `<span class="legend-current"></span>Recurso vigente de cada cierre${hasProjectResource ? ' <span class="legend-project"></span>Proyecto de Presupuesto 2027' : ""}`; $("#resource-chart-note").textContent = hasProjectResource ? "Las barras mensuales muestran cierres reales de 2026. La última barra rayada es la estimación anual del Proyecto de Presupuesto 2027; no es recurso percibido ni devengado. Los próximos cierres de 2026 se ubicarán antes de esa barra." : "El concepto seleccionado no figura como partida individual en el Proyecto de Presupuesto 2027; no se reemplaza esa ausencia por cero.";
  }
  if (typeof Chart === "undefined") { canvas.hidden = true; empty.hidden = false; empty.textContent = "No se pudo cargar la biblioteca de gráficos."; return; }
  resourceChart = new Chart(canvas, { type, data: { labels, datasets }, plugins: [mainBarValueLabelsPlugin], options: { responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false }, layout: { padding: { top: resourceShowValues && type === "bar" ? 36 : 4, bottom: resourceShowValues && type === "bar" ? 16 : 0 } }, plugins: { legend: { display: false }, mainBarValueLabels: { display: resourceShowValues && type === "bar" }, tooltip: { backgroundColor: "#fff", titleColor: "#15233b", bodyColor: "#46556d", borderColor: "#c7d5e2", borderWidth: 1, padding: 12, callbacks: { label: tooltipFormatter } } }, scales: { x: { grid: { display: false }, border: { display: false } }, y: { ...y, border: { display: false }, grid: { color: (context) => context.tick.value === 0 ? "#526176" : "#dce3eb", lineWidth: (context) => context.tick.value === 0 ? 2 : 1 }, ticks: { ...y.ticks, color: "#60708a", padding: 10 } } } } });
}
function resourceAmountCell(value, total) { return `<td class="number">${formatCents(value)}<small class="cell-share">(${columnShare(value, total)} del total)</small></td>`; }
function renderResourceTable(rows, latestPeriod) {
  const latestRows = rows.filter((row) => row.fecha_corte === latestPeriod), overall = resourceTotals(latestRows), groups = new Map();
  latestRows.forEach((row) => { const key = row.rubro_mayor_nombre, group = groups.get(key) || []; group.push(row); groups.set(key, group); });
  const ordered = [...groups.entries()].sort((a, b) => resourceTotals(b[1]).perceived - resourceTotals(a[1]).perceived), projectTotal = projectResourceAmount();
  const pageState = paginate(ordered, resourceTablePage); resourceTablePage = pageState.page;
  $("#resource-detail-table").innerHTML = pageState.items.map(([label, group]) => {
    const open = resourceExpandedMajors.has(label), values = resourceTotals(group), rate = collectionPercent(values.perceived, values.current);
    const children = open ? [...group].sort((a, b) => cents(b, "recurso_percibido_centavos") - cents(a, "recurso_percibido_centavos")).map((row) => { const child = resourceTotals([row]), childRate = collectionPercent(child.perceived, child.current), origin = row.procedencia_nombre || "Sin procedencia informada", projectValue = projectResourceAmountForCodes([row.rubro_codigo]); return `<tr class="breakdown-row"><td></td><td><strong>${escapeHtml(row.rubro_nombre)}</strong><small>${escapeHtml(origin)}</small></td>${resourceAmountCell(child.estimated, overall.estimated)}${resourceAmountCell(child.current, overall.current)}${resourceAmountCell(child.accrued, overall.accrued)}${resourceAmountCell(child.perceived, overall.perceived)}<td class="number"><span class="execution-pill execution-${executionAssessment({ accrued: child.perceived, current: child.current }, latestPeriod).status}">${formatPercent(childRate)}</span></td>${projectAmountCell(projectValue, projectTotal, "No figura en el proyecto")}</tr>`; }).join("") : "";
    const majorProjectRows = projectBudgetData.recursos.filter((row) => row.rubro_mayor_codigo === group[0]?.rubro_mayor_codigo), projectValue = resourceSelectedDetails.size ? projectResourceAmountForCodes(group.map((row) => row.rubro_codigo)) : majorProjectRows.length ? majorProjectRows.reduce((total, row) => total + Number(row.monto_centavos || 0), 0) : null;
    return `<tr class="secretary-total"><td><button class="expand-row resource-expand-row" type="button" data-resource-major="${escapeHtml(label)}" aria-expanded="${open}"><span>${open ? "▾" : "▸"}</span>${escapeHtml(label)}</button></td><td>Total del rubro</td>${resourceAmountCell(values.estimated, overall.estimated)}${resourceAmountCell(values.current, overall.current)}${resourceAmountCell(values.accrued, overall.accrued)}${resourceAmountCell(values.perceived, overall.perceived)}<td class="number"><span class="execution-pill execution-${executionAssessment({ accrued: values.perceived, current: values.current }, latestPeriod).status}">${formatPercent(rate)}</span></td>${projectAmountCell(projectValue, projectTotal, "No figura en el proyecto")}</tr>${children}`;
  }).join("");
  renderPagination("#resource-pagination", pageState, "resources", ordered.length);
  $("#resource-table-note").textContent = latestPeriod ? `Valores acumulados a ${labelPeriod(latestPeriod)}. La columna rayada muestra la estimación anual del Proyecto de Presupuesto 2027; no es recaudación. Los porcentajes entre paréntesis muestran la participación de cada rubro o concepto sobre el total visible de la columna.` : "No hay datos para mostrar.";
}
function resourceMajorLabel(row) { return row.rubro_mayor_nombre; }
function resourceOriginCategory(row) {
  const value = row.procedencia_nombre.toLocaleLowerCase("es");
  if (value.includes("municipal")) return "Origen municipal";
  if (value.includes("provincial")) return "Origen provincial";
  if (value.includes("nacional")) return "Origen nacional";
  if (value.includes("otros")) return "Otros orígenes";
  return "Sin procedencia consignada";
}
function resourceRankingHtml(items, valueRenderer, emptyMessage) {
  if (!items.length) return `<li class="ranking-empty">${escapeHtml(emptyMessage)}</li>`;
  return items.map((item, index) => `<li><span class="ranking-position">${index + 1}</span><div><strong title="${escapeHtml(item.label)}">${escapeHtml(item.label)}</strong><small>${valueRenderer(item)}</small></div></li>`).join("");
}
function renderResourceGrowth(latestRows, previousRows, latestPeriod, previousPeriod, renderGraph) {
  if (resourceGrowthChart) { resourceGrowthChart.destroy(); resourceGrowthChart = null; }
  const note = $("#resource-growth-note"), canvas = $("#resource-growth-chart");
  if (!latestPeriod || !previousPeriod || !previousRows) { note.textContent = "Seleccioná al menos dos períodos para calcular el ingreso del mes."; canvas.hidden = true; return; }
  const labelForRow = resourceGrowthDimension === "detail" ? (row) => row.rubro_nombre : resourceMajorLabel;
  const aggregate = (rows) => { const groups = new Map(); rows.forEach((row) => groups.set(labelForRow(row), (groups.get(labelForRow(row)) || 0) + cents(row, "recurso_percibido_centavos"))); return groups; };
  const current = aggregate(latestRows), previous = aggregate(previousRows), labels = new Set([...current.keys(), ...previous.keys()]);
  const allItems = [...labels].map((label) => ({ label, value: (current.get(label) || 0) - (previous.get(label) || 0) })).filter((item) => item.value !== 0).sort((a, b) => b.value - a.value), monthlyTotal = allItems.reduce((total, item) => total + item.value, 0);
  const items = allItems.slice(0, 8).map((item) => ({ ...item, share: monthlyTotal ? item.value / monthlyTotal * 100 : null }));
  note.textContent = `Variación del recurso percibido por ${resourceGrowthDimension === "detail" ? "detalle" : "rubro"} entre ${labelPeriod(previousPeriod)} y ${labelPeriod(latestPeriod)}. Los montos se expresan en miles de millones de pesos.`;
  canvas.hidden = !items.length;
  if (!renderGraph || !items.length || typeof Chart === "undefined") return;
  resourceGrowthChart = new Chart(canvas, { type: "bar", data: { labels: items.map((item) => item.label), datasets: [{ data: items.map((item) => item.value), shares: items.map((item) => item.share), backgroundColor: items.map((item) => item.value >= 0 ? "#26905f" : "#c74c56"), borderRadius: 4 }] }, plugins: [resourceGrowthLabelsPlugin], options: { indexAxis: "y", responsive: true, maintainAspectRatio: false, layout: { padding: { right: 125, left: 10 } }, plugins: { legend: { display: false }, tooltip: { callbacks: { label: (context) => `${context.parsed.x >= 0 ? "+" : ""}${formatCents(context.parsed.x)} (${formatPercent(items[context.dataIndex].share)})` } } }, scales: { x: { grid: { color: (context) => context.tick.value === 0 ? "#526176" : "#e3e8ef" }, ticks: { display: false }, border: { display: false } }, y: { grid: { display: false }, ticks: { font: { size: 10 }, callback(value) { const label = this.getLabelForValue(value); return label.length > 30 ? `${label.slice(0, 29)}…` : label; } } } } } });
}
function renderResourceOrigins(latestRows, renderGraph) {
  if (resourceOriginChart) { resourceOriginChart.destroy(); resourceOriginChart = null; }
  const groups = new Map(); latestRows.forEach((row) => groups.set(resourceOriginCategory(row), (groups.get(resourceOriginCategory(row)) || 0) + cents(row, "recurso_percibido_centavos")));
  const colors = { "Origen municipal": "#008a81", "Origen provincial": "#438dcc", "Origen nacional": "#7b3fc6", "Otros orígenes": "#e0a71b", "Sin procedencia consignada": "#9aa7b7" };
  const items = [...groups.entries()].map(([label, value]) => ({ label, value, color: colors[label] })).filter((item) => item.value !== 0).sort((a, b) => b.value - a.value), total = items.reduce((sumValue, item) => sumValue + item.value, 0);
  $("#resource-origin-legend").innerHTML = items.length ? items.map((item) => `<li><i style="background:${item.color}"></i><span>${escapeHtml(item.label)}</span><strong>${columnShare(item.value, total)}</strong><small>${formatCents(item.value)}</small></li>`).join("") : '<li class="ranking-empty">Sin recursos percibidos para esta selección.</li>';
  const canvas = $("#resource-origin-chart"); canvas.hidden = !items.length;
  if (!renderGraph || !items.length || typeof Chart === "undefined") return;
  resourceOriginChart = new Chart(canvas, { type: "doughnut", data: { labels: items.map((item) => item.label), datasets: [{ data: items.map((item) => item.value), backgroundColor: items.map((item) => item.color), borderColor: "#fff", borderWidth: 3, hoverOffset: 5 }] }, options: { responsive: true, maintainAspectRatio: false, cutout: "66%", plugins: { legend: { display: false }, tooltip: { callbacks: { label: (context) => `${context.label}: ${formatCents(context.parsed)} (${columnShare(context.parsed, total)})` } } } } });
}
function renderResourcePace(latestRows, latestPeriod) {
  const expected = latestPeriod ? Number(latestPeriod.split("/")[1]) * 100 / 12 : null, groups = new Map();
  latestRows.forEach((row) => { const label = resourceMajorLabel(row), group = groups.get(label) || []; group.push(row); groups.set(label, group); });
  const items = [...groups.entries()].map(([label, rows]) => { const values = resourceTotals(rows), rate = collectionPercent(values.perceived, values.current); return { label, rate, difference: rate === null || expected === null ? null : rate - expected }; }).filter((item) => item.difference !== null);
  const behind = items.filter((item) => item.difference < 0).sort((a, b) => a.difference - b.difference).slice(0, 5), ahead = items.filter((item) => item.difference >= 0).sort((a, b) => b.difference - a.difference).slice(0, 5);
  $("#resource-pace-note").textContent = expected === null ? "Sin período seleccionado." : `Ritmo lineal de referencia a ${labelPeriod(latestPeriod)}: ${formatPercent(expected)} del recurso vigente.`;
  const renderer = (item) => `${formatPercent(item.rate)} · ${item.difference >= 0 ? "+" : "−"}${Math.abs(item.difference).toLocaleString("es-AR", { maximumFractionDigits: 1 })} p.p.`;
  $("#resource-pace-behind").innerHTML = resourceRankingHtml(behind, renderer, "No hay rubros por debajo del ritmo."); $("#resource-pace-ahead").innerHTML = resourceRankingHtml(ahead, renderer, "No hay rubros por encima del ritmo.");
}
function renderResourceConcentration(latestRows, renderGraph) {
  if (resourceConcentrationChart) { resourceConcentrationChart.destroy(); resourceConcentrationChart = null; }
  const groups = new Map(); latestRows.forEach((row) => groups.set(row.rubro_nombre, (groups.get(row.rubro_nombre) || 0) + cents(row, "recurso_percibido_centavos")));
  const ranked = [...groups.entries()].map(([label, value]) => ({ label, value })).filter((item) => item.value > 0).sort((a, b) => b.value - a.value), total = ranked.reduce((sumValue, item) => sumValue + item.value, 0), top = ranked.slice(0, 5), otherValue = ranked.slice(5).reduce((sumValue, item) => sumValue + item.value, 0);
  const colors = ["#1264a3", "#008a81", "#7b3fc6", "#e0a71b", "#c45059", "#9aa7b7"], items = [...top, ...(otherValue > 0 ? [{ label: "Otros", value: otherValue }] : [])].map((item, index) => ({ ...item, share: total ? item.value / total * 100 : 0, color: colors[index] })), topShare = total ? top.reduce((sumValue, item) => sumValue + item.value, 0) / total * 100 : null;
  $("#resource-concentration-note").textContent = topShare === null ? "No hay recursos percibidos para esta selección." : `Las 5 categorías principales explican el ${formatPercent(topShare)} de lo recaudado.`;
  const canvas = $("#resource-concentration-chart"); canvas.hidden = !items.length;
  if (!renderGraph || !items.length || typeof Chart === "undefined") return;
  resourceConcentrationChart = new Chart(canvas, { type: "bar", data: { labels: ["Composición"], datasets: items.map((item) => ({ label: item.label, data: [item.share], rawValue: item.value, backgroundColor: item.color, borderColor: "#fff", borderWidth: 1, borderRadius: 3, barThickness: 40 })) }, options: { indexAxis: "y", responsive: true, maintainAspectRatio: false, interaction: { mode: "nearest", intersect: true }, plugins: { legend: { position: "bottom", labels: { boxWidth: 10, boxHeight: 10, padding: 12, color: "#46556d", font: { size: 10 } } }, tooltip: { backgroundColor: "#fff", titleColor: "#15233b", bodyColor: "#46556d", borderColor: "#c7d5e2", borderWidth: 1, padding: 11, callbacks: { label: (context) => `${context.dataset.label}: ${formatCents(context.dataset.rawValue)} (${formatPercent(context.parsed.x)})` } } }, scales: { x: { stacked: true, min: 0, max: 100, grid: { color: "#e4e9ef" }, ticks: { callback: (value) => `${value}%` } }, y: { stacked: true, display: false } } } });
}
function renderResourceInsights(latestRows, previousRows, latestPeriod, previousPeriod, renderGraph) { renderResourceGrowth(latestRows, previousRows, latestPeriod, previousPeriod, renderGraph); renderResourceOrigins(latestRows, renderGraph); renderResourcePace(latestRows, latestPeriod); renderResourceConcentration(latestRows, renderGraph); }
function renderResources(renderGraph = true) {
  const rows = resourceFilteredRows(), selected = [...resourceSelectedPeriods].sort((a, b) => date({ fecha_corte: a }) - date({ fecha_corte: b })), latestPeriod = selected.at(-1), previousPeriod = selected.at(-2), latestRows = rows.filter((row) => row.fecha_corte === latestPeriod), previousRows = previousPeriod ? rows.filter((row) => row.fecha_corte === previousPeriod) : null;
  renderResourceMetrics(latestRows, previousRows, latestPeriod, previousPeriod); renderResourceQuality(); renderResourceTable(rows, latestPeriod); renderResourceInsights(latestRows, previousRows, latestPeriod, previousPeriod, renderGraph); if (renderGraph) renderResourceChart(rows);
}
function resetResourceFilters() {
  resourceSelectedPeriods = new Set(resourcePeriods()); resourceSelectedMajors.clear(); resourceSelectedDetails.clear(); resourceExpandedMajors.clear(); resourceTablePage = 1; renderResourceOptionButtons();
  document.querySelectorAll("[data-resource-period]").forEach((button) => { button.classList.add("active"); button.setAttribute("aria-pressed", "true"); }); $("#resource-toggle-periods").textContent = "Quitar todos"; renderResources();
}
function fundPeriods() { return unique(fundData.map((row) => row.fecha_corte)).sort((a, b) => date({ fecha_corte: a }) - date({ fecha_corte: b })); }
function canonicalFundName(code) { return fundData.filter((row) => row.fondo_codigo === code).map((row) => row.fondo_nombre).sort((a, b) => b.length - a.length)[0] || code; }
function fundTotals(rows) {
  return {
    current: sum(rows, "recurso_vigente_centavos"), resourceAccrued: sum(rows, "recurso_devengado_centavos"), perceived: sum(rows, "recurso_percibido_centavos"),
    committed: sum(rows, "gasto_compromiso_centavos"), expenseAccrued: sum(rows, "gasto_devengado_centavos"), paid: sum(rows, "gasto_pagado_centavos"), unpaid: sum(rows, "gasto_devengado_no_pagado_centavos"),
  };
}
function fillFundNameFilter() {
  const originCode = $("#fund-origin-filter").value, previous = $("#fund-name-filter").value;
  const codes = originCode ? unique(fundData.filter((row) => row.origen_codigo === originCode).map((row) => row.fondo_codigo)) : [];
  const options = codes.map((code) => ({ value: code, label: canonicalFundName(code) })); populateSelectOptions("#fund-name-filter", options, originCode ? "Todos los fondos" : "Seleccioná un nivel primero"); if (options.some((option) => option.value === previous)) $("#fund-name-filter").value = previous; setFilterEnabled("#fund-name-filter", Boolean(originCode));
}
function fillFundFilters() {
  fundSelectedPeriods = new Set(fundPeriods()); const byYear = new Map();
  fundPeriods().forEach((period) => { const year = period.split("/")[2]; byYear.set(year, [...(byYear.get(year) || []), period]); });
  $("#fund-period-filter").innerHTML = [...byYear.entries()].map(([year, yearPeriods]) => periodYearMarkup(year, yearPeriods, "data-fund-year", "data-fund-period")).join("");
  const origins = unique(fundData.map((row) => row.origen_codigo)).map((code) => { const row = fundData.find((item) => item.origen_codigo === code); return { value: code, label: row.origen_nombre }; }); populateSelectOptions("#fund-origin-filter", origins, "Todos los niveles"); fillFundNameFilter();
}
function fundFilteredRows(includeAllPeriods = false) {
  const originCode = $("#fund-origin-filter").value, fundCode = $("#fund-name-filter").value;
  return fundData.filter((row) => (includeAllPeriods || fundSelectedPeriods.has(row.fecha_corte)) && (!originCode || row.origen_codigo === originCode) && (!fundCode || row.fondo_codigo === fundCode));
}
function aggregateFundPeriods(rows) {
  const grouped = new Map(); rows.forEach((row) => { const values = grouped.get(row.fecha_corte) || { period: row.fecha_corte, current: 0, perceived: 0, committed: 0, expenseAccrued: 0, paid: 0 }; values.current += cents(row, "recurso_vigente_centavos"); values.perceived += cents(row, "recurso_percibido_centavos"); values.committed += cents(row, "gasto_compromiso_centavos"); values.expenseAccrued += cents(row, "gasto_devengado_centavos"); values.paid += cents(row, "gasto_pagado_centavos"); grouped.set(row.fecha_corte, values); });
  return [...grouped.values()].sort((a, b) => date({ fecha_corte: a.period }) - date({ fecha_corte: b.period }));
}
function fundContext(period) { return `Período: ${period ? labelPeriod(period) : "sin selección"} · Nivel: ${selectedOptionText("#fund-origin-filter", "Todos")} · Fondo: ${selectedOptionText("#fund-name-filter", "Todos")}`; }
function renderFundMetrics(latestRows, previousRows, latestPeriod, previousPeriod) {
  const values = fundTotals(latestRows), previous = previousRows ? fundTotals(previousRows) : null, balance = values.perceived - values.paid;
  $("#fund-metric-current").textContent = formatCents(values.current); $("#fund-metric-perceived").textContent = formatCents(values.perceived); $("#fund-metric-committed").textContent = formatCents(values.committed); $("#fund-metric-paid").textContent = formatCents(values.paid); $("#fund-metric-balance").textContent = formatCents(balance);
  const setNote = (selector, text, value) => { const element = $(selector); element.classList.remove("positive", "negative"); element.textContent = text; if (value !== null && value !== 0) element.classList.add(value > 0 ? "positive" : "negative"); };
  setNote("#fund-current-note", `${latestRows.length.toLocaleString("es-AR")} fondos en la selección`, null);
  const perceivedChange = previous ? values.perceived - previous.perceived : null, committedChange = previous ? values.committed - previous.committed : null, paidChange = previous ? values.paid - previous.paid : null;
  setNote("#fund-perceived-note", previousPeriod ? `Ingresado desde ${labelPeriod(previousPeriod)}: ${perceivedChange >= 0 ? "+" : "−"}${formatCents(Math.abs(perceivedChange))}` : "Sin período previo seleccionado", perceivedChange);
  setNote("#fund-committed-note", previousPeriod ? `Variación vs. ${labelPeriod(previousPeriod)}: ${committedChange >= 0 ? "+" : "−"}${formatCents(Math.abs(committedChange))}` : "Sin período previo seleccionado", committedChange);
  setNote("#fund-paid-note", previousPeriod ? `Pagado desde ${labelPeriod(previousPeriod)}: ${paidChange >= 0 ? "+" : "−"}${formatCents(Math.abs(paidChange))}` : "Sin período previo seleccionado", paidChange);
  setNote("#fund-balance-note", balance >= 0 ? "Ingresos percibidos por encima de los pagos" : "Los pagos utilizaron ingresos o saldos previos", balance);
  $("#fund-summary-context").textContent = fundContext(latestPeriod);
}
function renderFundChart(rows) {
  const selected = aggregateFundPeriods(rows), all = aggregateFundPeriods(fundFilteredRows(true)), allIndex = new Map(all.map((value, index) => [value.period, index])), canvas = $("#fund-chart"), empty = $("#fund-chart-empty");
  if (fundChart) { fundChart.destroy(); fundChart = null; } empty.hidden = Boolean(selected.length); canvas.hidden = !selected.length;
  if (!selected.length) { empty.textContent = "No hay datos para esta selección."; return; } if (typeof Chart === "undefined") { canvas.hidden = true; empty.hidden = false; empty.textContent = "No se pudo cargar la biblioteca de gráficos."; return; }
  const values = selected.map((value) => { const index = allIndex.get(value.period), previous = index > 0 ? all[index - 1] : null; return { ...value, monthlyPerceived: value.perceived - (previous?.perceived || 0), monthlyPaid: value.paid - (previous?.paid || 0) }; });
  let type = "bar", labels = values.map((value) => labelPeriod(value.period)), datasets, y = { beginAtZero: true, ticks: { callback: formatAxisAmount } }, tooltipIndex = "y";
  if (fundActiveChart === "flow") {
    datasets = [{ label: "Ingresos percibidos del mes", data: values.map((value) => value.monthlyPerceived), backgroundColor: "rgba(0, 138, 129, .82)", borderRadius: 5 }, { label: "Pagos del mes", data: values.map((value) => value.monthlyPaid), backgroundColor: "rgba(196, 80, 89, .75)", borderRadius: 5 }];
    $("#fund-chart-title").textContent = "Ingresos y pagos de cada mes"; $("#fund-chart-legend").innerHTML = '<span class="legend-fund-income"></span>Ingresos <span class="legend-fund-paid"></span>Pagos'; $("#fund-chart-note").textContent = "Las barras muestran movimientos frente al cierre anterior, no saldos acumulados.";
  } else if (fundActiveChart === "cumulative") {
    type = "line"; datasets = [{ label: "Recurso percibido", data: values.map((value) => value.perceived), borderColor: "#008a81", backgroundColor: "#008a81", borderWidth: 3, pointRadius: 4, tension: .25 }, { label: "Gasto pagado", data: values.map((value) => value.paid), borderColor: "#c45059", backgroundColor: "#c45059", borderWidth: 3, pointRadius: 4, tension: .25 }, { label: "Gasto comprometido", data: values.map((value) => value.committed), borderColor: "#d59a13", backgroundColor: "#d59a13", borderWidth: 2, borderDash: [7, 6], pointRadius: 3, tension: .2 }];
    $("#fund-chart-title").textContent = "Recursos y gastos acumulados"; $("#fund-chart-legend").innerHTML = '<span class="legend-fund-income"></span>Percibido <span class="legend-fund-paid"></span>Pagado <span class="legend-fund-committed"></span>Comprometido'; $("#fund-chart-note").textContent = "Permite comparar el ingreso acumulado con las obligaciones asumidas y los pagos realizados.";
  } else {
    const latestPeriod = values.at(-1).period, latestRows = rows.filter((row) => row.fecha_corte === latestPeriod), groups = new Map(); latestRows.forEach((row) => { const group = groups.get(row.origen_nombre) || []; group.push(row); groups.set(row.origen_nombre, group); }); const items = [...groups.entries()].map(([label, group]) => ({ label, values: fundTotals(group) }));
    labels = items.map((item) => item.label); datasets = [{ label: "Recurso percibido", data: items.map((item) => item.values.perceived), backgroundColor: "rgba(0, 138, 129, .82)", borderRadius: 5 }, { label: "Gasto pagado", data: items.map((item) => item.values.paid), backgroundColor: "rgba(196, 80, 89, .75)", borderRadius: 5 }];
    $("#fund-chart-title").textContent = "Recursos y pagos por origen"; $("#fund-chart-legend").innerHTML = '<span class="legend-fund-income"></span>Percibido <span class="legend-fund-paid"></span>Pagado'; $("#fund-chart-note").textContent = `Comparación acumulada a ${labelPeriod(latestPeriod)} entre los niveles visibles.`;
  }
  fundChart = new Chart(canvas, { type, data: { labels, datasets }, plugins: [mainBarValueLabelsPlugin], options: { responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false }, layout: { padding: { top: fundShowValues && type === "bar" ? 20 : 4, bottom: fundShowValues && type === "bar" ? 16 : 0 } }, plugins: { legend: { display: false }, mainBarValueLabels: { display: fundShowValues && type === "bar" }, tooltip: { backgroundColor: "#fff", titleColor: "#15233b", bodyColor: "#46556d", borderColor: "#c7d5e2", borderWidth: 1, padding: 12, callbacks: { label: (context) => `${context.dataset.label}: ${formatCents(tooltipIndex === "y" ? context.parsed.y : context.parsed.x)}` } } }, scales: { x: { grid: { display: false }, border: { display: false } }, y: { ...y, border: { display: false }, grid: { color: (context) => context.tick.value === 0 ? "#526176" : "#dce3eb" }, ticks: { ...y.ticks, color: "#60708a", padding: 10 } } } } });
}
function fundAmountCell(value, total) { return `<td class="number">${formatCents(value)}<small class="cell-share">(${columnShare(value, total)} del total)</small></td>`; }
function renderFundTable(rows, latestPeriod) {
  const latestRows = rows.filter((row) => row.fecha_corte === latestPeriod), overall = fundTotals(latestRows), groups = new Map(); latestRows.forEach((row) => { const label = row.origen_nombre, group = groups.get(label) || []; group.push(row); groups.set(label, group); });
  const ordered = [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0], "es")), pageState = paginate(ordered, fundTablePage); fundTablePage = pageState.page;
  $("#fund-detail-table").innerHTML = pageState.items.map(([label, group]) => { const open = fundExpandedOrigins.has(label), values = fundTotals(group), balance = values.perceived - values.paid; const children = open ? [...group].sort((a, b) => cents(b, "recurso_percibido_centavos") - cents(a, "recurso_percibido_centavos")).map((row) => { const child = fundTotals([row]), childBalance = child.perceived - child.paid; return `<tr class="breakdown-row"><td></td><td><strong>${escapeHtml(canonicalFundName(row.fondo_codigo))}</strong></td>${fundAmountCell(child.current, overall.current)}${fundAmountCell(child.perceived, overall.perceived)}${fundAmountCell(child.committed, overall.committed)}${fundAmountCell(child.expenseAccrued, overall.expenseAccrued)}${fundAmountCell(child.paid, overall.paid)}<td class="number ${childBalance < 0 ? "negative" : "positive"}">${formatCents(childBalance)}</td></tr>`; }).join("") : ""; return `<tr class="secretary-total"><td><button class="expand-row fund-expand-row" type="button" data-fund-origin="${escapeHtml(label)}" aria-expanded="${open}"><span>${open ? "▾" : "▸"}</span>${escapeHtml(label)}</button></td><td>Total del nivel</td>${fundAmountCell(values.current, overall.current)}${fundAmountCell(values.perceived, overall.perceived)}${fundAmountCell(values.committed, overall.committed)}${fundAmountCell(values.expenseAccrued, overall.expenseAccrued)}${fundAmountCell(values.paid, overall.paid)}<td class="number ${balance < 0 ? "negative" : "positive"}">${formatCents(balance)}</td></tr>${children}`; }).join("");
  renderPagination("#fund-pagination", pageState, "funds", ordered.length);
  $("#fund-table-note").textContent = latestPeriod ? `Valores acumulados a ${labelPeriod(latestPeriod)}. El balance mostrado es recurso percibido menos gasto pagado y puede ser negativo si se utilizaron saldos de ejercicios anteriores.` : "No hay datos para mostrar.";
}
function renderFundInsights(latestRows, renderGraph) {
  if (fundOriginChart) { fundOriginChart.destroy(); fundOriginChart = null; } const groups = new Map(); latestRows.forEach((row) => { const item = groups.get(row.origen_nombre) || { code: row.origen_codigo, value: 0 }; item.value += cents(row, "recurso_percibido_centavos"); groups.set(row.origen_nombre, item); });
  const palette = { "12": "#008a81", "22": "#438dcc", "32": "#7b3fc6", "42": "#e0a71b" }, items = [...groups.entries()].map(([label, item]) => ({ label, value: item.value, color: palette[item.code] || "#9aa7b7" })).filter((item) => item.value !== 0).sort((a, b) => b.value - a.value), total = items.reduce((value, item) => value + item.value, 0);
  $("#fund-origin-legend").innerHTML = items.length ? items.map((item) => `<li><i style="background:${item.color}"></i><span>${escapeHtml(item.label)}</span><strong>${columnShare(item.value, total)}</strong><small>${formatCents(item.value)}</small></li>`).join("") : '<li class="ranking-empty">Sin recursos percibidos.</li>'; const canvas = $("#fund-origin-chart"); canvas.hidden = !items.length;
  if (renderGraph && items.length && typeof Chart !== "undefined") fundOriginChart = new Chart(canvas, { type: "doughnut", data: { labels: items.map((item) => item.label), datasets: [{ data: items.map((item) => item.value), backgroundColor: items.map((item) => item.color), borderColor: "#fff", borderWidth: 3 }] }, options: { responsive: true, maintainAspectRatio: false, cutout: "66%", plugins: { legend: { display: false }, tooltip: { callbacks: { label: (context) => `${context.label}: ${formatCents(context.parsed)} (${columnShare(context.parsed, total)})` } } } } });
  const metricField = fundRankingMetric === "accrued" ? "recurso_devengado_centavos" : "recurso_percibido_centavos", rankingGroups = new Map(); latestRows.forEach((row) => rankingGroups.set(row.fondo_codigo, (rankingGroups.get(row.fondo_codigo) || 0) + cents(row, metricField)));
  const rankingTotal = [...rankingGroups.values()].reduce((sumValue, value) => sumValue + value, 0), top = [...rankingGroups.entries()].map(([code, value]) => ({ label: canonicalFundName(code), value })).filter((item) => item.value > 0).sort((a, b) => b.value - a.value).slice(0, 7), metricLabel = fundRankingMetric === "accrued" ? "recurso devengado" : "recurso percibido";
  $("#fund-ranking-title").textContent = fundRankingMetric === "accrued" ? "Mayor recurso devengado" : "Mayor recurso percibido"; $("#fund-ranking-note").textContent = `Fondos con mayor ${metricLabel} acumulado en el último cierre.`;
  document.querySelectorAll("[data-fund-ranking]").forEach((button) => { const active = button.dataset.fundRanking === fundRankingMetric; button.classList.toggle("active", active); button.setAttribute("aria-selected", String(active)); });
  $("#fund-top-list").innerHTML = top.length ? top.map((item) => `<li><strong>${escapeHtml(item.label)}</strong><span class="fund-ranking-amount">${formatCents(item.value)}</span><span class="fund-ranking-share">${columnShare(item.value, rankingTotal)}</span></li>`).join("") : `<li class="ranking-empty">Sin ${escapeHtml(metricLabel)} para esta selección.</li>`;
}
function renderFundProjectScope() {
  const visibleCodes = new Set(fundFilteredRows(true).map((row) => row.fondo_codigo));
  const matches = projectBudgetData.recursos.filter((row) => visibleCodes.has(row.rubro_codigo));
  $("#fund-project-matches").innerHTML = matches.length ? `<strong>${matches.length} conceptos con código coincidente</strong><ul>${matches.map((row) => `<li><span>${escapeHtml(row.rubro_nombre)}</span><b>${formatCents(row.monto_centavos)}</b></li>`).join("")}</ul><small>Son estimaciones de recursos identificables por código; no equivalen a un presupuesto integral de cada fondo.</small>` : "<strong>Sin conceptos coincidentes para este filtro.</strong><small>Esto no implica que el fondo tenga presupuesto cero: el proyecto no publica el anexo necesario para medirlo.</small>";
}
function renderFunds(renderGraph = true) {
  const rows = fundFilteredRows(), selected = [...fundSelectedPeriods].sort((a, b) => date({ fecha_corte: a }) - date({ fecha_corte: b })), latestPeriod = selected.at(-1), previousPeriod = selected.at(-2), latestRows = rows.filter((row) => row.fecha_corte === latestPeriod), previousRows = previousPeriod ? rows.filter((row) => row.fecha_corte === previousPeriod) : null;
  renderFundMetrics(latestRows, previousRows, latestPeriod, previousPeriod); renderFundProjectScope(); renderFundTable(rows, latestPeriod); renderFundInsights(latestRows, renderGraph); if (renderGraph) renderFundChart(rows);
}
function resetFundFilters() { fundSelectedPeriods = new Set(fundPeriods()); fundExpandedOrigins.clear(); fundTablePage = 1; $("#fund-origin-filter").value = ""; $("#fund-name-filter").value = ""; fillFundNameFilter(); document.querySelectorAll("[data-fund-period]").forEach((button) => { button.classList.add("active"); button.setAttribute("aria-pressed", "true"); }); $("#fund-toggle-periods").textContent = "Quitar todos"; renderFunds(); }
function setupFilterPanelToggle(buttonSelector, bodySelector, layoutSelector, name) {
  $(buttonSelector).addEventListener("click", () => { const body = $(bodySelector), button = $(buttonSelector), collapsed = !body.hidden; body.hidden = collapsed; $(layoutSelector).classList.toggle("filters-collapsed", collapsed); button.textContent = collapsed ? "›" : "‹"; button.setAttribute("aria-expanded", String(!collapsed)); button.setAttribute("aria-label", collapsed ? `Desplegar ${name}` : `Plegar ${name}`); });
}
function budgetYears() { return unique(budgetFunctionData.map((row) => row.anio)).filter((year) => Number(year) >= 2020).sort((a, b) => Number(a) - Number(b)); }
function visibleBudgetYears() { return budgetYears().filter((year) => budgetEarlierYearsExpanded || Number(year) >= 2024); }
function budgetTotalsByYear() { return new Map(budgetYears().map((year) => [year, sum(budgetFunctionData.filter((row) => row.anio === year), "monto_centavos")])); }
function budgetClosingByYear() { return new Map(closingBudgetData.cierres.map((row) => [String(row.anio), row])); }
function budgetShare(value) { return `${value.toLocaleString("es-AR", { minimumFractionDigits: value > 0 && value < 1 ? 2 : 1, maximumFractionDigits: 2 })}%`; }
function budgetPointChange(value) { return value === null ? "No comparable" : Math.abs(value) < .005 ? "Sin cambios" : `${value > 0 ? "+" : "−"}${Math.abs(value).toLocaleString("es-AR", { minimumFractionDigits: 1, maximumFractionDigits: 2 })} puntos`; }
function budgetChangeClass(value) { return value === null || Math.abs(value) < .005 ? "" : value > 0 ? "positive" : "negative"; }
const budgetProjectPatterns = new Map();
function budgetProjectPattern(stripeColor = "#a68013") {
  if (budgetProjectPatterns.has(stripeColor)) return budgetProjectPatterns.get(stripeColor);
  const tile = document.createElement("canvas"), context = tile.getContext("2d"); tile.width = 14; tile.height = 14;
  context.fillStyle = "rgba(255, 248, 216, .22)"; context.fillRect(0, 0, 14, 14); context.globalAlpha = .38; context.strokeStyle = stripeColor; context.lineWidth = 1; context.beginPath(); context.moveTo(-2, 14); context.lineTo(14, -2); context.moveTo(6, 16); context.lineTo(16, 6); context.stroke();
  const pattern = context.createPattern(tile, "repeat"); budgetProjectPatterns.set(stripeColor, pattern); return pattern;
}
const budgetProjectStrongPatterns = new Map();
function budgetProjectPatternStrong(stripeColor = "#8b6810") {
  if (budgetProjectStrongPatterns.has(stripeColor)) return budgetProjectStrongPatterns.get(stripeColor);
  const tile = document.createElement("canvas"), context = tile.getContext("2d"); tile.width = 10; tile.height = 10;
  context.globalAlpha = .22; context.fillStyle = stripeColor; context.fillRect(0, 0, 10, 10); context.globalAlpha = .82; context.strokeStyle = stripeColor; context.lineWidth = 1.5; context.beginPath(); context.moveTo(-2, 10); context.lineTo(10, -2); context.moveTo(5, 12); context.lineTo(12, 5); context.stroke();
  const pattern = context.createPattern(tile, "repeat"); budgetProjectStrongPatterns.set(stripeColor, pattern); return pattern;
}
function budgetFunctionOptions() {
  const groups = new Map();
  budgetFunctionData.forEach((row) => { const group = groups.get(row.finalidad_nombre) || new Map(); group.set(row.funcion_codigo, row.funcion_nombre); groups.set(row.finalidad_nombre, group); });
  return [...groups.entries()].map(([finality, functions]) => ({ finality, functions: [...functions.entries()].map(([code, name]) => ({ code, name })).sort((a, b) => a.name.localeCompare(b.name, "es")) })).sort((a, b) => a.finality.localeCompare(b.finality, "es"));
}
function fillBudgetFunctionFilter() {
  $("#budget-function-filter").innerHTML = budgetFunctionOptions().map((group) => `<optgroup label="${escapeHtml(group.finality)}">${group.functions.map((item) => `<option value="${item.code}" ${item.code === selectedBudgetFunction ? "selected" : ""}>${escapeHtml(item.name)}</option>`).join("")}</optgroup>`).join("");
}
function fillBudgetFinalityFilter() {
  const finalities = unique(budgetFunctionData.map((row) => row.finalidad_nombre)).sort((a, b) => a.localeCompare(b, "es"));
  $("#budget-finality-filter").innerHTML = `<option value="">Todas las finalidades</option>${finalities.map((finality) => `<option value="${escapeHtml(finality)}">${escapeHtml(finality)}</option>`).join("")}`;
  if (finalities.includes(selectedBudgetTableFinality)) $("#budget-finality-filter").value = selectedBudgetTableFinality;
}
function budgetFunctionValues(code) {
  const totalsByYear = budgetTotalsByYear(), closingByYear = budgetClosingByYear();
  return visibleBudgetYears().map((year) => {
    const row = budgetFunctionData.find((item) => item.anio === year && item.funcion_codigo === code), value = row ? cents(row, "monto_centavos") : 0, total = totalsByYear.get(year) || 0, share = row && total ? value / total * 100 : null;
    const closingRow = code === "510"
      ? closingBudgetData.intereses_deuda?.find((item) => String(item.anio) === year)
      : closingBudgetData.finalidad_funcion?.find((item) => String(item.anio) === year && item.funcion_codigo === code), closingTotal = closingByYear.get(year)?.credito_vigente_centavos || 0, closingValue = closingRow?.credito_vigente_centavos ?? null, closingShare = closingRow && closingTotal ? closingValue / closingTotal * 100 : null;
    return { year, row, value, total, share, closingRow, closingValue, closingShare, shareChange: closingShare === null || share === null ? null : closingShare - share };
  });
}
const budgetYearLabelsPlugin = {
  id: "budgetYearLabels",
  afterDatasetsDraw(chart) {
    const context = chart.ctx, budgetDatasetIndex = chart.data.datasets.findIndex((dataset) => dataset.id === "approved"), gapDatasetIndex = chart.data.datasets.findIndex((dataset) => dataset.id === "closingGap"), growthDatasetIndex = chart.data.datasets.findIndex((dataset) => dataset.id === "growth"), budgetValues = chart.data.datasets[budgetDatasetIndex].data, gapValues = chart.data.datasets[gapDatasetIndex].data, growthValues = chart.data.datasets[growthDatasetIndex].data, closingValues = chart.data.datasets[gapDatasetIndex].closingValues;
    context.save(); context.font = "800 11px system-ui, sans-serif"; context.textAlign = "center"; context.textBaseline = "middle";
    chart.getDatasetMeta(budgetDatasetIndex).data.forEach((bar, index) => {
      const tallEnough = bar.base - bar.y > 38, label = formatBillions(budgetValues[index]), isProject = chart.data.labels[index] === BUDGET_PROJECT_YEAR;
      context.fillStyle = isProject ? "#6f570e" : tallEnough ? "#fff" : "#173b5d";
      context.fillText(label, bar.x, tallEnough ? bar.y + 16 : Math.max(chart.chartArea.top + 10, bar.y - 11));
    });
    chart.getDatasetMeta(gapDatasetIndex).data.forEach((bar, index) => {
      const value = gapValues[index], closing = closingValues[index];
      if (!Number.isFinite(value) || !Number.isFinite(closing)) return;
      const segmentHeight = Math.abs(bar.base - bar.y), gapLabel = `+${formatBillions(value)}`, isMonthly = chart.data.labels[index] === "2026", compact = segmentHeight <= 25;
      context.font = "800 10px system-ui, sans-serif";
      if (compact) {
        const gapY = Math.max(chart.chartArea.top + 10, bar.y - 9), gapWidth = context.measureText(gapLabel).width + 10;
        context.fillStyle = "rgba(255,255,255,.94)"; context.strokeStyle = isMonthly ? "#4aa79f" : "#dc9857"; context.lineWidth = 1;
        context.beginPath(); context.roundRect(bar.x - gapWidth / 2, gapY - 9, gapWidth, 18, 5); context.fill(); context.stroke();
        context.fillStyle = isMonthly ? "#08665f" : "#8a4b18"; context.fillText(gapLabel, bar.x, gapY);
      } else {
        context.fillStyle = "#fff"; context.fillText(gapLabel, bar.x, (bar.base + bar.y) / 2);
      }
      context.font = "800 9px system-ui, sans-serif"; context.fillStyle = isMonthly ? "#08665f" : "#7b4215";
      context.fillText(formatBillions(closing), bar.x, Math.max(chart.chartArea.top + 9, bar.y - (compact ? 28 : 10)));
    });
    context.font = "850 11px system-ui, sans-serif";
    chart.getDatasetMeta(growthDatasetIndex).data.forEach((point, index) => {
      const value = growthValues[index];
      if (value === null || !Number.isFinite(value)) return;
      const label = `${value >= 0 ? "+" : "−"}${formatPercent(Math.abs(value))}`, x = point.x, y = Math.max(chart.chartArea.top + 10, point.y - 14), width = context.measureText(label).width + 10;
      context.fillStyle = "rgba(255,255,255,.94)"; context.strokeStyle = "#e3c16c"; context.lineWidth = 1; context.beginPath(); context.roundRect(x - width / 2, y - 9, width, 18, 5); context.fill(); context.stroke();
      context.fillStyle = "#8a5a00"; context.fillText(label, x, y);
    });
    context.restore();
  },
};
const budgetManagementBandsPlugin = {
  id: "budgetManagementBands",
  beforeDraw(chart) {
    const labels = chart.data.labels || [], xScale = chart.scales.x;
    if (!xScale || !labels.length) return;
    const context = chart.ctx, { top, bottom, left, right } = chart.chartArea, centers = labels.map((_, index) => xScale.getPixelForTick(index)), headerTop = top - 44, polettiIndex = labels.indexOf("2024"), split = polettiIndex > 0 ? (centers[polettiIndex - 1] + centers[polettiIndex]) / 2 : left;
    const bands = polettiIndex > 0 ? [
      { label: "Jatón", start: left, end: split, fill: "rgba(235, 148, 72, .11)", color: "#a85e22" },
      { label: "Poletti", start: split, end: right, fill: "rgba(247, 213, 92, .14)", color: "#8d7110" },
    ] : [{ label: "Poletti", start: left, end: right, fill: "rgba(247, 213, 92, .14)", color: "#8d7110" }];
    context.save();
    bands.forEach((band) => { context.fillStyle = band.fill; context.fillRect(band.start, headerTop, band.end - band.start, bottom - headerTop); });
    context.setLineDash([5, 5]); context.lineWidth = 1.5;
    if (polettiIndex > 0) { context.strokeStyle = "rgba(166, 126, 36, .7)"; context.beginPath(); context.moveTo(split, headerTop); context.lineTo(split, bottom); context.stroke(); }
    context.setLineDash([]); context.font = "850 11px system-ui, sans-serif"; context.textAlign = "center"; context.textBaseline = "middle";
    bands.forEach((band) => { context.fillStyle = band.color; context.fillText(band.label, (band.start + band.end) / 2, top - 25); });
    context.restore();
  },
};
function renderBudgetYearsChart(renderGraph = true) {
  if (budgetYearsChart) { budgetYearsChart.destroy(); budgetYearsChart = null; }
  if (!renderGraph || typeof Chart === "undefined") return;
  const totalsByYear = budgetTotalsByYear(), closingByYear = budgetClosingByYear(), allYears = budgetYears(), years = visibleBudgetYears(), totals = years.map((year) => totalsByYear.get(year)), closingValues = years.map((year) => closingByYear.get(year)?.credito_vigente_centavos ?? null), gaps = years.map((year, index) => closingValues[index] === null ? null : Math.max(0, closingValues[index] - totals[index])), changes = years.map((year) => { const index = allYears.indexOf(year), previous = allYears[index - 1]; return previous && totalsByYear.get(previous) ? (totalsByYear.get(year) / totalsByYear.get(previous) - 1) * 100 : null; });
  const chartLabel = `Gráfico con los presupuestos de ${years[0]} a ${years.at(-1)}`;
  $("#budget-years-chart").setAttribute("aria-label", chartLabel); $("#budget-years-chart-wrap").setAttribute("aria-label", chartLabel);
  $("#budget-years-chart-wrap .budget-years-chart-inner").style.minWidth = budgetEarlierYearsExpanded ? "1180px" : "820px";
  budgetYearsChart = new Chart($("#budget-years-chart"), {
    type: "bar",
    plugins: [budgetManagementBandsPlugin, budgetYearLabelsPlugin],
    data: {
      labels: years,
      datasets: [
        { id: "approved", type: "bar", label: "Presupuesto aprobado", data: totals, yAxisID: "amount", stack: "credit", backgroundColor: years.map((year) => year === BUDGET_PROJECT_YEAR ? budgetProjectPattern() : "rgba(18, 100, 163, .84)"), borderColor: years.map((year) => year === BUDGET_PROJECT_YEAR ? "#9a7711" : "#0b4f82"), borderWidth: 1, borderRadius: 7, maxBarThickness: 76, order: 2 },
        { id: "closingGap", type: "bar", label: "Diferencia hasta el crédito vigente", data: gaps, closingValues, yAxisID: "amount", stack: "credit", backgroundColor: years.map((year) => year === "2026" ? "rgba(0, 138, 129, .78)" : "rgba(224, 139, 47, .78)"), borderColor: years.map((year) => year === "2026" ? "#08766f" : "#b56b22"), borderWidth: 1, borderRadius: 7, maxBarThickness: 76, order: 2 },
        { id: "growth", type: "line", label: "Aumento frente al año anterior", data: changes, yAxisID: "growth", borderColor: "#d59a13", backgroundColor: "#d59a13", borderWidth: 3, pointBackgroundColor: "#fff", pointBorderColor: "#b77c00", pointBorderWidth: 3, pointRadius: 5, pointHoverRadius: 7, tension: .25, spanGaps: false, order: 1 },
      ],
    },
    options: {
      responsive: true, maintainAspectRatio: false, interaction: { mode: "index", intersect: false }, layout: { padding: { top: 72 } },
      plugins: {
        legend: { display: false },
        tooltip: { backgroundColor: "#fff", titleColor: "#15233b", bodyColor: "#46556d", borderColor: "#c7d5e2", borderWidth: 1, padding: 12, callbacks: { label: (context) => { const year = years[context.dataIndex]; if (context.dataset.id === "growth") { const previous = allYears[allYears.indexOf(year) - 1]; return `${year === BUDGET_PROJECT_YEAR ? "Aumento del proyecto" : "Aumento"} frente a ${previous}: ${context.parsed.y >= 0 ? "+" : "−"}${formatPercent(Math.abs(context.parsed.y))}`; } if (context.dataset.id === "closingGap") return `${year === "2026" ? "Diferencia hasta noviembre" : "Diferencia hasta el cierre"}: +${formatCents(context.parsed.y)}`; return `${year === BUDGET_PROJECT_YEAR ? "Proyecto de Presupuesto" : "Presupuesto aprobado"}: ${formatCents(context.parsed.y)}`; }, afterBody: (items) => { const index = items[0]?.dataIndex, year = years[index], closing = closingValues[index]; return Number.isFinite(closing) ? [`${year === "2026" ? "Crédito vigente a noviembre" : "Crédito vigente de cierre"}: ${formatCents(closing)}`] : []; } } },
      },
      scales: {
        x: { stacked: true, grid: { display: false }, border: { display: false }, ticks: { color: "#33415a", font: { weight: "750" } } },
        amount: { stacked: true, beginAtZero: true, position: "left", border: { display: false }, grid: { color: "#e2e7ed" }, ticks: { color: "#60708a", callback: formatAxisAmount } },
        growth: { beginAtZero: true, position: "right", border: { display: false }, grid: { drawOnChartArea: false }, ticks: { color: "#8a5a00", callback: (value) => `${value}%` }, title: { display: true, text: "Aumento anual", color: "#8a5a00", font: { weight: "700" } } },
      },
    },
  });
}
const budgetFunctionShareLabelsPlugin = {
  id: "budgetFunctionShareLabels",
  afterDatasetsDraw(chart) {
    const context = chart.ctx;
    context.save(); context.font = "800 11px system-ui, sans-serif"; context.textAlign = "center"; context.textBaseline = "bottom";
    chart.data.datasets.forEach((dataset, datasetIndex) => {
      chart.getDatasetMeta(datasetIndex).data.forEach((bar, index) => {
        const value = dataset.data[index];
        if (value === null || !Number.isFinite(value) || bar.skip) return;
        const approvedBar = chart.getDatasetMeta(0).data[index], labelInside = dataset.id === "closing" && Math.abs(bar.y - approvedBar.y) < 14 && Math.abs(bar.base - bar.y) > 24;
        context.fillStyle = labelInside ? "#fff" : dataset.id === "approved" ? "#173b5d" : dataset.shareChanges[index] >= 0 ? "#187347" : "#a93642";
        context.fillText(budgetShare(value), bar.x, labelInside ? bar.y + 15 : Math.max(chart.chartArea.top + 13, bar.y - 7));
      });
    });
    context.restore();
  },
};
function renderBudgetFunction(renderGraph = true) {
  const values = budgetFunctionValues(selectedBudgetFunction), comparable = values.filter((item) => item.row && item.closingShare !== null), selectedRow = budgetFunctionData.filter((row) => row.funcion_codigo === selectedBudgetFunction).at(-1), name = selectedRow?.funcion_nombre || "Función seleccionada", latestComparable = comparable.at(-1), project = values.find((item) => item.year === BUDGET_PROJECT_YEAR), debtInterestOnly = selectedBudgetFunction === "510";
  $("#budget-function-title").textContent = `Evolución de ${name}`;
  $("#budget-function-reading-title").textContent = latestComparable ? `${name}: cierre ${latestComparable.year}` : name;
  $("#budget-function-reading").innerHTML = latestComparable ? `<p>En ${latestComparable.year} comenzó con <strong>${budgetShare(latestComparable.share)}</strong> del presupuesto y cerró con <strong class="${budgetChangeClass(latestComparable.shareChange)}">${budgetShare(latestComparable.closingShare)}</strong>.</p><p>El cambio fue de <strong class="${budgetChangeClass(latestComparable.shareChange)}">${budgetPointChange(latestComparable.shareChange)}</strong> de participación.</p><p>${debtInterestOnly ? "El crédito para intereses" : "El crédito"} pasó de <strong>${formatAxisAmount(latestComparable.value)}</strong> a <strong>${formatAxisAmount(latestComparable.closingValue)}</strong>.</p>${project?.row ? `<p>Para 2027, el proyecto le asigna <strong>${budgetShare(project.share)}</strong>; todavía no existe un cierre comparable.</p>` : ""}` : "<p>No hay un cierre anual comparable para esta función.</p>";
  if (!renderGraph || typeof Chart === "undefined") return;
  if (budgetFunctionChart) budgetFunctionChart.destroy();
  $("#budget-function-chart-inner").style.minWidth = budgetEarlierYearsExpanded ? "920px" : "100%";
  $("#budget-function-mobile-note").hidden = !budgetEarlierYearsExpanded;
  const chartShares = values.flatMap((item) => [item.share, item.closingShare]).filter(Number.isFinite), maxShare = Math.max(...chartShares, 1), chartMax = Math.ceil(maxShare * 1.35 * 10) / 10;
  budgetFunctionChart = new Chart($("#budget-function-chart"), { type: "bar", plugins: [budgetFunctionShareLabelsPlugin], data: { labels: values.map((item) => item.year), datasets: [
    { id: "approved", label: "Presupuesto aprobado", data: values.map((item) => item.share), rawValues: values.map((item) => item.row ? item.value : null), backgroundColor: values.map((item) => item.year === BUDGET_PROJECT_YEAR ? budgetProjectPattern() : "#76acd2"), borderColor: values.map((item) => item.year === BUDGET_PROJECT_YEAR ? "#9a7711" : "#397da9"), borderWidth: 1, borderRadius: 6, maxBarThickness: 48 },
    { id: "closing", label: debtInterestOnly ? "Crédito vigente de intereses al cierre" : "Crédito vigente al cierre", data: values.map((item) => item.closingShare), rawValues: values.map((item) => item.closingValue), shareChanges: values.map((item) => item.shareChange), backgroundColor: values.map((item) => item.shareChange === null ? "transparent" : item.shareChange >= 0 ? "rgba(42, 145, 91, .82)" : "rgba(201, 74, 84, .82)"), borderColor: values.map((item) => item.shareChange === null ? "transparent" : item.shareChange >= 0 ? "#187347" : "#a93642"), borderWidth: 1, borderRadius: 6, maxBarThickness: 48 },
  ] }, options: { responsive: true, maintainAspectRatio: false, layout: { padding: { top: 28 } }, plugins: { legend: { display: false }, tooltip: { backgroundColor: "#fff", titleColor: "#15233b", bodyColor: "#46556d", borderColor: "#c7d5e2", borderWidth: 1, padding: 11, callbacks: { label: (context) => { const item = values[context.dataIndex], amount = context.dataset.rawValues[context.dataIndex]; if (amount === null || context.parsed.y === null) return "Sin cierre anual comparable"; if (context.dataset.id === "closing") return `${debtInterestOnly ? "Cierre (solo intereses)" : "Cierre"}: ${budgetShare(context.parsed.y)} · ${formatCents(amount)} · ${budgetPointChange(item.shareChange)}`; return `${item.year === BUDGET_PROJECT_YEAR ? "Proyecto 2027" : "Aprobado"}: ${budgetShare(context.parsed.y)} · ${formatCents(amount)}`; } } } }, scales: { x: { grid: { display: false }, border: { display: false }, ticks: { color: "#33415a", font: { weight: "700" } } }, y: { beginAtZero: true, max: chartMax, border: { display: false }, grid: { color: "#e2e7ed" }, ticks: { callback: (value) => `${value}%`, color: "#60708a" } } } } });
}
function budgetClassificationValues(key) {
  const years = visibleBudgetYears(), rows = budgetClassificationData[key] || [], totals = new Map((budgetClassificationData.totales || []).map((row) => [String(row.anio), Number(row.monto_centavos)]));
  const items = [...new Map(rows.map((row) => [row.codigo, { code: row.codigo, name: row.nombre, group: row.grupo || "" }])).values()].map((item) => ({ ...item, values: years.map((year) => { const row = rows.find((entry) => String(entry.anio) === year && entry.codigo === item.code), value = Number(row?.monto_centavos || 0), total = totals.get(year) || 0; return { year, row, value, share: total ? value / total * 100 : null }; }) }));
  return { years, totals, items };
}
function renderBudgetObjectComposition(renderGraph = true) {
  const { years, items } = budgetClassificationValues("objeto_gasto"), colors = ["#1264a3", "#008a81", "#7b3fc6", "#d08b16", "#c45059", "#5570a5", "#8b5f3d", "#8c99a9"];
  $("#budget-composition-legend").innerHTML = items.map((item, index) => `<li><i style="background:${colors[index]}"></i><span>${escapeHtml(item.name)}</span></li>`).join("");
  if (!renderGraph || typeof Chart === "undefined") return;
  if (budgetCompositionChart) budgetCompositionChart.destroy();
  budgetCompositionChart = new Chart($("#budget-composition-chart"), { type: "bar", data: { labels: years, datasets: items.map((item, index) => ({ label: item.name, data: item.values.map((value) => value.share), rawValues: item.values.map((value) => value.value), backgroundColor: item.values.map((_, valueIndex) => years[valueIndex] === BUDGET_PROJECT_YEAR ? budgetProjectPatternStrong(colors[index]) : colors[index]), borderColor: item.values.map((_, valueIndex) => years[valueIndex] === BUDGET_PROJECT_YEAR ? colors[index] : "#fff"), borderWidth: item.values.map((_, valueIndex) => years[valueIndex] === BUDGET_PROJECT_YEAR ? 1.5 : 1), borderRadius: 2, barThickness: 38 })) }, options: { indexAxis: "y", responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { backgroundColor: "#fff", titleColor: "#15233b", bodyColor: "#46556d", borderColor: "#c7d5e2", borderWidth: 1, padding: 11, callbacks: { label: (context) => `${years[context.dataIndex] === BUDGET_PROJECT_YEAR ? "Proyecto 2027 · " : ""}${context.dataset.label}: ${budgetShare(context.parsed.x)} · ${formatCents(context.dataset.rawValues[context.dataIndex])}` } } }, scales: { x: { stacked: true, min: 0, max: 100, grid: { color: "#e2e7ed" }, ticks: { callback: (value) => `${value}%` } }, y: { stacked: true, grid: { display: false }, ticks: { color: "#33415a", font: { weight: "700" } } } } } });
}
const budgetEconomicLabelsPlugin = {
  id: "budgetEconomicLabels",
  afterDatasetsDraw(chart) {
    const dataset = chart.data.datasets[0], meta = chart.getDatasetMeta(0), context = chart.ctx;
    context.save(); context.font = "800 10px system-ui, sans-serif"; context.textAlign = "center"; context.textBaseline = "bottom";
    meta.data.forEach((bar, index) => { const value = Number(dataset.data[index]); if (!Number.isFinite(value) || bar.skip) return; context.fillStyle = chart.data.labels[index] === BUDGET_PROJECT_YEAR ? "#72570b" : "#49337d"; context.fillText(budgetShare(value), bar.x, Math.max(chart.chartArea.top + 11, bar.y - 7)); });
    context.restore();
  },
};
function renderBudgetEconomicTable() {
  const { years, items } = budgetClassificationValues("caracter_economico"), baselineIndex = years.indexOf("2024"), latestIndex = years.length - 1, selectedYearIndex = years.indexOf(budgetEconomicSort.key), direction = budgetEconomicSort.direction === "asc" ? 1 : -1;
  const enriched = items.filter((item) => item.values.some((value) => value.value > 0)).map((item) => ({ ...item, change: item.values[baselineIndex]?.share !== null && item.values[latestIndex]?.share !== null ? item.values[latestIndex].share - item.values[baselineIndex].share : null }));
  const sortValue = (item) => budgetEconomicSort.key === "change" ? item.change : item.values[selectedYearIndex]?.share;
  const sorted = enriched.sort((a, b) => { const valueA = sortValue(a), valueB = sortValue(b), comparableA = Number.isFinite(valueA), comparableB = Number.isFinite(valueB); if (!comparableA && !comparableB) return a.name.localeCompare(b.name, "es"); if (!comparableA) return 1; if (!comparableB) return -1; return (valueA - valueB) * direction || a.name.localeCompare(b.name, "es"); });
  const sortHeader = (key, label, project = false) => { const active = budgetEconomicSort.key === key, arrow = active ? budgetEconomicSort.direction === "asc" ? "↑" : "↓" : "", ariaSort = active ? budgetEconomicSort.direction === "asc" ? "ascending" : "descending" : "none"; return `<th class="number ${project ? "budget-project-column" : ""}" aria-sort="${ariaSort}"><button class="budget-sort-header ${active ? "active" : ""}" type="button" data-budget-economic-sort="${key}"><span class="budget-sort-label">${label}${project ? "<small>Proyecto</small>" : ""}</span><span class="budget-sort-direction" aria-hidden="true">${arrow}</span></button></th>`; };
  $("#budget-economic-head").innerHTML = `<th>Grupo</th><th>Concepto</th>${years.map((year) => sortHeader(year, year, year === BUDGET_PROJECT_YEAR)).join("")}${sortHeader("change", `${years.at(-1)} vs. 2024`)}`;
  $("#budget-economic-table").innerHTML = sorted.map((item) => `<tr><td>${escapeHtml(item.group)}</td><td><strong>${escapeHtml(item.name)}</strong></td>${item.values.map((value) => `<td class="number ${value.year === BUDGET_PROJECT_YEAR ? "budget-project-column" : ""}"><strong>${budgetShare(value.share)}</strong><small>${formatAxisAmount(value.value)}</small></td>`).join("")}<td class="number ${budgetChangeClass(item.change)}">${budgetPointChange(item.change)}</td></tr>`).join("");
}
function renderBudgetEconomic(renderGraph = true) {
  const { years, items } = budgetClassificationValues("caracter_economico");
  if (!items.some((item) => item.code === selectedBudgetEconomicConcept)) selectedBudgetEconomicConcept = items[0]?.code || "";
  $("#budget-economic-filter").innerHTML = items.filter((item) => item.values.some((value) => value.value > 0)).map((item) => `<option value="${item.code}" ${item.code === selectedBudgetEconomicConcept ? "selected" : ""}>${escapeHtml(item.name)}</option>`).join("");
  const selected = items.find((item) => item.code === selectedBudgetEconomicConcept);
  $("#budget-economic-chart-title").textContent = selected ? `Evolución de ${selected.name}` : "Evolución por carácter económico";
  if (selected) {
    const baseline = selected.values.find((value) => value.year === "2024"), latest = selected.values.at(-1), peak = [...selected.values].filter((value) => Number.isFinite(value.share)).sort((a, b) => b.share - a.share)[0], change = baseline && latest ? latest.share - baseline.share : null;
    $("#budget-economic-reading-title").textContent = `${selected.name}: lectura`;
    $("#budget-economic-reading").innerHTML = `<p>En el <strong>Proyecto 2027</strong> representa <strong>${budgetShare(latest.share)}</strong> del gasto: <strong>${formatAxisAmount(latest.value)}</strong>.</p>${change !== null ? `<p>Frente a 2024, su participación muestra <strong class="${budgetChangeClass(change)}">${budgetPointChange(change)}</strong>.</p>` : ""}${peak ? `<p>Su mayor peso en el período visible se observa en <strong>${peak.year}</strong>, con <strong>${budgetShare(peak.share)}</strong>.</p>` : ""}<p class="budget-economic-reading-note">2027 es una previsión presupuestaria y no implica ejecución.</p>`;
  }
  renderBudgetEconomicTable();
  if (!renderGraph || typeof Chart === "undefined" || !selected) return;
  if (budgetEconomicChart) budgetEconomicChart.destroy();
  budgetEconomicChart = new Chart($("#budget-economic-chart"), { type: "bar", plugins: [budgetEconomicLabelsPlugin], data: { labels: years, datasets: [{ label: selected.name, data: selected.values.map((value) => value.share), rawValues: selected.values.map((value) => value.value), backgroundColor: years.map((year) => year === BUDGET_PROJECT_YEAR ? budgetProjectPatternStrong("#9a7711") : "rgba(92, 65, 152, .78)"), borderColor: years.map((year) => year === BUDGET_PROJECT_YEAR ? "#8b6810" : "#5c4198"), borderWidth: years.map((year) => year === BUDGET_PROJECT_YEAR ? 2 : 1), borderRadius: 6, categoryPercentage: .78, barPercentage: .92, maxBarThickness: 72 }] }, options: { responsive: true, maintainAspectRatio: false, layout: { padding: { top: 24 } }, plugins: { legend: { display: false }, tooltip: { backgroundColor: "#fff", titleColor: "#15233b", bodyColor: "#46556d", borderColor: "#c7d5e2", borderWidth: 1, padding: 11, callbacks: { label: (context) => `${context.label === BUDGET_PROJECT_YEAR ? "Proyecto 2027 · " : ""}${budgetShare(context.parsed.y)} · ${formatCents(context.dataset.rawValues[context.dataIndex])}` } } }, scales: { x: { grid: { display: false }, ticks: { color: "#33415a", font: { weight: "700" } } }, y: { beginAtZero: true, grace: "12%", grid: { color: "#e2e7ed" }, ticks: { callback: (value) => `${value}%` }, title: { display: true, text: "Participación en el total", color: "#60708a" } } } } });
}
function renderBudgetComposition(renderGraph = true) {
  document.querySelectorAll("[data-budget-composition-view]").forEach((button) => { const active = button.dataset.budgetCompositionView === budgetCompositionView; button.classList.toggle("active", active); button.setAttribute("aria-selected", String(active)); });
  $("#budget-object-view").hidden = budgetCompositionView !== "object"; $("#budget-economic-view").hidden = budgetCompositionView !== "economic";
  if (budgetCompositionView === "object") { if (budgetEconomicChart) { budgetEconomicChart.destroy(); budgetEconomicChart = null; } renderBudgetObjectComposition(renderGraph); }
  else { if (budgetCompositionChart) { budgetCompositionChart.destroy(); budgetCompositionChart = null; } renderBudgetEconomic(renderGraph); }
}
function renderBudgetFunctionsTable() {
  const years = visibleBudgetYears(), totals = budgetTotalsByYear(), baselineIndex = years.indexOf("2024"), latestIndex = years.length - 1;
  const allFunctions = [...new Map(budgetFunctionData.map((row) => [row.funcion_codigo, { code: row.funcion_codigo, name: row.funcion_nombre, finality: row.finalidad_nombre }])).values()].map((item) => {
    const values = years.map((year) => { const row = budgetFunctionData.find((entry) => entry.anio === year && entry.funcion_codigo === item.code), value = row ? cents(row, "monto_centavos") : 0; return { row, value, share: row && totals.get(year) ? value / totals.get(year) * 100 : null }; });
    const baseline = values[baselineIndex], latest = values[latestIndex];
    return { ...item, values, change: baseline?.row && latest.row ? latest.share - baseline.share : null };
  });
  const selectedYearIndex = years.indexOf(budgetTableSort.key), sortValue = (item) => budgetTableSort.key === "change" ? item.change : item.values[selectedYearIndex]?.share, direction = budgetTableSort.direction === "asc" ? 1 : -1;
  const filteredFunctions = selectedBudgetTableFinality ? allFunctions.filter((item) => item.finality === selectedBudgetTableFinality) : allFunctions;
  const functions = filteredFunctions.sort((a, b) => { const valueA = sortValue(a), valueB = sortValue(b), comparableA = Number.isFinite(valueA), comparableB = Number.isFinite(valueB); if (!comparableA && !comparableB) return a.name.localeCompare(b.name, "es"); if (!comparableA) return 1; if (!comparableB) return -1; return (valueA - valueB) * direction || a.name.localeCompare(b.name, "es"); });
  const visible = budgetTableExpanded ? functions : functions.slice(0, 10);
  const sortHeader = (key, label, project = false) => { const active = budgetTableSort.key === key, arrow = active ? budgetTableSort.direction === "asc" ? "↑" : "↓" : "", ariaSort = active ? budgetTableSort.direction === "asc" ? "ascending" : "descending" : "none", nextDirection = active && budgetTableSort.direction === "desc" ? "menor a mayor" : "mayor a menor"; return `<th class="number ${project ? "budget-project-column" : ""}" aria-sort="${ariaSort}"><button class="budget-sort-header ${active ? "active" : ""}" type="button" data-budget-sort="${key}" title="Ordenar de ${nextDirection}"><span class="budget-sort-label">${label}${project ? "<small>Proyecto</small>" : ""}</span><span class="budget-sort-direction" aria-hidden="true">${arrow}</span></button></th>`; };
  $("#budget-functions-head").innerHTML = `<th>Finalidad</th><th>Función</th>${years.map((year) => sortHeader(year, year, year === BUDGET_PROJECT_YEAR)).join("")}${sortHeader("change", "Cambio vs. 2024")}`;
  $("#budget-functions-table").innerHTML = visible.map((item) => `<tr><td>${escapeHtml(item.finality)}</td><td><strong>${escapeHtml(item.name)}</strong></td>${item.values.map((value, index) => `<td class="number ${years[index] === BUDGET_PROJECT_YEAR ? "budget-project-column" : ""}"><strong>${value.row ? budgetShare(value.share) : "—"}</strong><small>${value.row ? formatAxisAmount(value.value) : "Sin partida"}</small></td>`).join("")}<td class="number ${budgetChangeClass(item.change)}">${budgetPointChange(item.change)}</td></tr>`).join("");
  $("#toggle-budget-functions").hidden = functions.length <= 10; $("#toggle-budget-functions").setAttribute("aria-expanded", String(budgetTableExpanded)); $("#toggle-budget-functions").innerHTML = budgetTableExpanded ? 'Ver solo las 10 principales <span aria-hidden="true">↑</span>' : 'Ver todas las funciones <span aria-hidden="true">↓</span>';
}
function budgetSecretaryRecords() {
  const records = (closingBudgetData.jurisdicciones || []).map((row) => ({ year: String(row.anio), code: row.jurisdiccion_codigo, name: row.jurisdiccion_nombre, value: row.credito_vigente_centavos }));
  const latestPeriod = periods().at(-1), monthlyGroups = new Map();
  data.filter((row) => row.fecha_corte === latestPeriod).forEach((row) => {
    const key = `${row.jurisdiccion_codigo}|${row.jurisdiccion_nombre}`, item = monthlyGroups.get(key) || { year: "2026", code: row.jurisdiccion_codigo, name: row.jurisdiccion_nombre, value: 0 };
    item.value += cents(row, "credito_vigente_centavos"); monthlyGroups.set(key, item);
  });
  const projectGroups = new Map();
  projectBudgetData.programas.forEach((row) => {
    const key = `${row.jurisdiccion_codigo}|${row.jurisdiccion_nombre}`, item = projectGroups.get(key) || { year: BUDGET_PROJECT_YEAR, code: row.jurisdiccion_codigo, name: row.jurisdiccion_nombre, value: 0 };
    item.value += Number(row.monto_centavos || 0); projectGroups.set(key, item);
  });
  return [...records, ...monthlyGroups.values(), ...projectGroups.values()].filter((row) => row.value > 0);
}
function budgetSecretaryComparison() {
  const years = visibleBudgetYears(), yearSet = new Set(years), records = budgetSecretaryRecords().filter((row) => yearSet.has(row.year)), totals = new Map(years.map((year) => [year, records.filter((row) => row.year === year).reduce((total, row) => total + row.value, 0)])), groups = new Map();
  records.forEach((row) => {
    const key = normalizeDescriptionKey(row.name), item = groups.get(key) || { key, name: row.name, byYear: new Map() };
    item.name = row.name; item.byYear.set(row.year, (item.byYear.get(row.year) || 0) + row.value); groups.set(key, item);
  });
  const items = [...groups.values()].map((item) => {
    const values = years.map((year) => { const value = item.byYear.get(year) || 0, total = totals.get(year) || 0; return { year, value, share: value && total ? value / total * 100 : null }; }), baseline = values[years.indexOf("2024")], latest = values.at(-1);
    return { ...item, values, change: baseline?.share !== null && latest?.share !== null ? latest.share - baseline.share : null };
  });
  return { years, totals, items };
}
function renderBudgetSecretaryRanking() {
  const { years, totals, items } = budgetSecretaryComparison();
  if (!years.includes(selectedBudgetSecretaryYear)) selectedBudgetSecretaryYear = years.at(-1);
  $("#budget-secretary-year").innerHTML = years.map((year) => `<option value="${year}" ${year === selectedBudgetSecretaryYear ? "selected" : ""}>${year}${year === BUDGET_PROJECT_YEAR ? " · Proyecto" : year === "2026" ? " · Noviembre" : " · Cierre"}</option>`).join("");
  const yearIndex = years.indexOf(selectedBudgetSecretaryYear), ranked = items.map((item) => ({ name: item.name, ...item.values[yearIndex] })).filter((item) => item.value > 0).sort((a, b) => b.value - a.value), top = ranked.slice(0, 5), othersValue = ranked.slice(5).reduce((total, item) => total + item.value, 0), total = totals.get(selectedBudgetSecretaryYear) || 0, displayed = [...top, ...(othersValue ? [{ name: "Otros", value: othersValue, share: othersValue / total * 100 }] : [])], maxShare = Math.max(...displayed.map((item) => item.share), 1), colors = ["#1264a3", "#008a81", "#7b3fc6", "#d08b16", "#c45059", "#8c99a9"];
  const projectClass = selectedBudgetSecretaryYear === BUDGET_PROJECT_YEAR ? " budget-secretary-project-bar" : "";
  $("#budget-secretary-ranking").innerHTML = displayed.map((item, index) => `<li><div class="budget-secretary-rank-label"><strong>${escapeHtml(item.name)}</strong><span>${formatAxisAmount(item.value)} · ${budgetShare(item.share)}</span></div><div class="budget-secretary-bar-track" aria-hidden="true"><i class="${projectClass}" style="width:${item.share / maxShare * 100}%;background-color:${colors[index]}"></i></div></li>`).join("");
  $("#budget-secretary-ranking-context").innerHTML = selectedBudgetSecretaryYear === BUDGET_PROJECT_YEAR ? '<i class="budget-project-key" aria-hidden="true"></i> Proyecto de Presupuesto 2027' : selectedBudgetSecretaryYear === "2026" ? "Crédito vigente a noviembre de 2026" : `Crédito vigente al cierre de ${selectedBudgetSecretaryYear}`;
}
function renderBudgetSecretariesTable() {
  const { years, items } = budgetSecretaryComparison(), selectedYearIndex = years.indexOf(budgetSecretarySort.key), sortValue = (item) => budgetSecretarySort.key === "change" ? item.change : item.values[selectedYearIndex]?.share, direction = budgetSecretarySort.direction === "asc" ? 1 : -1;
  const sorted = items.sort((a, b) => { const valueA = sortValue(a), valueB = sortValue(b), comparableA = Number.isFinite(valueA), comparableB = Number.isFinite(valueB); if (!comparableA && !comparableB) return a.name.localeCompare(b.name, "es"); if (!comparableA) return 1; if (!comparableB) return -1; return (valueA - valueB) * direction || a.name.localeCompare(b.name, "es"); }), visible = budgetSecretaryTableExpanded ? sorted : sorted.slice(0, 12);
  const sortHeader = (key, label, project = false) => { const active = budgetSecretarySort.key === key, arrow = active ? budgetSecretarySort.direction === "asc" ? "↑" : "↓" : "", ariaSort = active ? budgetSecretarySort.direction === "asc" ? "ascending" : "descending" : "none", nextDirection = active && budgetSecretarySort.direction === "desc" ? "menor a mayor" : "mayor a menor"; return `<th class="number ${project ? "budget-project-column" : ""}" aria-sort="${ariaSort}"><button class="budget-sort-header ${active ? "active" : ""}" type="button" data-budget-secretary-sort="${key}" title="Ordenar de ${nextDirection}"><span class="budget-sort-label">${label}${project ? "<small>Proyecto</small>" : ""}</span><span class="budget-sort-direction" aria-hidden="true">${arrow}</span></button></th>`; };
  $("#budget-secretaries-head").innerHTML = `<th>Secretaría o área</th>${years.map((year) => sortHeader(year, year, year === BUDGET_PROJECT_YEAR)).join("")}${sortHeader("change", `Cambio ${years.at(-1)} vs. 2024`)}`;
  $("#budget-secretaries-table").innerHTML = visible.map((item) => `<tr><td><strong>${escapeHtml(item.name)}</strong></td>${item.values.map((value) => `<td class="number ${value.year === BUDGET_PROJECT_YEAR ? "budget-project-column" : ""}"><strong>${value.share === null ? "—" : budgetShare(value.share)}</strong><small>${value.share === null ? "Sin partida" : formatAxisAmount(value.value)}</small></td>`).join("")}<td class="number ${budgetChangeClass(item.change)}">${budgetPointChange(item.change)}</td></tr>`).join("");
  $("#toggle-budget-secretaries").hidden = sorted.length <= 12; $("#toggle-budget-secretaries").setAttribute("aria-expanded", String(budgetSecretaryTableExpanded)); $("#toggle-budget-secretaries").innerHTML = budgetSecretaryTableExpanded ? 'Ver solo las 12 principales <span aria-hidden="true">↑</span>' : 'Ver todas las áreas <span aria-hidden="true">↓</span>';
}
function renderBudgetSecretaries() {
  document.querySelectorAll("[data-budget-secretary-view]").forEach((button) => { const active = button.dataset.budgetSecretaryView === budgetSecretaryView; button.classList.toggle("active", active); button.setAttribute("aria-selected", String(active)); });
  $("#budget-secretary-bars-view").hidden = budgetSecretaryView !== "bars"; $("#budget-secretary-table-view").hidden = budgetSecretaryView !== "table";
  renderBudgetSecretaryRanking(); renderBudgetSecretariesTable();
}
function renderBudgetHistoryControl() {
  const button = $("#toggle-budget-history");
  button.setAttribute("aria-expanded", String(budgetEarlierYearsExpanded));
  button.innerHTML = budgetEarlierYearsExpanded ? 'Ocultar gestión Jatón <span aria-hidden="true">↑</span>' : 'Mostrar gestión Jatón (2020–2023) <span aria-hidden="true">↓</span>';
  $("#budget-history-status").textContent = budgetEarlierYearsExpanded ? "Se muestran 2020–2027." : "Vista inicial: 2024–2027.";
}
function renderBudgets(renderGraphs = true) { renderBudgetHistoryControl(); renderBudgetYearsChart(renderGraphs); renderBudgetFunction(renderGraphs); renderBudgetComposition(renderGraphs); renderBudgetFunctionsTable(); renderBudgetSecretaries(); }

function openSiteTarget(id, focus = false) {
  const target = document.getElementById(id);
  const pageView = target?.closest(".page-view");
  if (!pageView) return;

  const page = pageView.id.slice("page-".length);
  const pageChanged = pageView.hidden;
  document.querySelectorAll(".page-view").forEach((view) => { view.hidden = view !== pageView; });
  $("#header-tracking-tabs").hidden = page !== "tracking";
  document.querySelectorAll(".header-tabs [data-page]").forEach((button) => {
    const active = button.dataset.page === page;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });

  const trackingTarget = target.closest(".tracking-view");
  if (trackingTarget?.hidden) {
    const tracking = trackingTarget.id.slice("tracking-".length);
    document.querySelector(`.tracking-tabs [data-tracking="${tracking}"]`)?.click();
  } else if (pageChanged && page === "tracking") {
    requestAnimationFrame(() => {
      const activeTracking = $(".tracking-tabs [data-tracking].active")?.dataset.tracking;
      if (activeTracking === "resources") renderResources();
      else if (activeTracking === "funds") renderFunds();
      else render();
    });
  }
  if (pageChanged && page === "budgets") requestAnimationFrame(() => renderBudgets());

  const explanation = target.closest(".summary-revenue-explanation[hidden][id]");
  const revenueTab = target.closest(".summary-revenue-chart-card [role=tabpanel]") ??
    (explanation && document.querySelector(`[data-revenue-explanation="${explanation.id}"]`));
  if (revenueTab?.hidden) document.getElementById(revenueTab.getAttribute("aria-labelledby"))?.click();

  requestAnimationFrame(() => {
    if (focus) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
    if (target === pageView) window.scrollTo(0, 0);
    else target.scrollIntoView({ block: "start" });
  });
}

function navigateToSiteTarget(id, focus = false) {
  if (location.hash !== `#${id}`) history.pushState(null, "", `#${id}`);
  openSiteTarget(id, focus);
}

function setupSiteSearch() {
  const search = $(".site-search");
  const toggle = $("#site-search-toggle");
  const panel = $("#site-search-panel");
  const input = $("#site-search-input");
  const status = $("#site-search-status");
  const results = $("#site-search-results");

  function setOpen(open, restoreFocus = false) {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (open) input.focus();
    else if (restoreFocus) toggle.focus();
  }

  function updateResults() {
    const query = normalizeDescriptionKey(input.value);
    results.replaceChildren();
    if (!query) {
      status.textContent = "";
      return;
    }

    const terms = query.split(" ");
    const matches = [...document.querySelectorAll("main .page-view :is(h2, h3, h4)[id]")].flatMap((heading) => {
      const scope = heading.closest("article, section, figure, header, aside");
      const textBlocks = [...scope.querySelectorAll("p, figcaption")].filter(
        (block) => block.closest("article, section, figure, header, aside") === scope
      ).map((block) => block.textContent.trim()).filter(Boolean);
      const title = heading.textContent.trim();
      const normalizedTitle = normalizeDescriptionKey(title);
      const content = normalizeDescriptionKey(textBlocks.join(" "));
      if (!terms.every((term) => normalizedTitle.includes(term) || content.includes(term))) return [];

      const page = heading.closest(".page-view").id.slice("page-".length);
      const area = document.querySelector(`.header-tabs [data-page="${page}"]`).textContent.trim();
      const score = terms.filter((term) => normalizedTitle.includes(term)).length * 3 + Number(normalizedTitle.includes(query)) * 4;
      const excerpt = textBlocks.find((block) => terms.some((term) => normalizeDescriptionKey(block).includes(term)));
      return [{ heading, title, area, score, excerpt }];
    }).sort((first, second) => second.score - first.score).slice(0, 8);

    status.textContent = matches.length ? `${matches.length} ${matches.length === 1 ? "resultado" : "resultados"}` : "No encontramos coincidencias.";
    matches.forEach(({ heading, title, area, excerpt }) => {
      const item = document.createElement("li");
      const link = document.createElement("a");
      const name = document.createElement("strong");
      const context = document.createElement("span");
      link.href = `#${heading.id}`;
      name.textContent = title;
      context.textContent = area;
      link.append(name, context);
      if (excerpt) {
        const snippet = document.createElement("small");
        snippet.textContent = excerpt.length > 140 ? `${excerpt.slice(0, 137).trimEnd()}…` : excerpt;
        link.append(snippet);
      }
      item.append(link);
      results.append(item);
    });
  }

  toggle.addEventListener("click", () => setOpen(panel.hidden));
  input.addEventListener("input", updateResults);
  $("#site-search-form").addEventListener("submit", (event) => {
    event.preventDefault();
    results.querySelector("a")?.click();
  });
  search.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) setOpen(false, true);
  });
  document.addEventListener("click", (event) => {
    if (!search.contains(event.target)) setOpen(false);
    const link = event.target.closest("#site-search-results a, .summary-key-more");
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    setOpen(false);
    navigateToSiteTarget(link.hash.slice(1), true);
  });
}

function setupSiteNavigation() {
  document.querySelectorAll(".header-tabs [data-page], [data-page-target]").forEach((button) =>
    button.addEventListener("click", () => navigateToSiteTarget(`page-${button.dataset.page ?? button.dataset.pageTarget}`))
  );
  document.querySelectorAll("[data-tracking-target]").forEach((button) =>
    button.addEventListener("click", () => navigateToSiteTarget(`tracking-${button.dataset.trackingTarget}`))
  );
  window.addEventListener("hashchange", () => openSiteTarget(location.hash.slice(1) || "page-summary"));
  if (location.hash) openSiteTarget(location.hash.slice(1));
  setupSiteSearch();
}

async function init() {
  try {
    if (typeof Chart !== "undefined") Chart.defaults.devicePixelRatio = 2;
    data = (await Promise.all(DATA_FILES.map((file) => fetch(file).then((response) => { if (!response.ok) throw new Error(file); return response.text(); })))).flatMap(parseCSV);
    resourceData = (await Promise.all(RESOURCE_DATA_FILES.map((file) => fetch(file).then((response) => { if (!response.ok) throw new Error(file); return response.text(); })))).flatMap(parseCSV);
    fundData = (await Promise.all(FUND_DATA_FILES.map((file) => fetch(file).then((response) => { if (!response.ok) throw new Error(file); return response.text(); })))).flatMap(parseCSV);
    budgetFunctionData = await fetch(BUDGET_FUNCTION_DATA_FILE).then((response) => { if (!response.ok) throw new Error(BUDGET_FUNCTION_DATA_FILE); return response.text(); }).then(parseCSV);
    projectBudgetData = await fetch(PROJECT_BUDGET_DATA_FILE).then((response) => { if (!response.ok) throw new Error(PROJECT_BUDGET_DATA_FILE); return response.json(); });
    closingBudgetData = await fetch(CLOSING_BUDGET_DATA_FILE).then((response) => { if (!response.ok) throw new Error(CLOSING_BUDGET_DATA_FILE); return response.json(); });
    budgetClassificationData = await fetch(BUDGET_CLASSIFICATION_DATA_FILE).then((response) => { if (!response.ok) throw new Error(BUDGET_CLASSIFICATION_DATA_FILE); return response.json(); });
    descriptionData = await fetch(DESCRIPTION_DATA_FILE).then((response) => { if (!response.ok) throw new Error(DESCRIPTION_DATA_FILE); return response.json(); });
    fillFilters(); fillResourceFilters(); fillFundFilters(); fillBudgetFunctionFilter(); fillBudgetFinalityFilter(); render(); renderResources(false); renderFunds(false); renderBudgets(false); renderGuideDirectory();
    void setupSummaryPriorities();
    document.querySelectorAll("[data-period-year-toggle]").forEach((button) => button.addEventListener("click", () => { const months = button.closest(".period-year").querySelector(".month-list"), expanded = months.hidden; months.hidden = !expanded; button.classList.toggle("expanded", expanded); button.setAttribute("aria-expanded", String(expanded)); }));
    const latestLoadedPeriod = [...periods(), ...resourcePeriods(), ...fundPeriods()].sort((a, b) => date({ fecha_corte: a }) - date({ fecha_corte: b })).at(-1);
    const updatedPeriod = $("#updated-period");
    if (updatedPeriod) updatedPeriod.textContent = latestLoadedPeriod ? updateDateFormat.format(date({ fecha_corte: latestLoadedPeriod })) : "Sin datos";
    $("#period-filter").addEventListener("click", (event) => {
      const yearButton = event.target.closest("[data-year]");
      if (yearButton) {
        const year = yearButton.dataset.year, yearPeriods = periods().filter((period) => period.endsWith(`/${year}`)), allSelected = yearPeriods.every((period) => selectedPeriods.has(period));
        yearPeriods.forEach((period) => allSelected ? selectedPeriods.delete(period) : selectedPeriods.add(period));
      } else {
        const chip = event.target.closest("[data-period]"); if (!chip) return;
        const period = chip.dataset.period; selectedPeriods.has(period) ? selectedPeriods.delete(period) : selectedPeriods.add(period);
      }
      document.querySelectorAll(".month-option[data-period]").forEach((chip) => { chip.classList.toggle("active", selectedPeriods.has(chip.dataset.period)); chip.setAttribute("aria-pressed", selectedPeriods.has(chip.dataset.period)); });
      const isAllSelected = selectedPeriods.size === periods().length;
      $("#toggle-periods").textContent = isAllSelected ? "Quitar todos" : "Seleccionar todos";
      bridgeFocusPeriod = null; render();
    });
    $("#jurisdiction-filter").addEventListener("change", () => { selectedPrograms = new Set(programsForSelectedJurisdiction()); expandedSecretaries.clear(); renderProgramChips(); fillExpenseDependentFilters(); render(); });
    $("#program-filter").addEventListener("change", (event) => { const checkbox = event.target.closest("[data-program]"); if (!checkbox) return; checkbox.checked ? selectedPrograms.add(checkbox.dataset.program) : selectedPrograms.delete(checkbox.dataset.program); renderProgramChips(); fillExpenseDependentFilters(); render(); });
    $("#program-filter").addEventListener("click", (event) => { const onlyButton = event.target.closest("[data-only-program]"); if (!onlyButton) return; selectedPrograms = new Set([onlyButton.dataset.onlyProgram]); renderProgramChips(); fillExpenseDependentFilters(); render(); });
    $("#select-all-programs").addEventListener("click", () => { selectedPrograms = new Set(programsForSelectedJurisdiction()); renderProgramChips(); fillExpenseDependentFilters(); render(); });
    $("#clear-programs").addEventListener("click", () => { selectedPrograms.clear(); renderProgramChips(); fillExpenseDependentFilters(); render(); });
    $("#toggle-program-panel").addEventListener("click", () => { const body = $("#program-panel-body"), collapsed = !body.hidden; body.hidden = collapsed; $("#toggle-program-panel").textContent = collapsed ? "Mostrar" : "Reducir"; $("#toggle-program-panel").setAttribute("aria-expanded", String(!collapsed)); });
    setupFilterPanelToggle("#toggle-filter-sidebar", "#filter-sidebar-body", "#dashboard-layout", "filtros de gastos");
    $("#toggle-resource-filters").addEventListener("click", () => { const body = $("#resource-filter-body"), collapsed = !body.hidden; body.hidden = collapsed; $("#resource-filters-title").closest(".resource-filters").classList.toggle("filters-compact", collapsed); $("#toggle-resource-filters").textContent = collapsed ? "Mostrar" : "Reducir"; $("#toggle-resource-filters").setAttribute("aria-expanded", String(!collapsed)); });
    setupFilterPanelToggle("#toggle-fund-filters", "#fund-filter-body", "#fund-layout", "filtros de fondos");
    $("#toggle-periods").addEventListener("click", () => { selectedPeriods = selectedPeriods.size === periods().length ? new Set() : new Set(periods()); bridgeFocusPeriod = null; $("#toggle-periods").textContent = selectedPeriods.size ? "Quitar todos" : "Seleccionar todos"; document.querySelectorAll(".month-option[data-period]").forEach((chip) => { chip.classList.toggle("active", selectedPeriods.has(chip.dataset.period)); chip.setAttribute("aria-pressed", selectedPeriods.has(chip.dataset.period)); }); render(); });
    $("#source-filter").addEventListener("change", () => { fillExpenseObjectFilter(); render(); });
    ["#object-filter", "#detail-breakdown-filter", "#ranking-dimension"].forEach((id) => $(id).addEventListener("change", render));
    document.querySelectorAll("[data-chart]").forEach((tab) => tab.addEventListener("click", () => { activeChart = tab.dataset.chart; document.querySelectorAll("[data-chart]").forEach((item) => { item.classList.toggle("active", item === tab); item.setAttribute("aria-selected", String(item === tab)); }); renderChart(filteredRows()); }));
    $("#show-bar-values").addEventListener("change", (event) => { showBarValues = event.target.checked; renderChart(filteredRows()); });
    const moveBridgeFocus = (direction) => { const available = aggregatePeriods(filteredRows(true)).map((value) => value.period), index = available.indexOf(bridgeFocusPeriod), nextIndex = Math.min(Math.max(index + direction, 0), available.length - 1); if (available[nextIndex]) { bridgeFocusPeriod = available[nextIndex]; renderChart(filteredRows()); } };
    $("#bridge-previous").addEventListener("click", () => moveBridgeFocus(-1)); $("#bridge-next").addEventListener("click", () => moveBridgeFocus(1));
    $("#budget-function-filter").addEventListener("change", (event) => { selectedBudgetFunction = event.target.value; renderBudgetFunction(); });
    document.querySelectorAll("[data-budget-composition-view]").forEach((button) => button.addEventListener("click", () => { budgetCompositionView = button.dataset.budgetCompositionView; renderBudgetComposition(); }));
    $("#budget-economic-filter").addEventListener("change", (event) => { selectedBudgetEconomicConcept = event.target.value; renderBudgetEconomic(); });
    $("#budget-economic-head").addEventListener("click", (event) => { const button = event.target.closest("[data-budget-economic-sort]"); if (!button) return; const key = button.dataset.budgetEconomicSort; if (budgetEconomicSort.key === key) budgetEconomicSort.direction = budgetEconomicSort.direction === "asc" ? "desc" : "asc"; else budgetEconomicSort = { key, direction: "desc" }; renderBudgetEconomicTable(); });
    $("#toggle-budget-history").addEventListener("click", () => { budgetEarlierYearsExpanded = !budgetEarlierYearsExpanded; if (!visibleBudgetYears().includes(budgetTableSort.key) && budgetTableSort.key !== "change") budgetTableSort = { key: BUDGET_PROJECT_YEAR, direction: "desc" }; if (!visibleBudgetYears().includes(budgetSecretarySort.key) && budgetSecretarySort.key !== "change") budgetSecretarySort = { key: BUDGET_PROJECT_YEAR, direction: "desc" }; if (!visibleBudgetYears().includes(budgetEconomicSort.key) && budgetEconomicSort.key !== "change") budgetEconomicSort = { key: BUDGET_PROJECT_YEAR, direction: "desc" }; renderBudgets(); });
    $("#budget-finality-filter").addEventListener("change", (event) => { selectedBudgetTableFinality = event.target.value; budgetTableExpanded = false; renderBudgetFunctionsTable(); });
    $("#budget-functions-head").addEventListener("click", (event) => { const button = event.target.closest("[data-budget-sort]"); if (!button) return; const key = button.dataset.budgetSort; if (budgetTableSort.key === key) budgetTableSort.direction = budgetTableSort.direction === "asc" ? "desc" : "asc"; else budgetTableSort = { key, direction: "desc" }; renderBudgetFunctionsTable(); });
    $("#toggle-budget-functions").addEventListener("click", () => { budgetTableExpanded = !budgetTableExpanded; renderBudgetFunctionsTable(); });
    document.querySelectorAll("[data-budget-secretary-view]").forEach((button) => button.addEventListener("click", () => { budgetSecretaryView = button.dataset.budgetSecretaryView; renderBudgetSecretaries(); }));
    $("#budget-secretary-year").addEventListener("change", (event) => { selectedBudgetSecretaryYear = event.target.value; renderBudgetSecretaryRanking(); });
    $("#budget-secretaries-head").addEventListener("click", (event) => { const button = event.target.closest("[data-budget-secretary-sort]"); if (!button) return; const key = button.dataset.budgetSecretarySort; if (budgetSecretarySort.key === key) budgetSecretarySort.direction = budgetSecretarySort.direction === "asc" ? "desc" : "asc"; else budgetSecretarySort = { key, direction: "desc" }; renderBudgetSecretariesTable(); });
    $("#toggle-budget-secretaries").addEventListener("click", () => { budgetSecretaryTableExpanded = !budgetSecretaryTableExpanded; renderBudgetSecretariesTable(); });
    document.querySelectorAll(".tracking-tabs [data-tracking]").forEach((button) => button.addEventListener("click", () => { const tracking = button.dataset.tracking; document.querySelectorAll(".tracking-view").forEach((view) => { view.hidden = view.id !== `tracking-${tracking}`; }); document.querySelectorAll(".tracking-tabs [data-tracking]").forEach((item) => { item.classList.toggle("active", item === button); item.setAttribute("aria-selected", String(item === button)); }); if (tracking === "resources") requestAnimationFrame(() => renderResources()); else if (tracking === "funds") requestAnimationFrame(() => renderFunds()); else requestAnimationFrame(() => render()); }));
    $("#detail-table").addEventListener("click", (event) => { const button = event.target.closest(".expand-row"); if (!button) return; const name = button.dataset.secretary; expandedSecretaries.has(name) ? expandedSecretaries.delete(name) : expandedSecretaries.add(name); renderTable(filteredRows()); });
    document.querySelectorAll(".sort-header").forEach((button) => button.addEventListener("click", () => { const key = button.dataset.sort; expenseTablePage = 1; if (tableSort.key === key) tableSort.direction = tableSort.direction === "asc" ? "desc" : "asc"; else { tableSort.key = key; tableSort.direction = key === "name" || key === "breakdown" ? "asc" : "desc"; } renderTable(filteredRows()); }));
    $("#clear-filters").addEventListener("click", resetFilters);
    document.querySelectorAll("[data-download-view]").forEach((button) => button.addEventListener("click", () => openDownloadDialog(button.dataset.downloadView)));
    $("#generate-download").addEventListener("click", () => { const selected = [...$("#download-options").querySelectorAll("input:checked:not(:disabled)")].map((input) => input.value); if (!selected.length) { $("#download-error").hidden = false; return; } $("#download-error").hidden = true; exportDashboardImage(activeDownloadView, selected); $("#download-dialog").close(); });
    $("#guide-directory-table").addEventListener("click", (event) => { const button = event.target.closest("[data-guide-secretary]"); if (!button) return; const code = button.dataset.guideSecretary; guideExpandedSecretaries.has(code) ? guideExpandedSecretaries.delete(code) : guideExpandedSecretaries.add(code); renderGuideDirectory(); });
    document.addEventListener("click", (event) => { const button = event.target.closest("[data-description-jurisdiction]"); if (!button) return; const jurisdiction = button.dataset.descriptionJurisdiction, programCode = button.dataset.descriptionProgram; if (programCode) openDescriptionDialog(programDescription(jurisdiction, programCode), button.dataset.descriptionName || "Programa", "Descripción del programa"); else openDescriptionDialog(policyDescription(jurisdiction), jurisdiction, "Política presupuestaria"); });
    document.querySelectorAll(".table-pagination").forEach((pagination) => pagination.addEventListener("click", (event) => { const button = event.target.closest("[data-pagination]"); if (!button || button.disabled) return; const page = Number(button.dataset.page); if (button.dataset.pagination === "expenses") { expenseTablePage = page; renderTable(filteredRows()); } else if (button.dataset.pagination === "resources") { resourceTablePage = page; renderResourceTable(resourceFilteredRows(), [...resourceSelectedPeriods].sort((a, b) => date({ fecha_corte: a }) - date({ fecha_corte: b })).at(-1)); } else if (button.dataset.pagination === "guide") { guideTablePage = page; renderGuideDirectory(); } else { fundTablePage = page; renderFundTable(fundFilteredRows(), [...fundSelectedPeriods].sort((a, b) => date({ fecha_corte: a }) - date({ fecha_corte: b })).at(-1)); } }));
    $("#resource-period-filter").addEventListener("click", (event) => {
      const yearButton = event.target.closest("[data-resource-year]");
      if (yearButton) { const year = yearButton.dataset.resourceYear, yearPeriods = resourcePeriods().filter((period) => period.endsWith(`/${year}`)), allSelected = yearPeriods.every((period) => resourceSelectedPeriods.has(period)); yearPeriods.forEach((period) => allSelected ? resourceSelectedPeriods.delete(period) : resourceSelectedPeriods.add(period)); }
      else { const button = event.target.closest("[data-resource-period]"); if (!button) return; resourceSelectedPeriods.has(button.dataset.resourcePeriod) ? resourceSelectedPeriods.delete(button.dataset.resourcePeriod) : resourceSelectedPeriods.add(button.dataset.resourcePeriod); }
      document.querySelectorAll("[data-resource-period]").forEach((button) => { const active = resourceSelectedPeriods.has(button.dataset.resourcePeriod); button.classList.toggle("active", active); button.setAttribute("aria-pressed", String(active)); }); $("#resource-toggle-periods").textContent = resourceSelectedPeriods.size === resourcePeriods().length ? "Quitar todos" : "Seleccionar todos"; renderResources();
    });
    $("#resource-toggle-periods").addEventListener("click", () => { resourceSelectedPeriods = resourceSelectedPeriods.size === resourcePeriods().length ? new Set() : new Set(resourcePeriods()); document.querySelectorAll("[data-resource-period]").forEach((button) => { const active = resourceSelectedPeriods.has(button.dataset.resourcePeriod); button.classList.toggle("active", active); button.setAttribute("aria-pressed", String(active)); }); $("#resource-toggle-periods").textContent = resourceSelectedPeriods.size ? "Quitar todos" : "Seleccionar todos"; renderResources(); });
    $("#resource-filter-body").addEventListener("click", (event) => { const clear = event.target.closest("[data-clear-resource]"); if (clear) { ({ major: resourceSelectedMajors, detail: resourceSelectedDetails })[clear.dataset.clearResource].clear(); renderResourceOptionButtons(); renderResources(); return; } const button = event.target.closest("[data-resource-filter]"); if (!button) return; const sets = { major: resourceSelectedMajors, detail: resourceSelectedDetails }, selected = sets[button.dataset.resourceFilter], value = button.dataset.value; selected.has(value) ? selected.delete(value) : selected.add(value); resourceExpandedMajors.clear(); resourceTablePage = 1; renderResourceOptionButtons(); renderResources(); });
    $("#resource-clear-filters").addEventListener("click", resetResourceFilters);
    $("#resource-detail-table").addEventListener("click", (event) => { const button = event.target.closest("[data-resource-major]"); if (!button) return; const key = button.dataset.resourceMajor; resourceExpandedMajors.has(key) ? resourceExpandedMajors.delete(key) : resourceExpandedMajors.add(key); renderResourceTable(resourceFilteredRows(), [...resourceSelectedPeriods].sort((a, b) => date({ fecha_corte: a }) - date({ fecha_corte: b })).at(-1)); });
    document.querySelectorAll("[data-resource-chart]").forEach((button) => button.addEventListener("click", () => { resourceActiveChart = button.dataset.resourceChart; document.querySelectorAll("[data-resource-chart]").forEach((item) => { item.classList.toggle("active", item === button); item.setAttribute("aria-selected", String(item === button)); }); renderResourceChart(resourceFilteredRows()); }));
    $("#resource-show-values").addEventListener("change", (event) => { resourceShowValues = event.target.checked; renderResourceChart(resourceFilteredRows()); });
    document.querySelectorAll("[data-resource-growth]").forEach((button) => button.addEventListener("click", () => { resourceGrowthDimension = button.dataset.resourceGrowth; document.querySelectorAll("[data-resource-growth]").forEach((item) => { item.classList.toggle("active", item === button); item.setAttribute("aria-selected", String(item === button)); }); renderResources(); }));
    $("#toggle-heatmap").addEventListener("click", () => { heatmapExpanded = !heatmapExpanded; renderHeatmap(filteredRows(), selectedPeriodSequence().at(-1)); });
    $("#fund-period-filter").addEventListener("click", (event) => { const yearButton = event.target.closest("[data-fund-year]"); if (yearButton) { const year = yearButton.dataset.fundYear, yearPeriods = fundPeriods().filter((period) => period.endsWith(`/${year}`)), allSelected = yearPeriods.every((period) => fundSelectedPeriods.has(period)); yearPeriods.forEach((period) => allSelected ? fundSelectedPeriods.delete(period) : fundSelectedPeriods.add(period)); } else { const button = event.target.closest("[data-fund-period]"); if (!button) return; fundSelectedPeriods.has(button.dataset.fundPeriod) ? fundSelectedPeriods.delete(button.dataset.fundPeriod) : fundSelectedPeriods.add(button.dataset.fundPeriod); } document.querySelectorAll("[data-fund-period]").forEach((button) => { const active = fundSelectedPeriods.has(button.dataset.fundPeriod); button.classList.toggle("active", active); button.setAttribute("aria-pressed", String(active)); }); $("#fund-toggle-periods").textContent = fundSelectedPeriods.size === fundPeriods().length ? "Quitar todos" : "Seleccionar todos"; renderFunds(); });
    $("#fund-toggle-periods").addEventListener("click", () => { fundSelectedPeriods = fundSelectedPeriods.size === fundPeriods().length ? new Set() : new Set(fundPeriods()); document.querySelectorAll("[data-fund-period]").forEach((button) => { const active = fundSelectedPeriods.has(button.dataset.fundPeriod); button.classList.toggle("active", active); button.setAttribute("aria-pressed", String(active)); }); $("#fund-toggle-periods").textContent = fundSelectedPeriods.size ? "Quitar todos" : "Seleccionar todos"; renderFunds(); });
    $("#fund-origin-filter").addEventListener("change", () => { fundExpandedOrigins.clear(); fillFundNameFilter(); renderFunds(); }); $("#fund-name-filter").addEventListener("change", () => { fundExpandedOrigins.clear(); renderFunds(); }); $("#fund-clear-filters").addEventListener("click", resetFundFilters);
    $("#fund-detail-table").addEventListener("click", (event) => { const button = event.target.closest("[data-fund-origin]"); if (!button) return; const key = button.dataset.fundOrigin; fundExpandedOrigins.has(key) ? fundExpandedOrigins.delete(key) : fundExpandedOrigins.add(key); renderFundTable(fundFilteredRows(), [...fundSelectedPeriods].sort((a, b) => date({ fecha_corte: a }) - date({ fecha_corte: b })).at(-1)); });
    document.querySelectorAll("[data-fund-ranking]").forEach((button) => button.addEventListener("click", () => { fundRankingMetric = button.dataset.fundRanking; renderFunds(); }));
    document.querySelectorAll("[data-fund-chart]").forEach((button) => button.addEventListener("click", () => { fundActiveChart = button.dataset.fundChart; document.querySelectorAll("[data-fund-chart]").forEach((item) => { item.classList.toggle("active", item === button); item.setAttribute("aria-selected", String(item === button)); }); renderFundChart(fundFilteredRows()); }));
    $("#fund-show-values").addEventListener("change", (event) => { fundShowValues = event.target.checked; renderFundChart(fundFilteredRows()); });
  } catch (error) { const updatedPeriod = $("#updated-period"); if (updatedPeriod) updatedPeriod.textContent = "Error al cargar"; console.error(error); }
  setupSiteNavigation();
}
init();
