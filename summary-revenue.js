(() => {
  const charts = [
    {
      id: "summary-revenue-total",
      max: 60,
      name: "Recursos No Tributarios: Tasas (TGI), Derechos (DReI) y Multas.",
      tone: "blue",
      showLegend: true,
      rows: [
        [2023, 37.0, 19_740_291_853],
        [2024, 39.1, 61_108_209_819],
        [2025, 42.6, 105_227_376_373],
        [2026, 47.6, 133_348_515_808],
        [2027, 35.6, 146_463_745_762],
      ],
    },
    {
      id: "summary-revenue-transfers",
      max: 6,
      name: "Transferencias corrientes y de capital",
      tone: "teal",
      rows: [
        [2023, 4.9, 2_629_467_986],
        [2024, 0.7, 1_160_747_749],
        [2025, 0.4, 945_956_033],
        [2026, 0.4, 1_071_299_199],
        [2027, 0.4, 1_677_796_345],
      ],
    },
    {
      id: "summary-revenue-sharing",
      max: 30,
      name: "Coparticipación federal (Nación)",
      tone: "blue",
      rows: [
        [2023, 24.2, 12_887_104_927],
        [2024, 25.0, 39_095_263_378],
        [2025, 21.0, 51_783_534_927],
        [2026, 20.5, 57_467_979_178],
        [2027, 20.4, 83_912_217_897],
      ],
    },
  ];

  const number = new Intl.NumberFormat("es-AR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const percent = (value) => `${number.format(value)}%`;
  const periods = {
    2026: { short: "A nov.", full: "Hasta noviembre" },
    2027: { short: "Proy.", full: "Proyecto" },
  };

  const pesos = new Intl.NumberFormat("es-AR");
  const formatMoney = (value) => `$ ${pesos.format(value)}`;

  function renderRevenuePlot(chart) {
    const { max, name, tone, rows } = chart;
    const ticks = [max, max * 2 / 3, max / 3, 0].map((value) => `<span>${value}%</span>`).join("");
    const columns = rows.map(([year, share, amount]) => {
      const period = periods[year];
      const yearLabel = period ? `${year} · ${period.full}` : year;
      const label = percent(share);
      const detail = `${yearLabel} · ${name} | ${label} del total | ${formatMoney(amount)}`;
      return `<div class="summary-revenue-year${year === 2027 ? " is-project" : ""}">
        <div class="summary-revenue-year-bars">
          <span class="summary-revenue-column">
            <span class="summary-revenue-segment revenue-tone-${tone}" style="--bar-size: ${share / max * 100}%"
              role="img" tabindex="0" aria-label="${detail}"><b aria-hidden="true">${label}</b></span>
          </span>
        </div>
        <span class="summary-revenue-period">${year}${period ? ` <small>${period.short}</small>` : ""}</span>
      </div>`;
    }).join("");
    return `
      <div class="summary-revenue-plot">
        <div class="summary-revenue-axis" aria-hidden="true">${ticks}</div>
        <div class="summary-revenue-years" style="--year-count: ${rows.length}">
          ${columns}
        </div>
      </div>`;
  }

  function setupRevenueChart(chart) {
    const { id, name, tone, showLegend } = chart;
    const figure = document.getElementById(id);
    const region = figure.querySelector(".summary-revenue-series");
    const legend = showLegend ? `
      <ul class="summary-revenue-legend" role="list">
        <li><i class="revenue-tone-${tone}" aria-hidden="true"></i>${name}</li>
      </ul>` : "";
    region.innerHTML = `
      ${legend}
      ${renderRevenuePlot(chart)}
      <div class="summary-revenue-tooltip" aria-hidden="true" hidden></div>`;
    const content = region.querySelector(".summary-revenue-plot");
    const tooltip = region.querySelector(".summary-revenue-tooltip");

    const hideTooltip = () => { tooltip.hidden = true; };
    const showTooltip = (event) => {
      const bar = event.target.closest(".summary-revenue-segment");
      if (!bar) return;
      tooltip.textContent = bar.getAttribute("aria-label");
      tooltip.hidden = false;
      const barRect = bar.getBoundingClientRect();
      const figureRect = figure.getBoundingClientRect();
      const half = tooltip.offsetWidth / 2;
      const x = barRect.left - figureRect.left + barRect.width / 2;
      tooltip.style.left = `${Math.max(half + 8, Math.min(x, figureRect.width - half - 8))}px`;
      tooltip.style.top = `${barRect.top - figureRect.top - 8}px`;
    };
    content.addEventListener("pointerover", showTooltip);
    content.addEventListener("pointerout", (event) => {
      const bar = event.target.closest(".summary-revenue-segment");
      if (bar && !bar.contains(event.relatedTarget) && bar !== document.activeElement) hideTooltip();
    });
    content.addEventListener("focusin", showTooltip);
    content.addEventListener("focusout", hideTooltip);
    content.addEventListener("click", showTooltip);
    content.addEventListener("keydown", (event) => {
      if (event.key === "Escape") hideTooltip();
    });
  }

  charts.forEach(setupRevenueChart);
})();
