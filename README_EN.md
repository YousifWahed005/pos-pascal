<!-- prettier-ignore-start -->
<div align="center">
  <h1>🏪 POS Web System</h1>
  <p>A lightweight, clean POS for small stores — fast to use, easy to extend.</p>

  <p>
    <img alt="HTML" src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white">
    <img alt="CSS" src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white">
    <img alt="JS" src="https://img.shields.io/badge/JavaScript-323330?logo=javascript&logoColor=F7DF1E">
    <img alt="Node" src="https://img.shields.io/badge/Node.js-43853D?logo=node.js&logoColor=white">
    <img alt="MySQL" src="https://img.shields.io/badge/MySQL-005C84?logo=mysql&logoColor=white">
  </p>

  <p>
    <a href="#-features">Features</a> •
    <a href="#-screens">Screens</a> •
    <a href="#-quick-start">Quick Start</a> •
    <a href="#-api-endpoints">API</a> •
    <a href="#-roadmap">Roadmap</a>
  </p>
</div>
<!-- prettier-ignore-end -->

---

## ✨ Features

- **Login with roles** (Admin / Cashier) — glass UI, clean and minimal.
- **Products CRUD**: add / edit / delete with category & stock.
- **Barcode-ready checkout**: Enter to add to cart.
- **Invoices** list + details modal + print.
- **Daily reports** with totals & sold items + **Export PDF**.
- **Persistent session** with `localStorage`.
- **RTL Arabic-first UI** using the Cairo font.

> Frontend only in this repo. The app talks to a local API (Node.js + MySQL).

---

## 🖼 Screens

> Replace with your screenshots later (optional).

| Login | Home (Products) | Invoices | Reports |
|---|---|---|---|
| ![Login](docs/screens/login.png) | ![Home](docs/screens/home.png) | ![Invoices](docs/screens/invoices.png) | ![Reports](docs/screens/reports.png) |

---

## 🚀 Quick Start

1) **Install & run the backend** (example):
```bash
# clone your server repo (example)
git clone <your-server-repo> server
cd server
npm i
npm run dev    # exposes endpoints on http://localhost:5000
```

2) **Open the frontend** (this repo):
- Just open `login.html` in your browser, or serve the folder with any static server.

3) **Default accounts** (change in backend later):
| Role   | Username | Password |
|--------|----------|----------|
| Admin  | admin    | 12345    |
| Cashier| user     | 12345    |

---

## 🧭 Structure

```
/pos-web
│
├─ home.html / home.css / home.js
├─ invoices.html / invoices.css / invoices.js
├─ reports.html / reports.css / reports.js
├─ login.html / login.css / auth.js
└─ (API served separately on http://localhost:5000)
```

---

## 🧩 Pages Overview

### 🔑 Login
- `login.html` + `login.css` + `auth.js`
- `POST /login` → stores user in `localStorage`, redirects to `home.html`.
- Error handling with inline message.

### 🏠 Home (Products & Cart)
- Product cards with category filter and search.
- Add / Edit / Delete products.
- Cart with increment/decrement/remove & total.
- **Checkout** posts cart to API and clears it.
- **Barcode input** to add items fast.

### 🧾 Invoices
- Table of invoices (ID, date, cashier, total).
- “View” opens a details modal with line items.
- Print button inside the modal.

### 📊 Reports
- Daily summary: date, invoice count, total sales.
- Table: sold items for today.
- Table: today’s invoices.
- **Download as PDF** via `html2pdf.js`.

---

## 🔗 API Endpoints (expected)

```
POST   /login
GET    /products
POST   /products
PUT    /products/:id
DELETE /products/:id
POST   /checkout              # create invoice from cart
GET    /invoices
GET    /invoices/:id
GET    /daily-report
GET    /daily-invoices
GET    /daily-lines
```

> All endpoints are expected to be available at `http://localhost:5000`.

---

## 🛠 Tech Stack

- **Frontend:** HTML, CSS (Cairo font, Bootstrap Icons), Vanilla JS
- **PDF Export:** `html2pdf.js`
- **Storage:** `localStorage` for session/cart
- **Backend (external):** Node.js + MySQL (not included here)

---

## 🗺 Roadmap

- [ ] Users management (roles & permissions)
- [ ] Full inventory module (stock in/out, adjustments)
- [ ] Low stock alerts
- [ ] Discounts / coupons
- [ ] Returns (refund / restock)
- [ ] Dashboard with charts
- [ ] i18n (Arabic / English)

---

## 🙌 Notes

- Keep your server `.env` outside this repo.
- Replace screenshots in `docs/screens/` when ready.
- This README is intentionally short & practical — tweak anything to fit your workflow.
