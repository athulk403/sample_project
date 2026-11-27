/**
 * forecast.js - Demand Forecasting Dashboard (Frontend Demonstration Only).
 *
 * Uses predefined sample forecast curves based on each product's sample
 * average daily demand and weekly seasonality. No real ML/SARIMA runs here.
 */

let forecastChartInstance = null;

document.addEventListener("DOMContentLoaded", () => {
  const user = initAppLayout("Demand Forecasting (Demo)", ["admin"]);
  if (!user) return;

  const data = getData();
  const selectEl = document.getElementById("forecast-product-select");
  selectEl.innerHTML = data.products
    .filter((p) => p.active)
    .map((p) => `<option value="${p.id}">${p.sku} - ${p.name} (${p.historyDays} days history)</option>`)
    .join("");

  const params = new URLSearchParams(window.location.search);
  const preselected = params.get("product");
  if (preselected && data.products.some((p) => p.id === Number(preselected))) {
    selectEl.value = preselected;
  }

  selectEl.addEventListener("change", () => renderForecastForProduct(Number(selectEl.value)));
  renderForecastForProduct(Number(selectEl.value));
});

function renderForecastForProduct(productId) {
  const data = getData();
  const product = data.products.find((p) => p.id === productId);
  if (!product) return;

  const supplier = data.suppliers.find((s) => s.id === product.supplierId);
  const leadTime = supplier ? supplier.leadTimeDays : 3;

  // Determine reliability indicator
  let reliabilityBadge = "";
  let status = "reliable";
  if (product.historyDays < 14) {
    status = "unavailable";
    reliabilityBadge = `<span class="status-badge status-out-stock"><i class="fa-solid fa-circle-xmark"></i> Forecast Unavailable</span>`;
  } else if (product.historyDays < 60) {
    status = "less_reliable";
    reliabilityBadge = `<span class="status-badge status-low-stock"><i class="fa-solid fa-triangle-exclamation"></i> Less Reliable (&lt; 60 days)</span>`;
  } else {
    status = "reliable";
    reliabilityBadge = `<span class="status-badge status-in-stock"><i class="fa-solid fa-circle-check"></i> Reliable</span>`;
  }

  document.getElementById("reliability-badge-box").innerHTML = `
    <div class="small text-muted mb-1">Forecast Reliability</div>
    ${reliabilityBadge}
  `;

  // Generate 30-day predefined sample forecast values (weekly pattern)
  const weekdayMultipliers = [0.85, 0.9, 0.95, 1.0, 1.15, 1.35, 1.25];
  const today = new Date();
  const sampleRows = [];
  for (let i = 1; i <= 30; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    const mult = weekdayMultipliers[d.getDay()];
    const predicted = Math.max(0, Math.round((product.avgDailyDemand * mult + (i * 0.02)) * 10) / 10);
    sampleRows.push({
      day: i,
      date: d.toISOString().split("T")[0],
      qty: predicted
    });
  }

  // Suggested reorder = demand over (leadTime + 7) days - current stock, min 0
  const leadWindow = leadTime + 7;
  const windowDemand = sampleRows.slice(0, leadWindow).reduce((sum, r) => sum + r.qty, 0);
  const suggestedReorder = status === "unavailable" ? 0 : Math.max(0, Math.round(windowDemand) - product.stockQty);

  // Summary Cards
  document.getElementById("forecast-summary-cards").innerHTML = `
    <div class="col-6 col-md-3">
      <div class="stat-card">
        <div>
          <div class="stat-label">Model Name</div>
          <div class="fw-bold small">SARIMA – Demonstration</div>
        </div>
        <div class="stat-icon blue"><i class="fa-solid fa-robot"></i></div>
      </div>
    </div>
    <div class="col-6 col-md-3">
      <div class="stat-card">
        <div>
          <div class="stat-label">Sales History</div>
          <div class="stat-value fs-5">${product.historyDays} days</div>
        </div>
        <div class="stat-icon slate"><i class="fa-solid fa-calendar-days"></i></div>
      </div>
    </div>
    <div class="col-6 col-md-3">
      <div class="stat-card">
        <div>
          <div class="stat-label">Supplier Lead Time</div>
          <div class="stat-value fs-5">${leadTime} days</div>
        </div>
        <div class="stat-icon orange"><i class="fa-solid fa-truck"></i></div>
      </div>
    </div>
    <div class="col-6 col-md-3">
      <div class="stat-card">
        <div>
          <div class="stat-label">Suggested Reorder</div>
          <div class="stat-value fs-5">${status === "unavailable" ? "N/A" : suggestedReorder + " " + product.unit}</div>
        </div>
        <div class="stat-icon green"><i class="fa-solid fa-cart-plus"></i></div>
      </div>
    </div>
  `;

  const unavailableBox = document.getElementById("forecast-unavailable-box");
  const contentArea = document.getElementById("forecast-content-area");

  if (status === "unavailable") {
    unavailableBox.classList.remove("d-none");
    contentArea.classList.add("d-none");
    document.getElementById("forecast-unavailable-msg").textContent =
      `${product.name} only has ${product.historyDays} days of sample sales history. At least 14 days are required to display a sample forecast.`;
    return;
  }

  unavailableBox.classList.add("d-none");
  contentArea.classList.remove("d-none");

  // Render Table
  document.getElementById("forecast-table-body").innerHTML = sampleRows
    .map(
      (r) => `
      <tr>
        <td class="small text-muted">Day ${r.day}</td>
        <td class="small">${r.date}</td>
        <td class="text-end fw-semibold">${r.qty} ${product.unit}</td>
      </tr>
    `
    )
    .join("");

  // Render Chart
  const ctx = document.getElementById("forecastChart").getContext("2d");
  if (forecastChartInstance) forecastChartInstance.destroy();
  forecastChartInstance = new Chart(ctx, {
    type: "bar",
    data: {
      labels: sampleRows.map((r) => r.date.slice(5)),
      datasets: [
        {
          label: `Predicted Demand (${product.unit})`,
          data: sampleRows.map((r) => r.qty),
          backgroundColor: status === "less_reliable" ? "rgba(234, 88, 12, 0.7)" : "rgba(37, 99, 235, 0.75)",
          borderRadius: 4
        }
      ]
    },
    options: {
      responsive: true,
      scales: { y: { beginAtZero: true } }
    }
  });
}
