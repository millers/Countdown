import sqlite3 from "sqlite3";
import { open } from "sqlite";

let db;

export async function initDB() {
  db = await open({
    filename: "./data/countdown.db",
    driver: sqlite3.Database
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT UNIQUE,
      target_date TEXT,
      created_at TEXT
    );
  `);
}

export async function createDate(key, target_date) {
  const result = await db.run(
    "INSERT INTO events (key, target_date, created_at) VALUES (?, ?, ?)",
    [key, target_date, new Date().toISOString()]
  );
  const id = result.lastID;
  return getDateById(id);
}

export async function getDate(key) {
  return db.all("SELECT * FROM events where key = ?", [key]);
}

export async function getDateById(id) {
  return db.get("SELECT * FROM events WHERE id = ?", [id]);
} 