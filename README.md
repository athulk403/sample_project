# Inventory Management System with Demand Forecasting and Customer Portal

**Frontend-Only Prototype**

- **Student:** Athul K (Reg. No. 12412735)
- **Course:** BCA Semester VI
- **College:** St. Berchmans College (Autonomous)
- **Guide:** Manju Nair

---

## Project Overview

This is a **strictly frontend-only prototype** of an Inventory Management System designed for small retail shops and supermarkets. It demonstrates how shop managers and staff can manage products, suppliers, purchases, sales, and demand forecasts, while allowing customers to browse product availability and manage a wishlist.

> **Important Disclaimer:**
> - All data (products, suppliers, sales, purchases, logs, and 30-day demand forecasts) is **fictional sample data** stored in browser `localStorage`.
> - Role selection and login/registration are **frontend-only demonstrations** and do **not** implement real authentication, password security, or server-side access control.
> - Demand forecasts use **predefined sample values** (`SARIMA – Demonstration`) and do not execute real statistical or machine learning algorithms.

---

## Technology Stack

- **HTML5** & **CSS3**
- **JavaScript (Vanilla JS)**
- **Bootstrap 5** (CDN)
- **Chart.js** (CDN)
- **Font Awesome** & **Google Fonts (Inter)** (CDN)
- **LocalStorage** for basic browser persistence between page refreshes

---

## File Structure

```text
inventory-management-system/
├── index.html          # Welcome & quick demo role selector
├── login.html          # Demo login page with role selector
├── register.html       # Demo customer registration page
├── dashboard.html      # Admin dashboard (6 stat cards, 30-day chart, low-stock table)
├── products.html       # Product list, search, category/stock filters, categories
├── product-form.html   # Add / Edit product form (Admin)
├── suppliers.html      # Supplier list, add & edit suppliers (Admin)
├── purchases.html      # Record sample purchases / stock-in (Admin)
├── sales.html          # Record sample sales / stock-out (Admin & Staff)
├── forecast.html       # 30-day sample demand forecasting dashboard (Admin)
├── users.html          # Sample staff & user management (Admin)
├── logs.html           # Sample activity logs (Admin)
├── catalogue.html      # Customer product catalogue (In Stock / Out of Stock only)
├── wishlist.html       # Customer wishlist saved in LocalStorage
├── css/
│   └── style.css       # Custom responsive dashboard styles
├── js/
│   ├── main.js         # Sample data, LocalStorage, role-based nav, helpers
│   ├── dashboard.js    # Admin dashboard stats, Chart.js & tables
│   ├── products.js     # Product search, filtering & delete
│   ├── purchases.js    # Purchase recording & stock increase
│   ├── sales.js        # Sale recording, oversell check & stock deduction
│   └── forecast.js     # Sample 30-day forecast chart, table & reliability badges
└── README.md
```

---

## How to Run

1. Download or open the project folder.
2. Double-click **`index.html`** to open it in any modern web browser (Chrome, Edge, Firefox), **or** serve it with a static server (e.g., VS Code Live Server).
3. Choose a demo role (**Admin / Manager**, **Shop Staff**, or **Customer**) on `index.html` or `login.html`.
4. Use **"Reset Demo Data"** in the sidebar at any time to restore the original 21 products and sample records.

---

## Demo Roles

1. **Admin / Manager (`admin@shop.com`)**
   - Views Dashboard statistics, 30-day sales Chart.js graph, and low-stock alerts.
   - Adds, edits, and deletes products and manages categories.
   - Manages suppliers, records purchases (increases stock), and records sales (decreases stock).
   - Inspects the 30-day Demand Forecast (`Reliable`, `Less Reliable`, and `Forecast Unavailable` cases).
   - Manages sample staff accounts and views activity logs.
2. **Staff (`staff@shop.com`)**
   - Searches/views products and stock levels, filters low-stock items.
   - Records sample sales and views **their own** sales history only.
3. **Customer (`customer@shop.com`)**
   - Registers or logs in via the frontend demo.
   - Browses the product catalogue, searches by name, and filters by category.
   - Sees only **In Stock** / **Out of Stock** badges (never exact stock quantities or reorder levels).
   - Adds and removes items in their **Wishlist**.
