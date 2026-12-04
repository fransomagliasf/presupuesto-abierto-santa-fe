(() => {
  const charts = [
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
        [2023, 10.0, 25.4, 1.2, 0.4],
        [2024, 7.8, 27.9, 2.8, 0.6],
        [2025, 10.8, 28.0, 3.4, 0.5],
        [2026, 13.1, 29.9, 3.9, 0.7],
        [2027, 8.5, 25.3, 1.3, 0.4],
      ],
    },
    {
      id: "summary-revenue-transfers",
      max: 9,
      wide: true,
      series: [
        { name: "Transferencias corrientes", tone: "teal" },
        { name: "Transferencias de capital", tone: "blue" },
      ],
      rows: [
        [2019, 3.6, 5.4],
        [2020, 1.4, 1.1],
        [2021, 0.8, 5.7],
        [2022, 0.4, 6.9],
        [2023, 0.3, 6.7],
        [2024, 0.2, 2.0],
        [2025, 0.2, 1.2],
        [2026, 0.2, 1.5],
        [2027, 0.2, 1.7],
      ],
    },
    {
      id: "summary-revenue-sharing",
      max: 30,
      series: [
        { name: "Ingresos Brutos (Provincia)", tone: "teal" },
        { name: "Coparticipación federal (Nación)", tone: "blue" },
      ],
      rows: [
        [2023, 13.4, 24.2],
        [2024, 14.0, 25.0],
        [2025, 13.5, 21.0],
        [2026, 13.4, 20.5],
        [2027, 13.5, 20.4],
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

  function renderRevenueChart({ id, stacked, max, wide, series, rows }) {
    const region = document.querySelector(`#${id} .summary-revenue-series`);
    const legend = series.map(({ name, tone }) =>
      `<li><i class="revenue-tone-${tone}" aria-hidden="true"></i>${name}</li>`
    ).join("");
    const ticks = [max, max * 2 / 3, max / 3, 0].map((value) => `<span>${value}%</span>`).join("");
    const columns = rows.map(([year, ...values]) => {
      const segments = values.map((value, index) => {
        const { name, tone } = series[index];
        const label = percent(value);
        const showLabel = !stacked || value >= 7;
        const segment = `<span class="summary-revenue-segment revenue-tone-${tone}" style="--bar-size: ${value / max * 100}%" title="${name}: ${label}">${showLabel ? `<b>${label}</b>` : ""}</span>`;
        return stacked ? segment : `<span class="summary-revenue-column">${segment}</span>`;
      }).join("");
      const bars = stacked ? `<span class="summary-revenue-column">${segments}</span>` : segments;
      const period = periods[year];
      return `<div class="summary-revenue-year${year === 2027 ? " is-project" : ""}">
        <div class="summary-revenue-year-bars">${bars}</div>
        <span class="summary-revenue-period">${year}${period ? ` <small>${period.short}</small>` : ""}</span>
      </div>`;
    }).join("");
    const headers = series.map(({ name }) => `<th scope="col">${name}</th>`).join("");
    const table = rows.map(([year, ...values]) => {
      const period = periods[year];
      const cells = values.map((value) => `<td class="number">${percent(value)}</td>`).join("");
      return `<tr><th scope="row">${year}${period ? ` · ${period.full}` : ""}</th>${cells}</tr>`;
    }).join("");

    region.innerHTML = `
      <p class="summary-revenue-unit">Porcentaje del total de recursos</p>
      <ul class="summary-revenue-legend" role="list">${legend}
        <li><i class="summary-revenue-project-key" aria-hidden="true"></i>Proyecto 2027</li>
      </ul>
      ${wide ? '<p class="summary-revenue-scroll-note">Deslizá el gráfico para ver todos los años.</p>' : ""}
      <div class="summary-revenue-scroll${wide ? " summary-revenue-scroll-wide" : ""}"
        ${wide ? `role="region" aria-labelledby="${id}-title" tabindex="0"` : ""}>
        <div class="summary-revenue-plot summary-revenue-multiplot${stacked ? " summary-revenue-stacked" : ""}" aria-hidden="true">
          <div class="summary-revenue-axis">${ticks}</div>
          <div class="summary-revenue-years" style="--year-count: ${rows.length}">${columns}</div>
        </div>
      </div>
      <details class="summary-revenue-values">
        <summary>Ver porcentajes por año</summary>
        <div class="table-wrap">
          <table aria-labelledby="${id}-title">
            <thead><tr><th scope="col">Año</th>${headers}</tr></thead>
            <tbody>${table}</tbody>
          </table>
        </div>
      </details>`;
  }

  charts.forEach(renderRevenueChart);
})();
