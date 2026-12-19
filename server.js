// Сервер AutoDrive: отдаёт сайт из папки public и 5 маршрутов API (JSON).
// Запуск: npm start → http://localhost:3000
require("dotenv").config();
const express = require("express");
const pool = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());              // читает JSON из тела запроса в req.body
app.use(express.static("public"));    // отдаёт HTML, CSS и JS сайта

const CATEGORIES = ["sedan", "suv", "sport", "electric"];

// ===== Проверки на сервере =====
// Браузер уже проверил форму, но запрос можно отправить и в обход сайта,
// поэтому сервер проверяет данные ещё раз. Возвращает текст ошибки или null.

function validateCar(body) {
  const { name, category, price, year, engine, color } = body;

  if (typeof name !== "string" || name.trim() === "") {
    return "Name is required";
  }
  if (name.trim().length > 100) {
    return "Name must be at most 100 characters";
  }
  if (!CATEGORIES.includes(category)) {
    return "Category must be one of: " + CATEGORIES.join(", ");
  }
  if (!Number.isInteger(price) || price <= 0) {
    return "Price must be a positive whole number";
  }
  if (!Number.isInteger(year) || year < 1990 || year > 2030) {
    return "Year must be between 1990 and 2030";
  }
  if (typeof engine !== "string" || engine.trim() === "") {
    return "Engine is required";
  }
  if (color !== undefined && !/^#[0-9a-fA-F]{6}$/.test(color)) {
    return "Color must look like #457b9d";
  }
  return null;
}

// Сегодняшняя дата в виде "2026-12-20"
function todayString() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + month + "-" + day;
}

function validateBooking(body) {
  const { name, email, phone, car, date, age } = body;

  if (typeof name !== "string" || name.trim() === "") {
    return "Name is required";
  }
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return "Email is not valid";
  }
  if (typeof phone !== "string" || !/^\+7\d{10}$/.test(phone.replace(/[\s-]/g, ""))) {
    return "Phone must look like +7 700 123 45 67";
  }
  if (typeof car !== "string" || car.trim() === "") {
    return "Car is required";
  }
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return "Date is required";
  }
  if (date < todayString()) {
    return "Date cannot be in the past";
  }
  if (!Number.isInteger(age) || age < 18 || age > 100) {
    return "Age must be between 18 and 100";
  }
  return null;
}

// ===== Маршруты для машин (карточки каталога) =====

// GET /api/cars — все машины
app.get("/api/cars", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM cars ORDER BY id");
    res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// POST /api/cars — добавить машину (страница admin.html)
app.post("/api/cars", async (req, res) => {
  const errorMessage = validateCar(req.body);
  if (errorMessage) {
    return res.status(400).json({ error: errorMessage });
  }

  const { name, category, price, year, engine, color, description } = req.body;
  try {
    // $1, $2 ... — плейсхолдеры: данные идут отдельно от текста SQL,
    // поэтому SQL-инъекция невозможна
    const result = await pool.query(
      "INSERT INTO cars (name, category, price, year, engine, color, description) " +
      "VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
      [name.trim(), category, price, year, engine.trim(), color || "#457b9d", (description || "").trim()]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE /api/cars/:id — удалить машину по id (страница admin.html)
app.delete("/api/cars/:id", async (req, res) => {
  const id = Number(req.params.id); // req.params.id — часть адреса, например "5"
  if (!Number.isInteger(id)) {
    return res.status(404).json({ error: "Car not found" });
  }

  try {
    const result = await pool.query("DELETE FROM cars WHERE id = $1", [id]);
    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Car not found" });
    }
    res.status(204).send(); // 204 — удалено, тело ответа пустое
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// ===== Маршруты для заявок на тест-драйв =====

// POST /api/bookings — сохранить заявку из формы booking.html
app.post("/api/bookings", async (req, res) => {
  const errorMessage = validateBooking(req.body);
  if (errorMessage) {
    return res.status(400).json({ error: errorMessage });
  }

  const { name, email, phone, car, date, age } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO bookings (name, email, phone, car, date, age) " +
      "VALUES ($1, $2, $3, $4, $5, $6) " +
      "RETURNING id, name, email, phone, car, to_char(date, 'YYYY-MM-DD') AS date, age, created_at",
      [name.trim(), email.trim(), phone.trim(), car, date, age]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// GET /api/bookings — все заявки, новые сверху (страница admin.html)
app.get("/api/bookings", async (req, res) => {
  try {
    // to_char отдаёт дату строкой "2026-12-25", без сдвига часового пояса
    const result = await pool.query(
      "SELECT id, name, email, phone, car, to_char(date, 'YYYY-MM-DD') AS date, age, created_at " +
      "FROM bookings ORDER BY created_at DESC"
    );
    res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// Если тело запроса — сломанный JSON, отвечаем тоже JSON-ом, а не HTML-страницей
app.use((error, req, res, next) => {
  console.error(error);
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Body must be valid JSON" });
  }
  res.status(500).json({ error: "Server error" });
});

app.listen(PORT, () => {
  console.log("AutoDrive: http://localhost:" + PORT);
});
