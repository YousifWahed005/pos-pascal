// server.js - باستخدام SQLite
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const Database = require("better-sqlite3");

const app = express();
const db = new Database("pos.db");

app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public")); // عشان يشغل الصفحات من فولدر public

// 🟢 إنشاء الجداول لو مش موجودة
db.prepare(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    code TEXT,
    category TEXT,
    price REAL,
    stock INTEGER
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT DEFAULT CURRENT_TIMESTAMP,
    cashier TEXT,
    total REAL
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS invoice_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoice_id INTEGER,
    product_id INTEGER,
    quantity INTEGER,
    price REAL,
    FOREIGN KEY(invoice_id) REFERENCES invoices(id),
    FOREIGN KEY(product_id) REFERENCES products(id)
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password TEXT,
    role TEXT
  )
`).run();

db.prepare(`
  CREATE TABLE IF NOT EXISTS updates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT DEFAULT CURRENT_TIMESTAMP,
    action TEXT,
    details TEXT
  )
`).run();

const admin = db.prepare("SELECT * FROM users WHERE username=?").get("admin");
if (!admin) {
  db.prepare("INSERT INTO users (username,password,role) VALUES (?,?,?)")
    .run("admin", "1234", "admin");
}

const employee = db.prepare("SELECT * FROM users WHERE username=?").get("user");
if (!employee) {
  db.prepare("INSERT INTO users (username,password,role) VALUES (?,?,?)")
    .run("user", "1234", "user");
}
// ==========================
// 🟢 APIs
// ==========================

// المنتجات
app.get("/products", (req, res) => {
  res.json(db.prepare("SELECT * FROM products").all());
});

app.post("/products", (req, res) => {
  const { name, code, category, price, stock } = req.body;
  const stmt = db.prepare("INSERT INTO products (name,code,category,price,stock) VALUES (?,?,?,?,?)");
  const info = stmt.run(name, code, category, price, stock);
  
  // 🟢 تسجيل التحديث
  db.prepare("INSERT INTO updates (action, details) VALUES (?, ?)").run(
    "إضافة منتج",
    `تم إضافة المنتج ${name} (${code}) إلى النظام`
  );

  res.json({ id: info.lastInsertRowid, name, code, category, price, stock });
});


app.put("/products/:id", (req, res) => {
  const { id } = req.params;
  const { name, code, category, price, stock } = req.body;
  db.prepare("UPDATE products SET name=?, code=?, category=?, price=?, stock=? WHERE id=?")
    .run(name, code, category, price, stock, id);
  res.json({ success: true });
});

app.delete("/products/:id", (req, res) => {
  db.prepare("DELETE FROM products WHERE id=?").run(req.params.id);
  res.json({ success: true });
});

// الفواتير
app.get("/invoices", (req, res) => {
  const rows = db.prepare("SELECT * FROM invoices ORDER BY date DESC").all();
  res.json(rows);
});

app.get("/invoices/:id", (req, res) => {
  const invoice = db.prepare("SELECT * FROM invoices WHERE id=?").get(req.params.id);
  const items = db.prepare(`
    SELECT p.name as product_name, p.code as product_code, ii.quantity, ii.price
    FROM invoice_items ii
    JOIN products p ON p.id = ii.product_id
    WHERE ii.invoice_id=?
  `).all(req.params.id);
  res.json({ invoice, items });
});

app.post("/checkout", (req, res) => {
  const { cashier, cart } = req.body;
  if (!cart || cart.length === 0) {
    return res.json({ success: false, message: "سلة فارغة" });
  }

  // إجمالي الفاتورة
  let total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // إنشاء الفاتورة
  const inv = db
    .prepare("INSERT INTO invoices (cashier, total) VALUES (?, ?)")
    .run(cashier, total);

  // إضافة المنتجات في invoice_items + خصم المخزون
  cart.forEach(item => {
    db.prepare(
      "INSERT INTO invoice_items (invoice_id, product_id, quantity, price) VALUES (?, ?, ?, ?)"
    ).run(inv.lastInsertRowid, item.id, item.quantity, item.price);

    // 🧮 خصم الكمية من المخزون
    db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?").run(item.quantity, item.id);
  });

  res.json({ success: true, invoiceId: inv.lastInsertRowid, total });
});


// التقارير اليومية
app.get("/daily-report", (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const summary = db.prepare(`
    SELECT COUNT(*) as total_invoices, IFNULL(SUM(total),0) as total_sales
    FROM invoices
    WHERE date LIKE ?
  `).get(`${today}%`);
  const items = db.prepare(`
    SELECT p.code, p.name, SUM(ii.quantity) as sold_qty, SUM(ii.price * ii.quantity) as total_amount
    FROM invoice_items ii
    JOIN products p ON ii.product_id = p.id
    JOIN invoices i ON i.id = ii.invoice_id
    WHERE i.date LIKE ?
    GROUP BY p.id
  `).all(`${today}%`);

  res.json({ summary: { today, ...summary }, items });
});

app.get("/daily-invoices", (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const rows = db.prepare("SELECT * FROM invoices WHERE date LIKE ? ORDER BY date DESC").all(`${today}%`);
  res.json(rows);
});

app.get("/daily-lines", (req, res) => {
  const today = new Date().toISOString().slice(0, 10);
  const rows = db.prepare(`
    SELECT i.id as invoiceId, p.name, p.code, ii.quantity, ii.price, i.date
    FROM invoice_items ii
    JOIN invoices i ON i.id = ii.invoice_id
    JOIN products p ON p.id = ii.product_id
    WHERE i.date LIKE ?
    ORDER BY i.date DESC
  `).all(`${today}%`);
  res.json(rows);
});

// تسجيل الدخول
app.post("/login", (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE username=? AND password=?").get(username, password);
  if (user) res.json({ success: true, user });
  else res.json({ success: false, message: "❌ اسم المستخدم أو كلمة المرور غير صحيحة" });
});
app.get("/updates", (req, res) => {
  const updates = db.prepare("SELECT * FROM updates ORDER BY date DESC").all();
  res.json(updates);
});

// 🟢 تشغيل السيرفر
const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 POS server running on http://localhost:${PORT}`));
