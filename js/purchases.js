/**
 * purchases.js - Handles recording sample purchases (stock-in)
 * and updating frontend sample stock in LocalStorage.
 */

document.addEventListener("DOMContentLoaded", () => {
  const user = initAppLayout("Purchase Management", ["admin"]);
  if (!user) return;

  populatePurchaseDropdowns();
  renderPurchases();

  document.getElementById("pu-product").addEventListener("change", updateDefaultCost);

  document.getElementById("purchase-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const supplierId = Number(document.getElementById("pu-supplier").value);
    const productId = Number(document.getElementById("pu-product").value);
    const qty = parseInt(document.getElementById("pu-qty").value, 10);
    const unitCost = Number(document.getElementById("pu-cost").value);

    if (isNaN(qty) || qty <= 0 || isNaN(unitCost) || unitCost < 0) {
      showToast("Please enter a valid positive quantity and non-negative unit cost.", "error");
      return;
    }

    const data = getData();
    const supplier = data.suppliers.find((s) => s.id === supplierId);
    const product = data.products.find((p) => p.id === productId);
    if (!supplier || !product) return;

    const totalCost = Math.round(qty * unitCost * 100) / 100;
    product.stockQty += qty;

    data.purchases.unshift({
      id: Date.now(),
      date: new Date().toISOString().split("T")[0],
      supplierId,
      supplierName: supplier.name,
      productId,
      productName: product.name,
      quantity: qty,
      unitCost,
      totalCost
    });

    saveData(data);
    addActivityLog("Purchase Recorded", `${supplier.name}: ${product.name} x ${qty} (${formatCurrency(totalCost)})`);
    showToast(`Purchase recorded! ${product.name} stock is now ${product.stockQty}.`, "success");
    populatePurchaseDropdowns();
    renderPurchases();
  });
});

function populatePurchaseDropdowns() {
  const data = getData();
  document.getElementById("pu-supplier").innerHTML = data.suppliers
    .map((s) => `<option value="${s.id}">${s.name}</option>`)
    .join("");
  document.getElementById("pu-product").innerHTML = data.products
    .map((p) => `<option value="${p.id}" data-cost="${p.cost}">${p.name} (Stock: ${p.stockQty})</option>`)
    .join("");
  updateDefaultCost();
}

function updateDefaultCost() {
  const sel = document.getElementById("pu-product");
  const opt = sel.options[sel.selectedIndex];
  if (opt) {
    document.getElementById("pu-cost").value = opt.getAttribute("data-cost") || 0;
  }
}

function renderPurchases() {
  const data = getData();
  document.getElementById("purchases-body").innerHTML = data.purchases
    .map(
      (pu) => `
      <tr>
        <td class="small">${pu.date}</td>
        <td class="small">${pu.supplierName}</td>
        <td class="fw-semibold">${pu.productName}</td>
        <td>${pu.quantity}</td>
        <td>${formatCurrency(pu.unitCost)}</td>
        <td class="text-end fw-bold">${formatCurrency(pu.totalCost)}</td>
      </tr>
    `
    )
    .join("");
}
