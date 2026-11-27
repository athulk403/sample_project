/**
 * dashboard.js - Renders Admin Dashboard statistics, 30-day sales chart,
 * recent sales table, and low-stock products table.
 */

document.addEventListener("DOMContentLoaded", () => {
  const user = initAppLayout("Admin Dashboard", ["admin"]);
  if (!user) return;

  const data = getData();
  const todayStr = new Date().toISOString().split("T")[0];

  const totalProducts = data.products.length;
  const activeProducts = data.products.filter((p) => p.active).length;
  const lowStockList = data.products.filter((p) => p.active && p.stockQty > 0 && p.stockQty <= p.reorderLevel);
  const outStockList = data.products.filter((p) => p.active && p.stockQty <= 0);

  const salesToday = data.sales
    .filter((s) => s.date === todayStr)
    .reduce((sum, s) => sum + Number(s.totalAmount), 0);

  const sales30d = data.dailySales30d.reduce((sum, d) => sum + Number(d.total), 0);

  // 1. Render 6 Stat Cards
  const stats = [
    { label: "Total Products", value: totalProducts, icon: "fa-boxes-stacked", color: "blue" },
    { label: "Active Products", value: activeProducts, icon: "fa-check-double", color: "green" },
    { label: "Low Stock Products", value: lowStockList.length, icon: "fa-triangle-exclamation", color: "orange" },
    { label: "Out of Stock", value: outStockList.length, icon: "fa-circle-xmark", color: "red" },
    { label: "Sales Today", value: formatCurrency(salesToday), icon: "fa-indian-rupee-sign", color: "green" },
    { label: "Total Sales (30 Days)", value: formatCurrency(sales30d), icon: "fa-chart-area", color: "slate" }
  ];

  document.getElementById("dashboard-stats").innerHTML = stats
    .map(
      (s) => `
      <div class="col-6 col-md-4 col-xl-2">
        <div class="stat-card">
          <div>
            <div class="stat-label">${s.label}</div>
            <div class="stat-value fs-5">${s.value}</div>
          </div>
          <div class="stat-icon ${s.color}"><i class="fa-solid ${s.icon}"></i></div>
        </div>
      </div>
    `
    )
    .join("");

  // 2. Render Daily Sales Chart (Chart.js)
  const ctx = document.getElementById("dailySalesChart").getContext("2d");
  new Chart(ctx, {
    type: "line",
    data: {
      labels: data.dailySales30d.map((d) => d.date.slice(5)),
      datasets: [
        {
          label: "Daily Sales (₹)",
          data: data.dailySales30d.map((d) => d.total),
          borderColor: "#2563eb",
          backgroundColor: "rgba(37, 99, 235, 0.12)",
          fill: true,
          tension: 0.3,
          pointRadius: 2
        }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: {
        y: { beginAtZero: true }
      }
    }
  });

  // 3. Render Recent Sales
  const recentBody = document.getElementById("recent-sales-body");
  recentBody.innerHTML = data.sales
    .slice(0, 6)
    .map(
      (s) => `
      <tr>
        <td class="fw-semibold">${s.invoiceNo}</td>
        <td class="text-truncate" style="max-width: 140px;">${s.productName}</td>
        <td>${s.quantity}</td>
        <td class="text-end fw-semibold">${formatCurrency(s.totalAmount)}</td>
      </tr>
    `
    )
    .join("");

  // 4. Render Low-Stock & Out-of-Stock Table
  const alertProducts = data.products
    .filter((p) => p.active && p.stockQty <= p.reorderLevel)
    .sort((a, b) => a.stockQty - b.stockQty);

  const catMap = Object.fromEntries(data.categories.map((c) => [c.id, c.name]));
  const lowBody = document.getElementById("low-stock-body");

  if (alertProducts.length === 0) {
    lowBody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-3">All active products are well stocked!</td></tr>`;
  } else {
    lowBody.innerHTML = alertProducts
      .map(
        (p) => `
        <tr>
          <td><code>${p.sku}</code></td>
          <td class="fw-semibold">${p.name}</td>
          <td>${catMap[p.categoryId] || "-"}</td>
          <td class="fw-bold">${p.stockQty} ${p.unit}</td>
          <td>${p.reorderLevel} ${p.unit}</td>
          <td>${getStockBadgeHTML(p.stockQty, p.reorderLevel)}</td>
          <td class="text-end">
            <a href="forecast.html?product=${p.id}" class="btn btn-outline-primary btn-sm">
              <i class="fa-solid fa-chart-line me-1"></i> Forecast
            </a>
          </td>
        </tr>
      `
      )
      .join("");
  }
});
