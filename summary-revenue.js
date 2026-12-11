(() => {
  const charts = [
    {
      id: "summary-revenue-total",
      max: 60,
      series: [{ name: "Recursos No Tributarios: Tasas, Derechos y Multas.", tone: "blue" }],
      rows: [
        [2023, [37.0], [19_740_291_853]],
        [2024, [39.1], [61_108_209_819]],
        [2025, [42.6], [105_227_376_373]],
        [2026, [47.6], [133_348_515_808]],
      ],
    },
    {
      id: "summary-revenue-breakdown",
      stacked: true,
      max: 60,
      series: [
        { name: "Tasas", tone: "teal" },
        { name: "Derechos", tone: "blue" },
        { name: "Multas", tone: "violet" },
        { name: "Otros", tone: "slate" },
      ],
      rows: [
        [2023, [10.0, 25.4, 1.2, 0.4], [5_314_628_850, 13_560_729_957, 633_466_146, 231_466_900]],
        [2024, [7.8, 27.9, 2.8, 0.6], [12_217_518_245, 43_577_243_982, 4_363_973_538, 949_474_054]],
        [2025, [10.8, 28.0, 3.4, 0.5], [26_582_164_013, 69_174_147_654, 8_339_847_288, 1_131_217_418]],
        [2026, [13.1, 29.9, 3.9, 0.7], [36_807_941_691, 83_881_654_341, 10_827_486_602, 1_831_433_174]],
      ],
    },
    {
      id: "summary-revenue-transfers",
      max: 6,
      showLegend: false,
      series: [{ name: "Transferencias corrientes y de capital", tone: "teal" }],
      rows: [
        [2023, [4.9], [2_629_467_986]],
        [2024, [0.7], [1_160_747_749]],
        [2025, [0.4], [945_956_033]],
        [2026, [0.4], [1_071_299_199]],
        [2027, [0.4], [1_677_796_345]],
      ],
    },
    {
      id: "summary-revenue-sharing",
      max: 30,
      showLegend: false,
      series: [{ name: "Coparticipación federal (Nación)", tone: "blue" }],
      rows: [
        [2023, [24.2], [12_887_104_927]],
        [2024, [25.0], [39_095_263_378]],
        [2025, [21.0], [51_783_534_927]],
        [2026, [20.5], [57_467_979_178]],
        [2027, [20.4], [83_912_217_897]],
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
    const { stacked, max, series, rows } = chart;
    const ticks = [max, max * 2 / 3, max / 3, 0].map((value) => `<span>${value}%</span>`).join("");
    const columns = rows.map(([year, shares, amounts]) => {
      const period = periods[year];
      const yearLabel = period ? `${year} · ${period.full}` : year;
      const segments = series.map(({ name, tone }, index) => {
        const amount = amounts[index];
        const share = shares[index];
        const label = percent(share);
        const showLabel = !stacked || share / max >= .105;
        const detail = `${yearLabel} · ${name} | ${label} del total | ${formatMoney(amount)}`;
        const segment = `<span class="summary-revenue-segment revenue-tone-${tone}" style="--bar-size: ${share / max * 100}%"
          role="img" tabindex="0" aria-label="${detail}">${showLabel ? `<b aria-hidden="true">${label}</b>` : ""}</span>`;
        return stacked ? segment : `<span class="summary-revenue-column">${segment}</span>`;
      }).join("");
      const bars = stacked ? `<span class="summary-revenue-column">${segments}</span>` : segments;
      return `<div class="summary-revenue-year${year === 2027 ? " is-project" : ""}${year === 2026 ? " is-partial" : ""}">
        <div class="summary-revenue-year-bars">${bars}</div>
        <span class="summary-revenue-period">${year}${period ? ` <small>${period.short}</small>` : ""}</span>
      </div>`;
    }).join("");
    return `
      <div class="summary-revenue-plot${stacked ? " summary-revenue-stacked" : ""}">
        <div class="summary-revenue-axis" aria-hidden="true">${ticks}</div>
        <div class="summary-revenue-years" style="--year-count: ${rows.length}">
          ${columns}
        </div>
      </div>`;
  }

  function setupRevenueChart(chart) {
    const { id, series, showLegend = true } = chart;
    const figure = document.getElementById(id);
    const region = figure.querySelector(".summary-revenue-series");
    const legend = showLegend ? `
      <ul class="summary-revenue-legend" role="list">
        ${series.map(({ name, tone }) => `<li><i class="revenue-tone-${tone}" aria-hidden="true"></i>${name}</li>`).join("")}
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

  const tabs = [...document.querySelectorAll(".summary-revenue-tabs [role=tab]")];
  function selectRevenueTab(index) {
    tabs.forEach((tab, position) => {
      const selected = position === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute("aria-controls"));
      panel.hidden = !selected;
      panel.querySelector(".summary-revenue-tooltip").hidden = true;
    });
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectRevenueTab(index));
    tab.addEventListener("keydown", (event) => {
      const nextTabs = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1 };
      const next = nextTabs[event.key];
      if (next === undefined) return;
      event.preventDefault();
      selectRevenueTab(next);
      tabs[next].focus();
    });
  });
})();
