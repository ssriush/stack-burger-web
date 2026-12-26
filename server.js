const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");
const initSqlJs = require("sql.js");

const app = express();
const PORT = process.env.PORT || 3000;
const dbPath = path.join(__dirname, "database.sqlite");

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

let db;

function saveDb() {
  if (!db) return;
  fs.writeFileSync(dbPath, Buffer.from(db.export()));
}

function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

async function initDb() {
  const SQL = await initSqlJs();
  db = fs.existsSync(dbPath)
    ? new SQL.Database(fs.readFileSync(dbPath))
    : new SQL.Database();

  db.run(
    "CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, customer_name TEXT, customer_address TEXT, customer_phone TEXT, total_amount REAL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)"
  );
  db.run(
    "CREATE TABLE IF NOT EXISTS messages (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, email TEXT, phone TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)"
  );
  saveDb();
}

app.post("/api/orders", (req, res) => {
  try {
    const { customer, items } = req.body || {};
    const total = (items || []).reduce(
      (s, i) => s + Number(i.price || 0) * Number(i.qty || 1),
      0
    );

    db.run(
      "INSERT INTO orders (customer_name, customer_address, customer_phone, total_amount) VALUES (?, ?, ?, ?)",
      [
        customer?.name || "",
        customer?.address || "",
        customer?.phone || "",
        total,
      ]
    );

    saveDb();
    const row = db.exec("SELECT last_insert_rowid() AS id");
    const orderId = row[0]?.values?.[0]?.[0] ?? 1;
    res.json({ orderId, ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Hata" });
  }
});

app.get("/api/orders", (req, res) => {
  try {
    const rows = queryAll("SELECT * FROM orders ORDER BY created_at DESC");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Hata" });
  }
});

app.post("/api/contact", (req, res) => {
  try {
    const { name, email, phone } = req.body || {};
    db.run(
      "INSERT INTO messages (name, email, phone) VALUES (?, ?, ?)",
      [name || "", email || "", phone || ""]
    );
    saveDb();
    const row = db.exec("SELECT last_insert_rowid() AS id");
    const id = row[0]?.values?.[0]?.[0] ?? 1;
    res.json({ id, ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Hata" });
  }
});

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Sunucu calisiyor: http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("DB init hatasi:", err);
    process.exit(1);
  });
