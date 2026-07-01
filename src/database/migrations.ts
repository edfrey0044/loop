/**
 * Database Migrations · 迁移系统
 *
 * 设计哲学：简单、可逆、可审计。
 * 每步迁移有唯一版本号，记录在 migration_log 表中。
 */

import { getDatabase } from './connection';
import { TABLE_DEFINITIONS, TABLE_NAMES } from './models';

// ============================================================
// 迁移记录
// ============================================================

export interface Migration {
  version: number;
  name: string;
  up: string;
  down?: string; // 可选回滚
}

// ============================================================
// 迁移列表（按版本号升序执行）
// ============================================================

export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    name: 'create_migration_log',
    up: `
      CREATE TABLE IF NOT EXISTS migration_log (
        version     INTEGER PRIMARY KEY,
        name        TEXT NOT NULL,
        applied_at  INTEGER NOT NULL,
        duration_ms INTEGER NOT NULL DEFAULT 0
      );
    `,
    down: `DROP TABLE IF EXISTS migration_log;`,
  },

  // v2-v15: 创建所有业务表（按依赖顺序）
  ...TABLE_NAMES.map((name, i) => ({
    version: 2 + i,
    name: `create_${name}`,
    up: TABLE_DEFINITIONS[name],
    down: `DROP TABLE IF EXISTS ${name};`,
  })),
];

// ============================================================
// Migration Runner
// ============================================================

export interface MigrationStatus {
  version: number;
  name: string;
  applied: boolean;
  appliedAt?: number;
}

export function getMigrationStatus(): MigrationStatus[] {
  const db = getDatabase();

  // Ensure migration_log exists (bootstrap)
  db.exec(`CREATE TABLE IF NOT EXISTS migration_log (
    version INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    applied_at INTEGER NOT NULL,
    duration_ms INTEGER NOT NULL DEFAULT 0
  );`);

  const applied = db
    .prepare(`SELECT version, applied_at FROM migration_log ORDER BY version`)
    .all() as { version: number; applied_at: number }[];

  const appliedSet = new Map(applied.map(a => [a.version, a.applied_at]));

  return MIGRATIONS.map(m => ({
    version: m.version,
    name: m.name,
    applied: appliedSet.has(m.version),
    appliedAt: appliedSet.get(m.version),
  }));
}

export function getCurrentVersion(): number {
  const db = getDatabase();
  db.exec(`CREATE TABLE IF NOT EXISTS migration_log (
    version INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    applied_at INTEGER NOT NULL,
    duration_ms INTEGER NOT NULL DEFAULT 0
  );`);
  const result = db
    .prepare(`SELECT version FROM migration_log ORDER BY version DESC LIMIT 1`)
    .get() as { version: number } | undefined;
  return result?.version || 0;
}

/**
 * 执行所有待处理的迁移。幂等——已执行的跳过。
 */
export function migrate(): { applied: number; skipped: number; errors: string[] } {
  const db = getDatabase();
  const currentVersion = getCurrentVersion();
  let applied = 0;
  let skipped = 0;
  const errors: string[] = [];

  for (const migration of MIGRATIONS) {
    if (migration.version <= currentVersion) {
      skipped++;
      continue;
    }

    const start = Date.now();
    try {
      // 分割多个 SQL 语句（DDL 可能用分号分隔）
      const statements = migration.up
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0);

      for (const sql of statements) {
        db.exec(sql + ';');
      }

      db.prepare(
        `INSERT INTO migration_log (version, name, applied_at, duration_ms) VALUES (?, ?, ?, ?)`
      ).run(migration.version, migration.name, Date.now(), Date.now() - start);

      applied++;
    } catch (err: any) {
      errors.push(`Migration v${migration.version} "${migration.name}" failed: ${err.message}`);
      break; // 出错即停，不继续执行后续迁移
    }
  }

  return { applied, skipped, errors };
}

/**
 * 回滚到指定版本（按迁移列表逆序执行 down 语句）。
 * WARNING: down 是 DROP TABLE 操作，会丢失数据。
 */
export function rollback(targetVersion: number): { rolledBack: number; errors: string[] } {
  const db = getDatabase();
  const currentVersion = getCurrentVersion();
  let rolledBack = 0;
  const errors: string[] = [];

  const toRollback = MIGRATIONS.filter(
    m => m.version > targetVersion && m.version <= currentVersion
  ).reverse();

  for (const migration of toRollback) {
    if (!migration.down) {
      errors.push(`Migration v${migration.version} "${migration.name}" has no down script`);
      continue;
    }

    try {
      const statements = migration.down
        .split(';')
        .map(s => s.trim())
        .filter(s => s.length > 0);

      for (const sql of statements) {
        db.exec(sql + ';');
      }

      db.prepare(`DELETE FROM migration_log WHERE version = ?`).run(migration.version);
      rolledBack++;
    } catch (err: any) {
      errors.push(`Rollback v${migration.version} failed: ${err.message}`);
      break;
    }
  }

  return { rolledBack, errors };
}

// ============================================================
// 备份与恢复
// ============================================================

import * as fs from 'fs';
import * as path from 'path';

export interface BackupResult {
  path: string;
  size: number;
  timestamp: number;
  tables: number;
}

/**
 * 创建数据库备份（JSON 格式，所有表数据导出）。
 * 适用于 SQLite 引擎和内存引擎。
 */
export function backup(backupDir?: string): BackupResult {
  const db = getDatabase();
  const dir = backupDir || path.join(process.cwd(), 'data', 'backups');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const exportData: Record<string, Record<string, unknown>[]> = {};
  let tableCount = 0;

  for (const tableName of TABLE_NAMES) {
    try {
      const rows = db.prepare(`SELECT * FROM ${tableName}`).all() as Record<string, unknown>[];
      if (rows.length > 0) {
        exportData[tableName] = rows;
        tableCount++;
      }
    } catch {
      // 表可能不存在
    }
  }

  const backupPath = path.join(
    dir,
    `loop-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`
  );
  const json = JSON.stringify(exportData, null, 2);
  fs.writeFileSync(backupPath, json, 'utf-8');

  return {
    path: backupPath,
    size: Buffer.byteLength(json),
    timestamp: Date.now(),
    tables: tableCount,
  };
}

/**
 * 从 JSON 备份文件恢复数据。
 * 会覆盖已有数据（INSERT OR REPLACE）。
 */
export function restore(backupPath: string): { tables: number; rows: number } {
  const db = getDatabase();
  const raw = fs.readFileSync(backupPath, 'utf-8');
  const data: Record<string, Record<string, unknown>[]> = JSON.parse(raw);

  let totalRows = 0;

  for (const [tableName, rows] of Object.entries(data)) {
    for (const row of rows) {
      const keys = Object.keys(row);
      const placeholders = keys.map(() => '?').join(', ');
      const values = keys.map(k => row[k]);
      try {
        db.prepare(
          `INSERT OR REPLACE INTO ${tableName} (${keys.join(', ')}) VALUES (${placeholders})`
        ).run(...values);
        totalRows++;
      } catch {
        // 跳过无法恢复的行
      }
    }
  }

  return { tables: Object.keys(data).length, rows: totalRows };
}
