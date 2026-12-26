const express = require("express");
const cors = require("cors");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

const db = new sqlite3.Database(path.join(__dirname, "database.sqlite"));

db.serialize(() => {
db.run("CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, customer_name TEXT, customer_address TEXT, customer_phone TEXT, total_amount REAL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)");
db.run("CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, email TEXT, phone TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)");
});

app.post("/api/orders", (req, res) => {
const { customer, items } = req.body;
const total = (items || []).reduce((s, i) => s + Number(i.price || 0) * Number(i.qty || 1), 0);
db.run(
"INSERT INTO orders (customer_name, customer_address, customer_phone, total_amount) VALUES (?, ?, ?, ?)",
[customer?.name, customer?.address, customer?.phone, total],
function (err) {
if (err) return res.status(500).json({ error: "Hata" });
res.json({ orderId: this.lastID, ok: true });
}
);
});

app.get("/api/orders", (req, res) => {
db.all("SELECT * FROM orders ORDER BY created_at DESC", (err, rows) => {
if (err) return res.status(500).json({ error: "Hata" });
res.json(rows);
});
});

app.post("/api/contact", (req, res) => {
const { name, email, phone } = req.body;
db.run(
"INSERT INTO messages (name, email, phone) VALUES (?, ?, ?)",
[name, email, phone],
function (err) {
if (err) return res.status(500).json({ error: "Hata" });
res.json({ id: this.lastID, ok: true });
}
);
});

app.listen(PORT, () => console.log(`Sunucu calisiyor: http://localhost:${PORT}`));