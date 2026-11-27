/**
 * main.js - Shared frontend state, LocalStorage persistence, sample data,
 * role-based navigation, and UI helpers.
 *
 * NOTE: This is a strictly frontend-only demonstration prototype.
 * LocalStorage is used only to persist demo changes in the browser.
 * No real authentication or backend database is implemented.
 */

const STORAGE_KEY = "ims_demo_data_v1";
const USER_KEY = "ims_demo_current_user";

// ---------------------------------------------------------------------------
// 1. Default Sample Data (5 categories, 3 suppliers, 21 products, etc.)
// ---------------------------------------------------------------------------
function buildDefaultData() {
  const today = new Date();
  const fmtDate = (daysAgo) => {
    const d = new Date(today);
    d.setDate(d.getDate() - daysAgo);
    return d.toISOString().split("T")[0];
  };

  const categories = [
    { id: 1, name: "Dairy & Bakery" },
    { id: 2, name: "Beverages" },
    { id: 3, name: "Grains & Pulses" },
    { id: 4, name: "Snacks & Biscuits" },
    { id: 5, name: "Personal Care" }
  ];

  const suppliers = [
    { id: 1, name: "Kerala Fresh Distributors", contactPerson: "Suresh Babu", phone: "9847011223", email: "orders@keralafresh.example", address: "Kottayam, Kerala", leadTimeDays: 3 },
    { id: 2, name: "Malabar Wholesale Foods", contactPerson: "Anitha Jose", phone: "9847044556", email: "supply@malabarfoods.example", address: "Ernakulam, Kerala", leadTimeDays: 5 },
    { id: 3, name: "Cochin Daily Essentials", contactPerson: "Manoj Kumar", phone: "9847077889", email: "sales@cochindaily.example", address: "Thrissur, Kerala", leadTimeDays: 7 }
  ];

  // 21 products: includes low-stock items, 1 out-of-stock item,
  // 1 item with 35 days history (Less Reliable), and 1 new item with 12 days history (Unavailable).
  const products = [
    { id: 1, sku: "SKU-101", name: "Milma Fresh Milk 500ml", categoryId: 1, supplierId: 1, price: 28, cost: 23, stockQty: 45, reorderLevel: 20, unit: "pkt", active: true, historyDays: 365, avgDailyDemand: 14, icon: "fa-bottle-droplet" },
    { id: 2, sku: "SKU-102", name: "Whole Wheat Bread 400g", categoryId: 1, supplierId: 1, price: 45, cost: 35, stockQty: 10, reorderLevel: 15, unit: "loaf", active: true, historyDays: 365, avgDailyDemand: 8, icon: "fa-bread-slice" }, // Low stock
    { id: 3, sku: "SKU-103", name: "Farm Fresh Eggs (6 pcs)", categoryId: 1, supplierId: 1, price: 48, cost: 38, stockQty: 30, reorderLevel: 15, unit: "pack", active: true, historyDays: 365, avgDailyDemand: 9, icon: "fa-egg" },
    { id: 4, sku: "SKU-104", name: "Salted Butter 100g", categoryId: 1, supplierId: 1, price: 56, cost: 46, stockQty: 22, reorderLevel: 10, unit: "pack", active: true, historyDays: 365, avgDailyDemand: 5, icon: "fa-cheese" },
    { id: 5, sku: "SKU-201", name: "Kannan Devan Tea 250g", categoryId: 2, supplierId: 2, price: 125, cost: 102, stockQty: 35, reorderLevel: 12, unit: "pkt", active: true, historyDays: 365, avgDailyDemand: 4.5, icon: "fa-mug-hot" },
    { id: 6, sku: "SKU-202", name: "Bru Instant Coffee 100g", categoryId: 2, supplierId: 2, price: 165, cost: 138, stockQty: 8, reorderLevel: 12, unit: "jar", active: true, historyDays: 365, avgDailyDemand: 3.5, icon: "fa-mug-saucer" }, // Low stock
    { id: 7, sku: "SKU-203", name: "Mango Fruit Juice 1L", categoryId: 2, supplierId: 2, price: 110, cost: 88, stockQty: 0, reorderLevel: 10, unit: "btl", active: true, historyDays: 365, avgDailyDemand: 5.5, icon: "fa-wine-bottle" }, // Out of stock
    { id: 8, sku: "SKU-204", name: "Mineral Water 1L", categoryId: 2, supplierId: 1, price: 20, cost: 13, stockQty: 80, reorderLevel: 25, unit: "btl", active: true, historyDays: 365, avgDailyDemand: 16, icon: "fa-glass-water" },
    { id: 9, sku: "SKU-301", name: "Matta Rice 5kg", categoryId: 3, supplierId: 2, price: 310, cost: 265, stockQty: 28, reorderLevel: 10, unit: "bag", active: true, historyDays: 365, avgDailyDemand: 4, icon: "fa-bowl-rice" },
    { id: 10, sku: "SKU-302", name: "Atta Wheat Flour 5kg", categoryId: 3, supplierId: 2, price: 245, cost: 205, stockQty: 25, reorderLevel: 10, unit: "bag", active: true, historyDays: 365, avgDailyDemand: 3.8, icon: "fa-wheat-awn" },
    { id: 11, sku: "SKU-303", name: "Toor Dal 1kg", categoryId: 3, supplierId: 2, price: 160, cost: 135, stockQty: 7, reorderLevel: 10, unit: "pkt", active: true, historyDays: 365, avgDailyDemand: 4.2, icon: "fa-seedling" }, // Low stock
    { id: 12, sku: "SKU-304", name: "Coconut Oil 1L", categoryId: 3, supplierId: 1, price: 220, cost: 185, stockQty: 30, reorderLevel: 12, unit: "btl", active: true, historyDays: 365, avgDailyDemand: 5, icon: "fa-droplet" },
    { id: 13, sku: "SKU-401", name: "Marie Gold Biscuits 250g", categoryId: 4, supplierId: 3, price: 35, cost: 27, stockQty: 50, reorderLevel: 20, unit: "pkt", active: true, historyDays: 365, avgDailyDemand: 10, icon: "fa-cookie-bite" },
    { id: 14, sku: "SKU-402", name: "Banana Chips 200g", categoryId: 4, supplierId: 1, price: 65, cost: 48, stockQty: 24, reorderLevel: 10, unit: "pkt", active: true, historyDays: 365, avgDailyDemand: 6, icon: "fa-bag-shopping" },
    { id: 15, sku: "SKU-403", name: "Instant Noodles 70g", categoryId: 4, supplierId: 3, price: 15, cost: 11, stockQty: 65, reorderLevel: 25, unit: "pkt", active: true, historyDays: 365, avgDailyDemand: 12, icon: "fa-utensils" },
    { id: 16, sku: "SKU-404", name: "Salted Peanuts 150g", categoryId: 4, supplierId: 3, price: 40, cost: 30, stockQty: 18, reorderLevel: 10, unit: "pkt", active: true, historyDays: 365, avgDailyDemand: 4.5, icon: "fa-jar" },
    { id: 17, sku: "SKU-501", name: "Herbal Bath Soap 100g", categoryId: 5, supplierId: 3, price: 42, cost: 32, stockQty: 40, reorderLevel: 15, unit: "bar", active: true, historyDays: 365, avgDailyDemand: 6.5, icon: "fa-soap" },
    { id: 18, sku: "SKU-502", name: "Mint Toothpaste 150g", categoryId: 5, supplierId: 3, price: 95, cost: 74, stockQty: 20, reorderLevel: 10, unit: "tube", active: true, historyDays: 365, avgDailyDemand: 3.8, icon: "fa-tooth" },
    { id: 19, sku: "SKU-503", name: "Anti-Dandruff Shampoo 180ml", categoryId: 5, supplierId: 3, price: 175, cost: 140, stockQty: 6, reorderLevel: 8, unit: "btl", active: true, historyDays: 365, avgDailyDemand: 3, icon: "fa-pump-soap" }, // Low stock
    { id: 20, sku: "SKU-504", name: "Hand Wash Refill 500ml", categoryId: 5, supplierId: 3, price: 115, cost: 90, stockQty: 25, reorderLevel: 10, unit: "pouch", active: true, historyDays: 35, avgDailyDemand: 4, icon: "fa-hand-sparkles" }, // Less reliable (35 days)
    { id: 21, sku: "SKU-505", name: "Organic Green Tea 25 Bags", categoryId: 2, supplierId: 2, price: 140, cost: 110, stockQty: 20, reorderLevel: 8, unit: "box", active: true, historyDays: 12, avgDailyDemand: 3, icon: "fa-leaf" } // New product (12 days -> Unavailable)
  ];

  const sales = [
    { id: 1001, invoiceNo: "INV-1001", date: fmtDate(0), productId: 1, productName: "Milma Fresh Milk 500ml", quantity: 12, unitPrice: 28, totalAmount: 336, customerName: "Walk-in Customer", staffName: "Riya Menon" },
    { id: 1002, invoiceNo: "INV-1002", date: fmtDate(0), productId: 9, productName: "Matta Rice 5kg", quantity: 3, unitPrice: 310, totalAmount: 930, customerName: "Anand Kumar", staffName: "Athul K" },
    { id: 1003, invoiceNo: "INV-1003", date: fmtDate(1), productId: 5, productName: "Kannan Devan Tea 250g", quantity: 5, unitPrice: 125, totalAmount: 625, customerName: "Meera Nair", staffName: "Riya Menon" },
    { id: 1004, invoiceNo: "INV-1004", date: fmtDate(1), productId: 13, productName: "Marie Gold Biscuits 250g", quantity: 10, unitPrice: 35, totalAmount: 350, customerName: "Walk-in Customer", staffName: "Arjun Das" },
    { id: 1005, invoiceNo: "INV-1005", date: fmtDate(2), productId: 12, productName: "Coconut Oil 1L", quantity: 4, unitPrice: 220, totalAmount: 880, customerName: "Joseph Mathew", staffName: "Riya Menon" }
  ];

  const purchases = [
    { id: 501, date: fmtDate(1), supplierId: 1, supplierName: "Kerala Fresh Distributors", productId: 1, productName: "Milma Fresh Milk 500ml", quantity: 60, unitCost: 23, totalCost: 1380 },
    { id: 502, date: fmtDate(3), supplierId: 2, supplierName: "Malabar Wholesale Foods", productId: 9, productName: "Matta Rice 5kg", quantity: 30, unitCost: 265, totalCost: 7950 },
    { id: 503, date: fmtDate(5), supplierId: 3, supplierName: "Cochin Daily Essentials", productId: 13, productName: "Marie Gold Biscuits 250g", quantity: 50, unitCost: 27, totalCost: 1350 }
  ];

  const users = [
    { id: 1, name: "Athul K", email: "admin@shop.com", role: "admin", active: true },
    { id: 2, name: "Riya Menon", email: "staff@shop.com", role: "staff", active: true },
    { id: 3, name: "Arjun Das", email: "arjun@shop.com", role: "staff", active: true },
    { id: 4, name: "Rahul Nair", email: "customer@shop.com", role: "customer", active: true }
  ];

  const logs = [
    { id: 1, timestamp: `${fmtDate(0)} 09:15`, user: "Athul K (Admin)", action: "Product Added", details: "Added SKU-505 Organic Green Tea 25 Bags" },
    { id: 2, timestamp: `${fmtDate(0)} 10:05`, user: "Riya Menon (Staff)", action: "Sale Recorded", details: "INV-1001: Milma Fresh Milk 500ml x 12 (₹336.00)" },
    { id: 3, timestamp: `${fmtDate(1)} 16:40`, user: "Athul K (Admin)", action: "Purchase Recorded", details: "Kerala Fresh Distributors: Milma Fresh Milk 500ml x 60" },
    { id: 4, timestamp: `${fmtDate(2)} 11:20`, user: "Athul K (Admin)", action: "Supplier Updated", details: "Updated lead time for Malabar Wholesale Foods (5 days)" },
    { id: 5, timestamp: `${fmtDate(4)} 14:10`, user: "Athul K (Admin)", action: "Staff Account Created", details: "Created staff account for Arjun Das (arjun@shop.com)" }
  ];

  // Sample 30-day daily sales series for dashboard chart
  const dailySales30d = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const isWeekend = d.getDay() === 0 || d.getDay() === 5 || d.getDay() === 6;
    const base = isWeekend ? 4200 : 3100;
    const wave = Math.round(Math.sin(i * 0.7) * 450 + (29 - i) * 28);
    dailySales30d.push({
      date: d.toISOString().split("T")[0],
      total: base + wave
    });
  }

  return {
    categories,
    suppliers,
    products,
    sales,
    purchases,
    users,
    logs,
    dailySales30d,
    wishlist: [1, 7] // Pre-populated wishlist for Customer demo
  };
}

