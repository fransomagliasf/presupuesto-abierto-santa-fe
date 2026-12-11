(() => {
  const charts = [
    {
      id: "summary-revenue-total",
      max: 60,
      moneyMax: 180,
      series: [{ name: "Recursos no tributarios", tone: "blue" }],
      rows: [
        [2023, [37.0], [19_740_291_853]],
        [2024, [39.1], [61_108_209_819]],
        [2025, [42.6], [105_227_376_373]],
        [2026, [47.6], [133_348_515_808]],
        [2027, [35.6], [146_463_745_762]],
      ],
    },
    {
      id: "summary-revenue-breakdown",
      stacked: true,
      max: 60,
      moneyMax: 180,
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
        [2027, [8.5, 25.3, 1.3, 0.4], [35_129_013_231, 104_307_393_703, 5_383_076_542, 1_644_262_286]],
      ],
    },
    {
      id: "summary-revenue-transfers",
      max: 6,
      showLegend: false,
      ranges: [
        { title: "Poletti", from: 2024, to: 2027 },
      ],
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
  const compact = (value) => number.format(value / 1e9);

  function renderRevenuePlot(chart, unit) {
    const { id, stacked, max, moneyMax, ranges, series, rows } = chart;
    const money = unit === "money";
    const scale = money ? moneyMax : max;
    const ticks = [scale, scale * 2 / 3, scale / 3, 0].map((value) =>
      `<span>${value}${money ? "" : "%"}</span>`
    ).join("");
    const annotations = ranges?.map(({ title, from, to }) => {
      const start = rows.findIndex(([year]) => year === from) + 1;
      const end = rows.findIndex(([year]) => year === to) + 2;
      return `<div class="summary-revenue-range" style="grid-column: ${start} / ${end}"><span>${title}</span></div>`;
    }).join("");
    const columns = rows.map(([year, shares, amounts]) => {
      const period = periods[year];
      const yearLabel = period ? `${year} · ${period.full}` : year;
      const segments = series.map(({ name, tone }, index) => {
        const amount = amounts[index];
        const share = shares[index];
        const value = money ? amount / 1e9 : share;
        const label = money ? `$${compact(amount)}` : percent(share);
        const showLabel = !stacked || value / scale >= .105;
        const detail = `${yearLabel} · ${name} | ${percent(share)} del total | ${formatMoney(amount)}`;
        const segment = `<span class="summary-revenue-segment revenue-tone-${tone}" style="--bar-size: ${value / scale * 100}%"
          role="img" tabindex="0" aria-label="${detail}">${showLabel ? `<b aria-hidden="true">${label}</b>` : ""}</span>`;
        return stacked ? segment : `<span class="summary-revenue-column">${segment}</span>`;
      }).join("");
      const bars = stacked ? `<span class="summary-revenue-column">${segments}</span>` : segments;
      return `<div class="summary-revenue-year${year === 2027 ? " is-project" : ""}${year === 2026 ? " is-partial" : ""}">
        <div class="summary-revenue-year-bars">${bars}</div>
        <span class="summary-revenue-period">${year}${period ? ` <small>${period.short}</small>` : ""}</span>
      </div>`;
    }).join("");
    const headers = series.map(({ name }) => `<th scope="col">${name}</th>`).join("");
    const table = rows.map(([year, shares, amounts]) => {
      const period = periods[year];
      const cells = money ? amounts.map(formatMoney) : shares.map(percent);
      return `<tr><th scope="row">${year}${period ? ` · ${period.full}` : ""}</th>
        ${cells.map((value) => `<td class="number">${value}</td>`).join("")}</tr>`;
    }).join("");
    return `
      <div class="summary-revenue-plot summary-revenue-multiplot${stacked ? " summary-revenue-stacked" : ""}${annotations ? " has-ranges" : ""}">
        <div class="summary-revenue-axis" aria-hidden="true">${ticks}</div>
        <div class="summary-revenue-years" style="--year-count: ${rows.length}">
          ${annotations ? `<div class="summary-revenue-annotations">${annotations}</div>` : ""}
          ${columns}
        </div>
      </div>
      <details class="summary-revenue-values">
        <summary>Ver ${money ? "montos" : "porcentajes"} por año</summary>
        <div class="table-wrap" tabindex="0">
          <table aria-labelledby="${id}-title">
            <thead><tr><th scope="col">Año</th>${headers}</tr></thead>
            <tbody>${table}</tbody>
          </table>
        </div>
      </details>`;
  }

  function setupRevenueChart(chart) {
    const { id, moneyMax, series, showLegend = true } = chart;
    const figure = document.getElementById(id);
    const region = figure.querySelector(".summary-revenue-series");
    const legend = showLegend ? `
      <ul class="summary-revenue-legend" role="list">
        ${series.map(({ name, tone }) => `<li><i class="revenue-tone-${tone}" aria-hidden="true"></i>${name}</li>`).join("")}
        <li><i class="summary-revenue-project-key" aria-hidden="true"></i>Proyecto 2027</li>
      </ul>` : "";
    const controls = moneyMax ? `
      <div class="summary-revenue-controls">
        <p class="summary-revenue-unit" aria-live="polite"></p>
        <div class="summary-revenue-unit-buttons" role="group" aria-label="Unidad del gráfico">
          <button type="button" data-revenue-unit="percent" aria-label="Ver porcentajes" aria-pressed="true">%</button>
          <button type="button" data-revenue-unit="money" aria-label="Ver montos en pesos" aria-pressed="false">$</button>
        </div>
      </div>` : "";
    region.innerHTML = `
      ${controls}
      ${legend}
      <div class="summary-revenue-content"></div>
      <div class="summary-revenue-tooltip" aria-hidden="true" hidden></div>`;
    const content = region.querySelector(".summary-revenue-content");
    const unitLabel = region.querySelector(".summary-revenue-unit");
    const tooltip = region.querySelector(".summary-revenue-tooltip");
    const buttons = [...region.querySelectorAll("[data-revenue-unit]")];
    let currentUnit;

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
    content.addEventListener("scroll", hideTooltip, true);
    content.addEventListener("keydown", (event) => {
      if (event.key === "Escape") hideTooltip();
    });

    function setUnit(unit) {
      if (unit === currentUnit) return;
      currentUnit = unit;
      hideTooltip();
      const oldDetails = content.querySelector("details");
      if (unitLabel) unitLabel.textContent = unit === "money" ? "Miles de millones de pesos corrientes" : "Porcentaje del total de recursos";
      buttons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.revenueUnit === unit)));
      content.innerHTML = renderRevenuePlot(chart, unit);
      content.querySelector("details").open = oldDetails?.open ?? false;
    }
    setUnit("percent");
    return { buttons, setUnit, hideTooltip };
  }

  const localCharts = charts.map(setupRevenueChart).filter(({ buttons }) => buttons.length);
  localCharts.forEach((instance) => {
    instance.buttons.forEach((button) => button.addEventListener("click", () => {
      localCharts.forEach((target) => target.setUnit(button.dataset.revenueUnit));
    }));
  });

  const tabs = [...document.querySelectorAll(".summary-revenue-tabs [role=tab]")];
  function selectRevenueTab(index) {
    tabs.forEach((tab, position) => {
      const selected = position === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      const panel = document.getElementById(tab.getAttribute("aria-controls"));
      panel.hidden = !selected;
      document.getElementById(panel.dataset.revenueExplanation).hidden = !selected;
      localCharts[position].hideTooltip();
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
