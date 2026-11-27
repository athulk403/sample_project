/**
 * sales.js - Handles recording sample sales (stock-out),
 * preventing overselling in the frontend, and filtering staff sales history.
 */

let currentSalesUser = null;

document.addEventListener("DOMContentLoaded", () => {
  currentSalesUser = initAppLayout("Sales Management", ["admin", "staff"]);
  if (!currentSalesUser) return;

  if (currentSalesUser.role === "staff") {
    document.getElementById("sales-history-title").textContent = `My Sales History (${currentSalesUser.name})`;
  }

  populateSaleProducts();
  renderSalesTable();

  document.getElementById("sale-product").addEventListener("change", updateSalePreview);
  document.getElementById("sale-qty").addEventListener("input", updateSalePreview);

  document.getElementById("sale-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const customerName = document.getElementById("sale-customer").value.trim() || "Walk-in Customer";
    const productId = Number(document.getElementById("sale-product").value);
    const qty = parseInt(document.getElementById("sale-qty").value, 10);

    if (isNaN(qty) || qty <= 0) {
      showToast("Quantity must be a positive whole number.", "error");
      return;
    }

    const data = getData();
    const product = data.products.find((p) => p.id === productId);
    if (!product) return;

    if (qty > product.stockQty) {
      showToast(`Insufficient stock! Only ${product.stockQty} ${product.unit} available for ${product.name}.`, "error");
      return;
    }

    product.stockQty -= qty;
    const totalAmount = Math.round(qty * product.price * 100) / 100;
    const nextInvNum = 1001 + data.sales.length;
    const invoiceNo = `INV-${nextInvNum}`;

    data.sales.unshift({
      id: Date.now(),
      invoiceNo,
      date: new Date().toISOString().split("T")[0],
      productId,
      productName: product.name,
      quantity: qty,
      unitPrice: product.price,
      totalAmount,
      customerName,
      staffName: currentSalesUser.name
    });

    saveData(data);
    addActivityLog("Sale Recorded", `${invoiceNo}: ${product.name} x ${qty} (${formatCurrency(totalAmount)})`);
    showToast(`Sale ${invoiceNo} recorded! Remaining stock: ${product.stockQty}.`, "success");
    populateSaleProducts();
    renderSalesTable();
  });
});

function populateSaleProducts() {
  const data = getData();
  const sel = document.getElementById("sale-product");
  sel.innerHTML = data.products
    .filter((p) => p.active)
    .map((p) => `<option value="${p.id}" data-price="${p.price}">${p.name} (Stock: ${p.stockQty})</option>`)
    .join("");
  updateSalePreview();
}

function updateSalePreview() {
  const sel = document.getElementById("sale-product");
  const opt = sel.options[sel.selectedIndex];
  const price = opt ? Number(opt.getAttribute("data-price")) : 0;
  const qty = Math.max(0, parseInt(document.getElementById("sale-qty").value || 0, 10));
  document.getElementById("sale-preview-total").textContent = formatCurrency(price * qty);
}

function renderSalesTable() {
  const data = getData();
  const rows =
    currentSalesUser.role === "admin"
      ? data.sales
      : data.sales.filter((s) => s.staffName === currentSalesUser.name);

  const tbody = document.getElementById("sales-body");
  if (rows.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted py-4">No sales recorded yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .map(
      (s) => `
      <tr>
        <td class="fw-semibold">${s.invoiceNo}</td>
        <td class="small">${s.date}</td>
        <td>${s.productName}</td>
        <td>${s.quantity}</td>
        <td>${formatCurrency(s.unitPrice)}</td>
        <td class="small">${s.staffName}</td>
        <td class="text-end fw-bold">${formatCurrency(s.totalAmount)}</td>
      </tr>
    `
    )
    .join("");
}