function getData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const fresh = buildDefaultData();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    return fresh;
  }
  return JSON.parse(raw);
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function resetDemoData() {
  const fresh = buildDefaultData();
  saveData(fresh);
  showToast("Demo data has been reset to defaults.", "success");
  setTimeout(() => window.location.reload(), 600);
}

// ---------------------------------------------------------------------------
// 2. Demo Session & Role Helpers (Frontend Demonstration Only)
// ---------------------------------------------------------------------------
function getCurrentUser() {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  return JSON.parse(raw);
}

function setCurrentUser(userObj) {
  localStorage.setItem(USER_KEY, JSON.stringify(userObj));
}

function logoutDemo() {
  localStorage.removeItem(USER_KEY);
  window.location.href = "login.html";
}

function defaultPageForRole(role) {
  if (role === "admin") return "dashboard.html";
  if (role === "staff") return "products.html";
  return "catalogue.html";
}

// ---------------------------------------------------------------------------
// 3. UI Helpers: Flash Toasts, Formatting, Badges, Activity Logging
// ---------------------------------------------------------------------------
function showToast(message, type = "success") {
  let container = document.getElementById("flash-container");
  if (!container) {
    container = document.createElement("div");
    container.id = "flash-container";
    document.body.appendChild(container);
  }
  const alertClass = type === "error" ? "alert-danger" : type === "warning" ? "alert-warning" : "alert-success";
  const icon = type === "error" ? "fa-circle-exclamation" : type === "warning" ? "fa-triangle-exclamation" : "fa-circle-check";

  const el = document.createElement("div");
  el.className = `alert ${alertClass} alert-dismissible fade show shadow-sm d-flex align-items-center gap-2`;
  el.innerHTML = `
    <i class="fa-solid ${icon}"></i>
    <div class="small flex-grow-1">${message}</div>
    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
  `;
  container.appendChild(el);
  setTimeout(() => el.remove(), 4000);
}

