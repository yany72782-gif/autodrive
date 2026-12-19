// Подключение к PostgreSQL.
// Пароль и остальные настройки берутся из файла .env (его нет на GitHub).
require("dotenv").config();
const { Pool } = require("pg");

// Pool — набор готовых подключений к базе, сервер берёт их по очереди
// На хостинге (Render) база задаётся одной строкой DATABASE_URL (её даёт Neon),
// а на своём компьютере — отдельными настройками из .env
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    })
  : new Pool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });

module.exports = pool;
