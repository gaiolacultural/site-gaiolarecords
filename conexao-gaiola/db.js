const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const dbPath = process.env.DB_PATH || path.join(__dirname, 'data', 'database.sqlite');
const dbDir = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    perfil TEXT NOT NULL,
    nome_completo TEXT,
    nome_artistico TEXT,
    whatsapp TEXT,
    email TEXT,
    instagram TEXT,
    area_cultural TEXT,
    area_cultural_outro TEXT,
    gargalos TEXT,
    gargalos_outro TEXT,
    objetivo_12_meses TEXT,
    frente_gaiola TEXT,
    quer_reuniao TEXT,
    preferencias_publico TEXT,
    preferencias_publico_outro TEXT,
    profissao TEXT,
    profissao_outro TEXT,
    empresa_nome TEXT,
    empresa_segmento TEXT,
    declara_ir TEXT,
    interesse_incentivo TEXT,
    quer_agenda TEXT
  )
`);

module.exports = db;