function formatCurrency(val) {
  return "₹" + Number(val || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function getStockBadgeHTML(stockQty, reorderLevel) {
  if (stockQty <= 0) {
    return `<span class="status-badge status-out-stock"><i class="fa-solid fa-circle-xmark"></i> Out of Stock</span>`;
  }
  if (stockQty <= reorderLevel) {
    return `<span class="status-badge status-low-stock"><i class="fa-solid fa-triangle-exclamation"></i> Low Stock</span>`;
  }
  return `<span class="status-badge status-in-stock"><i class="fa-solid fa-circle-check"></i> In Stock</span>`;
}

function addActivityLog(action, details) {
  const data = getData();
  const user = getCurrentUser();
  const now = new Date();
  const timestamp = now.toISOString().split("T")[0] + " " + now.toTimeString().slice(0, 5);
  data.logs.unshift({
    id: Date.now(),
    timestamp,
    user: user ? `${user.name} (${user.role.toUpperCase()})` : "Demo User",
    action,
    details
  });
  saveData(data);
}

// ---------------------------------------------------------------------------
// 4. Shared Layout Renderer (Sidebar + Topbar + Role Guard)
// ---------------------------------------------------------------------------
function initAppLayout(pageTitle, allowedRoles) {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = "login.html";
    return null;
  }

  // Enforce frontend demo role visibility
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const content = document.querySelector(".content-body");
    if (content) {
      content.innerHTML = `
        <div class="app-card p-5 text-center mx-auto" style="max-width: 520px;">
          <i class="fa-solid fa-shield-halved fa-3x text-danger mb-3"></i>
          <h4 class="fw-bold">Demo Role Access Restricted</h4>
          <p class="text-muted">
            You are currently viewing the prototype as <strong>${user.role.toUpperCase()}</strong>.
            This page is designed for: <strong>${allowedRoles.join(", ").toUpperCase()}</strong>.
          </p>
          <p class="small text-muted">(Note: This is a frontend-only demonstration, not server-side security.)</p>
          <a href="${defaultPageForRole(user.role)}" class="btn btn-primary mt-2">
            Go to ${user.role.toUpperCase()} Home
          </a>
        </div>
      `;
    }
    renderNavAndTopbar(pageTitle, user);
    return null;
  }

  renderNavAndTopbar(pageTitle, user);
  return user;
}

