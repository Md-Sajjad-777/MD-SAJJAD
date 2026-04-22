import express from 'express';
import path from 'path';
import Database from 'better-sqlite3';
import cors from 'cors';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function initDb() {
  console.log('Opening SQLite database (better-sqlite3)...');
  const db = new Database('./database.sqlite');

  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category_id INTEGER,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      image_url TEXT,
      available INTEGER DEFAULT 1,
      FOREIGN KEY (category_id) REFERENCES categories (id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      table_number INTEGER,
      status TEXT DEFAULT 'pending', 
      total_price REAL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER,
      menu_item_id INTEGER,
      quantity INTEGER NOT NULL,
      price_at_order REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders (id),
      FOREIGN KEY (menu_item_id) REFERENCES menu_items (id)
    );
  `);

  const categoryCount = db.prepare('SELECT COUNT(*) as count FROM categories').get() as { count: number };
  if (categoryCount.count === 0) {
    console.log('Seeding initial Bangladeshi data...');
    const insertCat = db.prepare('INSERT INTO categories (name) VALUES (?)');
    ['Biryani & Rice', 'Curries & Bhuna', 'Street Food', 'Drinks & Desserts'].forEach(name => insertCat.run(name));

    const insertMenu = db.prepare('INSERT INTO menu_items (category_id, name, description, price) VALUES (?, ?, ?, ?)');
    insertMenu.run(1, 'Kacchi Biryani', 'Traditional mutton kacchi with basmati rice and potato', 450);
    insertMenu.run(1, 'Bhuna Khichuri', 'Roasted moong dal khichuri with beef bhuna', 320);
    insertMenu.run(2, 'Shorshe Ilish', 'Famous Hilsa fish cooked in mustard gravy', 550);
    insertMenu.run(2, 'Beef Kala Bhuna', 'Chittagong style traditional beef kala bhuna', 420);
    insertMenu.run(3, 'Fuchka Platter', '12 pieces of crispy fuchka with spicy tamarind water', 120);
    insertMenu.run(4, 'Borhani', 'Spicy yogurt drink with mint and mustard', 60);
  }

  return db;
}

const app = express();
const PORT = 3000;
const db = initDb();

app.use(express.json());
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.get('/api/health', (req, res) => res.json({ status: 'ok', db: !!db }));

app.get('/api/categories', (req, res) => {
  const categories = db.prepare('SELECT * FROM categories').all();
  res.json(categories);
});

app.get('/api/menu', (req, res) => {
  const menu = db.prepare(`
    SELECT m.*, c.name as category_name 
    FROM menu_items m 
    JOIN categories c ON m.category_id = c.id
  `).all();
  res.json(menu);
});

app.post('/api/menu', (req, res) => {
  const { name, description, price, category_id } = req.body;
  const info = db.prepare(
    'INSERT INTO menu_items (name, description, price, category_id) VALUES (?, ?, ?, ?)'
  ).run(name, description, price, category_id);
  res.json({ id: info.lastInsertRowid });
});

app.get('/api/orders', (req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
  res.json(orders);
});

app.post('/api/orders', (req, res) => {
  const { table_number, items } = req.body;
  let total = 0;
  items.forEach((item: any) => total += item.price * item.quantity);

  const info = db.prepare(
    'INSERT INTO orders (table_number, total_price, status) VALUES (?, ?, ?)'
  ).run(table_number, total, 'pending');
  const orderId = info.lastInsertRowid;

  const insertItem = db.prepare(
    'INSERT INTO order_items (order_id, menu_item_id, quantity, price_at_order) VALUES (?, ?, ?, ?)'
  );
  for (const item of items) {
    insertItem.run(orderId, item.menu_item_id, item.quantity, item.price);
  }
  res.json({ id: orderId });
});

app.patch('/api/orders/:id/status', (req, res) => {
  const { status } = req.body;
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ success: true });
});

app.get('/api/stats', (req, res) => {
  const totalSales = db.prepare("SELECT SUM(total_price) as total FROM orders WHERE status = 'paid'").get() as any;
  const orderCount = db.prepare('SELECT COUNT(*) as count FROM orders').get() as any;
  const popularItems = db.prepare(`
    SELECT m.name, SUM(oi.quantity) as count 
    FROM order_items oi 
    JOIN menu_items m ON oi.menu_item_id = m.id 
    GROUP BY m.id 
    ORDER BY count DESC 
    LIMIT 5
  `).all();
  res.json({
    totalSales: totalSales?.total || 0,
    orderCount: orderCount?.count || 0,
    popularItems
  });
});

// Fallback to index.html for unknown routes (SPA style but vanilla)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server (Vanilla JS Stack) running on http://localhost:${PORT}`);
});
