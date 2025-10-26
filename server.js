const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;


app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type']
}));

app.use(express.json());
app.use(express.static('.'));


const db = new sqlite3.Database('./pharmacy.db', (err) => {
    if (err) {
        console.error('Ошибка подключения к БД:', err.message);
    } else {
        console.log('Подключено к SQLite базе данных');
        initDatabase();
    }
});

function initDatabase() {
    // Таблица товаров
    db.run(`CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        price REAL NOT NULL,
        image_url TEXT,
        description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Таблица заказов
    db.run(`CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name TEXT NOT NULL,
        customer_phone TEXT NOT NULL,
        total_amount REAL NOT NULL,
        status TEXT DEFAULT 'new',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Таблица элементов заказа
    db.run(`CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER,
        product_id INTEGER,
        quantity INTEGER,
        price REAL,
        FOREIGN KEY (order_id) REFERENCES orders (id),
        FOREIGN KEY (product_id) REFERENCES products (id)
    )`);

    addSampleData();
}

function addSampleData() {
    const products = [
        { name: 'Слабилен от запора 15мл', category: 'Лекарства', price: 999, image_url: 'https://static3.asna.ru/imgprx/ciO8Q7T8Ia1cT6XG6cwQiVRQ2r4uddSJG_lFTVvHpK8/rs:fill:198::0/dpr:1.5/g:no/aHR0cHM6Ly9pbWdzLmFzbmEucnUvaWJsb2NrLzBlMC8wZTBiOTcwZGRlN2U0MjIzZmFiYTQ1NmIwZmUyMGEwOS81NmVhMTA5ZGViNDgxODQ0NjJhYmY4YjBhMmRjOTAyYi5qcGc.jpg?12', description: 'Эффективное средство от запора' },
        { name: 'Микролакс раствор', category: 'Лекарства', price: 1500, image_url: 'https://static3.asna.ru/imgprx/5pPDC0Uo2lGnMb9BL59SggIPRr6ykx_7TQvJ4u8DkEc/rs:fill:198::0/dpr:1.5/g:no/aHR0cHM6Ly9pbWdzLmFzbmEucnUvaWJsb2NrL2NlMi9jZTIyNTIwYzkxMjVkY2Q0MTIwNGI3ZDgzZjI3YWNkYS9mZTVlMjVkOTgzZTNmMTA5ZDE4ZTQ4NzFkMDI2MGM5NS5qcGc.jpg?12', description: 'Быстродействующее слабительное' },
        { name: 'Терафлю для приема внутрь', category: 'Лекарства', price: 500, image_url: 'https://static3.asna.ru/imgprx/-8ifFr-qiyMJFQAIi-gbgGbMbUjmyCYtOswPPYpLBEI/rs:fill:198::0/dpr:1.5/g:no/aHR0cHM6Ly9pbWdzLmFzbmEucnUvaWJsb2NrL2ZjNC9mYzQ2YTgyYzgxNzU2OGY1NmRmOTkzYjc0OWEyNjM5OS9jODZlOTRhOWU0MmRmMzBiNDEyMThkMjMwNWI5OGY5NC5qcGc.jpg?12', description: 'Против простуды и гриппа' },
        { name: 'Терафлекс 20 шт', category: 'Лекарства', price: 3500, image_url: 'https://static3.asna.ru/imgprx/3AhlW7remR9hix4h-G_6TiSwUBFNFSeKUouuSzhYR0I/rs:fill:198::0/dpr:1.5/g:no/aHR0cHM6Ly9pbWdzLmFzbmEucnUvaWJsb2NrLzY1MC82NTBlMDZmNTJmZTc1NzA3NzZjOWIwMGUzYjYzYjNjYi84OGU4M2RlMDVhMWNlNTg1NWMyYTM1MjJkYTE2ODg2YS5qcGc.jpg?12', description: 'Для здоровья суставов' },
        { name: 'Солгар жир печени трески', category: 'Витамины', price: 799, image_url: 'https://static3.asna.ru/imgprx/z0Kvs93pVfGgNpN2RxmTlapaUvsn54jl5G73n9dUq64/rs:fill:204::0/dpr:1.5/g:no/aHR0cHM6Ly9pbWdzLmFzbmEucnUvaWJsb2NrLzdkNi83ZDZhZDRjYjc0OTViOWQ5ZmI4MWYxODE1NzkwYjE1MS84NzAyOTUzLmpwZw.jpg?12', description: 'Омега-3 кислоты' },
        { name: 'Подушка Фоста с вырезом', category: 'Медтехника', price: 1599, image_url: 'https://static3.asna.ru/imgprx/xiv3t-VmTQKjmscR4zYUpLlYeNM3DpV-qrevZfVgEpo/rs:fill:204::0/dpr:1.5/g:no/aHR0cHM6Ly9pbWdzLmFzbmEucnUvaWJsb2NrLzJjNy8yYzdkODM0NGZhZTY2ZmQzZjkzNjBhOTdmZDk3ZGE3Mi9kOGViMTU1OWQ0ZmZlNDM1ZjczMzFlNTZiMWJlNmZkZS5qcGc.jpg?12', description: 'Ортопедическая подушка' },
        { name: 'Средство для депиляции Velvet', category: 'Гигиена', price: 339, image_url: 'https://static3.asna.ru/imgprx/uuBhWJ56yoGxQet3QkO9PRnuCfik907BiYZYrNeuDec/rs:fill:204::0/dpr:1.5/g:no/aHR0cHM6Ly9pbWdzLmFzbmEucnUvaWJsb2NrLzUxZi81MWY2MmI3ZWVmNzQyMTZlMTBkMTk4NTgyYTRlNGEyMS8wMjZlMTM3ZWMzYTQ3NmY5N2ZjMDFhZmU0ZDI3ZWE5OS5qcGc.jpg?12', description: 'Нежное средство для депиляции' }
    ];

    db.get('SELECT COUNT(*) as count FROM products', (err, row) => {
        if (err) {
            console.error('Ошибка проверки товаров:', err);
            return;
        }

        if (row.count === 0) {
            console.log('Добавляем тестовые данные...');
            const stmt = db.prepare(`INSERT INTO products (name, category, price, image_url, description)
                                   VALUES (?, ?, ?, ?, ?)`);

            products.forEach(product => {
                stmt.run([product.name, product.category, product.price, product.image_url, product.description]);
            });

            stmt.finalize();
            console.log('Тестовые данные добавлены');
        }
    });
}


// Получить все товары
app.get('/api/products', (req, res) => {
    const { category, minPrice, maxPrice } = req.query;

    let query = 'SELECT * FROM products WHERE 1=1';
    let params = [];

    if (category && category !== 'all') {
        query += ' AND category = ?';
        params.push(category);
    }

    if (minPrice) {
        query += ' AND price >= ?';
        params.push(minPrice);
    }

    if (maxPrice) {
        query += ' AND price <= ?';
        params.push(maxPrice);
    }

    db.all(query, params, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Создать заказ
app.post('/api/orders', (req, res) => {
    const { customer_name, customer_phone, items, total_amount } = req.body;

    db.run(`INSERT INTO orders (customer_name, customer_phone, total_amount)
           VALUES (?, ?, ?)`,
           [customer_name, customer_phone, total_amount],
           function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }

        const orderId = this.lastID;

        const itemPromises = items.map(item => {
            return new Promise((resolve, reject) => {
                db.run(`INSERT INTO order_items (order_id, product_id, quantity, price)
                       VALUES (?, ?, ?, ?)`,
                       [orderId, item.id, item.quantity, item.price],
                       (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            });
        });

        Promise.all(itemPromises)
            .then(() => {
                res.json({
                    success: true,
                    orderId: orderId,
                    message: 'Заказ успешно создан'
                });
            })
            .catch(error => {
                res.status(500).json({ error: error.message });
            });
    });
});

app.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
    console.log(`Откройте http://localhost:${PORT} в браузере`);
});

// Получить все заказы для админки
app.get('/api/admin/orders', (req, res) => {
    const query = `
        SELECT
            o.id,
            o.customer_name,
            o.customer_phone,
            o.total_amount,
            o.status,
            o.created_at,
            GROUP_CONCAT(p.name || ' (' || oi.quantity || ' шт.)') as products
        FROM orders o
        LEFT JOIN order_items oi ON o.id = oi.order_id
        LEFT JOIN products p ON oi.product_id = p.id
        GROUP BY o.id
        ORDER BY o.created_at DESC
    `;

    db.all(query, (err, rows) => {
        if (err) {
            console.error('Ошибка загрузки заказов:', err);
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Обновить статус заказа
app.put('/api/admin/orders/:id', (req, res) => {
    const orderId = req.params.id;
    const { status } = req.body;

    db.run('UPDATE orders SET status = ? WHERE id = ?', [status, orderId], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ success: true, message: 'Статус обновлен' });
    });
});