function renderNavAndTopbar(pageTitle, user) {
  const currentFile = window.location.pathname.split("/").pop() || "index.html";

  const navItemsByRole = {
    admin: [
      { href: "dashboard.html", icon: "fa-chart-line", label: "Dashboard" },
      { href: "products.html", icon: "fa-boxes-stacked", label: "Products" },
      { href: "suppliers.html", icon: "fa-truck-field", label: "Suppliers" },
      { href: "purchases.html", icon: "fa-cart-flatbed", label: "Purchases" },
      { href: "sales.html", icon: "fa-cash-register", label: "Sales" },
      { href: "forecast.html", icon: "fa-wand-magic-sparkles", label: "Demand Forecast" },
      { href: "users.html", icon: "fa-users-gear", label: "Staff & Users" },
      { href: "logs.html", icon: "fa-clock-rotate-left", label: "Activity Logs" }
    ],
    staff: [
      { href: "products.html", icon: "fa-boxes-stacked", label: "Products & Stock" },
      { href: "sales.html", icon: "fa-cash-register", label: "Record & View Sales" }
    ],
    customer: [
      { href: "catalogue.html", icon: "fa-store", label: "Product Catalogue" },
      { href: "wishlist.html", icon: "fa-heart", label: "My Wishlist" }
    ]
  };

  const links = navItemsByRole[user.role] || navItemsByRole.customer;
  const sidebarEl = document.getElementById("sidebar");
  if (sidebarEl) {
    sidebarEl.innerHTML = `
      <div class="sidebar-brand">
        <div class="brand-icon"><i class="fa-solid fa-basket-shopping"></i></div>
        <div>
          <div class="fw-bold text-white lh-sm">SmartStock</div>
          <small class="text-secondary">Retail Inventory</small>
        </div>
      </div>
      <div class="sidebar-nav">
        <div class="nav-label">${user.role} Menu</div>
        ${links
          .map(
            (item) => `
          <a href="${item.href}" class="sidebar-link ${currentFile === item.href ? "active" : ""}">
            <i class="fa-solid ${item.icon}"></i>
            <span>${item.label}</span>
          </a>
        `
          )
          .join("")}
      </div>
      <div class="sidebar-footer">
        <div class="mb-2">
          <i class="fa-solid fa-circle-user me-1"></i>
          <strong>${user.name}</strong><br>
          <span class="badge bg-primary mt-1 text-uppercase">${user.role}</span>
        </div>
        <button onclick="resetDemoData()" class="btn btn-outline-light btn-sm w-100 mb-2">
          <i class="fa-solid fa-rotate-right me-1"></i> Reset Demo Data
        </button>
        <button onclick="logoutDemo()" class="btn btn-danger btn-sm w-100">
          <i class="fa-solid fa-right-from-bracket me-1"></i> Switch Role / Logout
        </button>
      </div>
    `;
  }

  const topbarEl = document.getElementById("topbar");
  if (topbarEl) {
    topbarEl.innerHTML = `
      <div class="d-flex align-items-center gap-2">
        <button class="btn btn-outline-secondary btn-sm d-lg-none" onclick="toggleSidebar()">
          <i class="fa-solid fa-bars"></i>
        </button>
        <h1 class="topbar-title">${pageTitle}</h1>
      </div>
      <div class="d-flex align-items-center gap-2 flex-wrap">
        <span class="demo-pill">
          <i class="fa-solid fa-flask me-1"></i> Frontend Demo Only (Sample Data)
        </span>
      </div>
    `;
  }
}

function toggleSidebar() {
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("sidebar-backdrop");
  if (sidebar) sidebar.classList.toggle("open");
  if (backdrop) backdrop.classList.toggle("show");
}
