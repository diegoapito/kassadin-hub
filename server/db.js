import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export const db = new DatabaseSync(path.join(dataDir, 'kassadin_hub.db'));

// Migrate old GM-only CHECK constraint if an existing DB has it
const existingPlayersSchema = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='players'").get();
if (existingPlayersSchema?.sql && !existingPlayersSchema.sql.includes("'MASTER'")) {
  db.exec('DROP TABLE IF EXISTS matches; DROP TABLE IF EXISTS player_builds; DROP TABLE IF EXISTS players; DELETE FROM metadata WHERE key = \'last_sync_at\';');
}

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS metadata (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS players (
    puu_id TEXT PRIMARY KEY,
    riot_id_name TEXT NOT NULL,
    riot_id_tag_line TEXT NOT NULL,
    tier TEXT NOT NULL CHECK (tier IN ('CHALLENGER', 'GRANDMASTER', 'MASTER')),
    lp INTEGER NOT NULL,
    rank INTEGER NOT NULL,
    games INTEGER NOT NULL,
    win_rate REAL NOT NULL,
    play_rate REAL NOT NULL,
    kda REAL NOT NULL,
    gd INTEGER NOT NULL,
    ds REAL NOT NULL,
    rune INTEGER,
    sub_rune INTEGER,
    item INTEGER,
    item2 INTEGER,
    item3 INTEGER,
    boots INTEGER,
    lane TEXT,
    platform_id TEXT NOT NULL DEFAULT 'BR1',
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS player_builds (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    puu_id TEXT NOT NULL,
    patch TEXT NOT NULL,
    rune_main_id INTEGER,
    core_item_id INTEGER,
    games INTEGER NOT NULL,
    win_cnt INTEGER NOT NULL,
    win_rate REAL NOT NULL,
    rune_json TEXT NOT NULL,
    spell_json TEXT NOT NULL,
    start_item_json TEXT NOT NULL,
    boots_json TEXT NOT NULL,
    skill_master_json TEXT NOT NULL,
    skill_build_json TEXT NOT NULL,
    item_build_2_json TEXT NOT NULL,
    item_build_3_json TEXT NOT NULL,
    item_build_4_json TEXT NOT NULL,
    item_build_5_json TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(puu_id, patch, rune_main_id, core_item_id)
  );

  CREATE TABLE IF NOT EXISTS matches (
    match_id TEXT PRIMARY KEY,
    platform_id TEXT NOT NULL DEFAULT 'BR1',
    game_version TEXT NOT NULL,
    creation_timestamp INTEGER NOT NULL,
    game_duration INTEGER NOT NULL,
    is_remake INTEGER NOT NULL DEFAULT 0,
    kassadin_puu_id TEXT NOT NULL,
    kassadin_tier TEXT NOT NULL CHECK (kassadin_tier IN ('CHALLENGER', 'GRANDMASTER', 'MASTER')),
    kassadin_side TEXT NOT NULL,
    kassadin_position TEXT,
    is_win INTEGER NOT NULL,
    enemy_mid_champion_id INTEGER,
    enemy_team_json TEXT NOT NULL,
    ally_team_json TEXT NOT NULL,
    spells_json TEXT NOT NULL,
    runes_json TEXT NOT NULL,
    final_items_json TEXT NOT NULL,
    item_seq_json TEXT NOT NULL,
    skill_seq_json TEXT NOT NULL,
    stats_json TEXT NOT NULL,
    raw_updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS patch_snapshots (
    patch TEXT PRIMARY KEY,
    total_players INTEGER NOT NULL,
    total_matches INTEGER NOT NULL,
    wins INTEGER NOT NULL,
    win_rate REAL NOT NULL,
    top_core_json TEXT NOT NULL,
    top_rune_json TEXT NOT NULL,
    top_spell_json TEXT NOT NULL,
    captured_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sync_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    started_at TEXT NOT NULL,
    finished_at TEXT,
    status TEXT NOT NULL,
    patch TEXT,
    gm_players_count INTEGER DEFAULT 0,
    new_matches_fetched INTEGER DEFAULT 0,
    message TEXT
  );
`);

export function getMeta(key, fallback = null) {
  const row = db.prepare('SELECT value FROM metadata WHERE key = ?').get(key);
  if (!row) return fallback;
  try {
    return JSON.parse(row.value);
  } catch {
    return row.value;
  }
}

export function setMeta(key, value) {
  const serialized = typeof value === 'string' ? value : JSON.stringify(value);
  db.prepare(`
    INSERT INTO metadata (key, value, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `).run(key, serialized, new Date().toISOString());
}
