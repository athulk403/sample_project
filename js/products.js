/**
 * products.js - Product listing, search, category/stock filters,
 * category management, and delete confirmation.
 */

let currentUserRole = "staff";

document.addEventListener("DOMContentLoaded", () => {
  const user = initAppLayout("Products & Stock", ["admin", "staff"]);
  if (!user) return;
  currentUserRole = user.role;

  const data = getData();
  const catFilter = document.getElementById("category-filter");
  catFilter.innerHTML += data.categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join("");

  // Check URL ?filter=low
  const params = new URLSearchParams(window.location.search);
  if (params.get("filter") === "low") {
    document.getElementById("stock-filter").value = "low";
  }

  // Admin-only controls (Add Product + Manage Categories)
  const adminActions = document.getElementById("admin-product-actions");
  if (user.role === "admin") {
    adminActions.innerHTML = `
      <div class="d-flex gap-1 justify-content-md-end">
        <button onclick="toggleCategoryPanel()" class="btn btn-outline-secondary btn-sm" title="Categories">
          <i class="fa-solid fa-tags"></i>
        </button>
        <a href="product-form.html" class="btn btn-primary btn-sm">
          <i class="fa-solid fa-plus me-1"></i> Add
        </a>
      </div>
    `;
    renderCategoryBadges();
    document.getElementById("category-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const nameInput = document.getElementById("new-category-name");
      const name = nameInput.value.trim();
      if (!name) return;
      const d = getData();
      if (d.categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
        showToast("Category already exists.", "error");
        return;
      }
      d.categories.push({ id: Date.now(), name });
      saveData(d);
      addActivityLog("Category Added", `Added category ${name}`);
      showToast(`Category '${name}' added!`, "success");
      nameInput.value = "";
      catFilter.innerHTML = `<option value="">All Categories</option>` + d.categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join("");
      renderCategoryBadges();
    });
  } else {
    document.getElementById("actions-col-header").textContent = "Reorder Level";
  }

  document.getElementById("search-input").addEventListener("input", renderProductsTable);
  catFilter.addEventListener("change", renderProductsTable);
  document.getElementById("stock-filter").addEventListener("change", renderProductsTable);

  renderProductsTable();
});

function toggleCategoryPanel() {
  document.getElementById("category-panel").classList.toggle("d-none");
}

function renderCategoryBadges() {
  const data = getData();
  document.getElementById("category-badges").innerHTML = data.categories
    .map((c) => `<span class="badge bg-light text-dark border px-2 py-1">${c.name}</span>`)
    .join("");
}

function renderProductsTable() {
  const data = getData();
  const q = document.getElementById("search-input").value.trim().toLowerCase();
  const catId = document.getElementById("category-filter").value;
  const stockFilter = document.getElementById("stock-filter").value;

  const catMap = Object.fromEntries(data.categories.map((c) => [c.id, c.name]));
  const supMap = Object.fromEntries(data.suppliers.map((s) => [s.id, s.name]));

  const filtered = data.products.filter((p) => {
    if (q && !p.name.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) return false;
    if (catId && p.categoryId !== Number(catId)) return false;
    if (stockFilter === "low" && !(p.stockQty > 0 && p.stockQty <= p.reorderLevel)) return false;
    if (stockFilter === "out" && p.stockQty > 0) return false;
    return true;
  });

  const tbody = document.getElementById("products-table-body");
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center text-muted py-4">No matching products found.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map((p) => {
      const actionCell =
        currentUserRole === "admin"
          ? `<td class="text-end text-nowrap">
               <a href="forecast.html?product=${p.id}" class="btn btn-outline-dark btn-sm" title="Forecast"><i class="fa-solid fa-chart-line"></i></a>
               <a href="product-form.html?id=${p.id}" class="btn btn-outline-primary btn-sm" title="Edit"><i class="fa-solid fa-pen"></i></a>
               <button onclick="deleteProduct(${p.id})" class="btn btn-outline-danger btn-sm" title="Delete"><i class="fa-solid fa-trash"></i></button>
             </td>`
          : `<td class="text-end small text-muted">${p.reorderLevel} ${p.unit}</td>`;

      return `
        <tr>
          <td><code>${p.sku}</code></td>
          <td class="fw-semibold">${p.name}</td>
          <td class="small">${catMap[p.categoryId] || "-"}</td>
          <td class="small">${supMap[p.supplierId] || "-"}</td>
          <td>${formatCurrency(p.price)}</td>
          <td class="fw-bold">${p.stockQty} ${p.unit}</td>
          <td>${getStockBadgeHTML(p.stockQty, p.reorderLevel)}</td>
          ${actionCell}
        </tr>
      `;
    })
    .join("");
}

function deleteProduct(id) {
  const data = getData();
  const prod = data.products.find((p) => p.id === id);
  if (!prod) return;
  if (!confirm(`Are you sure you want to delete '${prod.name}'?`)) return;

  data.products = data.products.filter((p) => p.id !== id);
  saveData(data);
  addActivityLog("Product Deleted", `Deleted ${prod.sku} - ${prod.name}`);
  showToast("Product deleted.", "warning");
  renderProductsTable();
}
