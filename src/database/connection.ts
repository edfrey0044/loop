/**
 * Database Connection · 数据库连接管理
 *
 * 使用 better-sqlite3（同步 API，零配置，本地优先）。
 * 如果 better-sqlite3 不可用，回退到内存 Map 实现。
 */

import * as path from 'path';
import * as fs from 'fs';

// ============================================================
// 抽象接口（允许替换底层引擎）
// ============================================================

export interface DatabaseEngine {
  exec(sql: string): void;
  prepare(sql: string): Statement;
  close(): void;
}

export interface Statement {
  run(...params: unknown[]): { changes: number; lastInsertRowid: number | bigint };
  get(...params: unknown[]): Record<string, unknown> | undefined;
  all(...params: unknown[]): Record<string, unknown>[];
}

// ============================================================
// SQLite 实现（better-sqlite3）
// ============================================================

let SQLiteImpl: any = null;
try {
  SQLiteImpl = require('better-sqlite3');
} catch {
  // better-sqlite3 未安装，将在首次查询时回退到内存引擎
}

class SQLiteEngine implements DatabaseEngine {
  private db: any;

  constructor(dbPath: string) {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    this.db = new SQLiteImpl(dbPath);
    this.db.pragma('journal_mode = WAL');
    this.db.pragma('foreign_keys = ON');
  }

  exec(sql: string): void {
    this.db.exec(sql);
  }

  prepare(sql: string): Statement {
    const stmt = this.db.prepare(sql);
    return {
      run(...params: unknown[]) {
        return stmt.run(...params);
      },
      get(...params: unknown[]) {
        return stmt.get(...params);
      },
      all(...params: unknown[]) {
        return stmt.all(...params);
      },
    };
  }

  close(): void {
    this.db.close();
  }
}

// ============================================================
// 内存回退引擎（开发/测试用）
// ============================================================

class MemoryEngine implements DatabaseEngine {
  private tables: Map<string, Map<string, Record<string, unknown>>> = new Map();
  private indices: Map<string, Map<string, Map<string, string[]>>> = new Map(); // table -> indexName -> value -> ids

  exec(sql: string): void {
    const trimmed = sql.trim();
    // CREATE TABLE
    const createMatch = trimmed.match(/CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS\s+(\w+)/i);
    if (createMatch && !this.tables.has(createMatch[1])) {
      this.tables.set(createMatch[1], new Map());
    }
    // CREATE INDEX
    const idxMatch = trimmed.match(/CREATE\s+INDEX\s+IF\s+NOT\s+EXISTS\s+(\w+)\s+ON\s+(\w+)\((\w+)\)/i);
    if (idxMatch) {
      const [, idxName, tableName, colName] = idxMatch;
      if (!this.indices.has(tableName)) this.indices.set(tableName, new Map());
      this.indices.get(tableName)!.set(idxName, new Map());
    }
  }

  // 从 SQL 中解析列名列表 "(col1, col2, col3)"
  private parseColumns(sql: string): string[] {
    const colsMatch = sql.match(/\(([^)]+)\)/);
    if (!colsMatch) return [];
    return colsMatch[1].split(',').map(c => c.trim().replace(/["`]/g, ''));
  }

  // 按顶级逗号分割（忽略括号内的逗号），用于 SET 子句解析
  private splitTopLevelCommas(str: string): string[] {
    const parts: string[] = [];
    let depth = 0;
    let current = '';
    for (const ch of str) {
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      else if (ch === ',' && depth === 0) {
        parts.push(current);
        current = '';
        continue;
      }
      current += ch;
    }
    if (current.trim()) parts.push(current);
    return parts;
  }

  // 解析 WHERE 子句，返回条件列表。literalValue 在非 placeholder 时保存解析出的字面值。
  private parseWhere(sql: string): { column: string; op: string; value: unknown; isPlaceholder: boolean }[] {
    const whereMatch = sql.match(/WHERE\s+(.+?)(?:\s+ORDER|\s+LIMIT|\s*$)/is);
    if (!whereMatch) return [];
    const clause = whereMatch[1].trim();

    return this.splitAndConditions(clause).map(cond => this.parseCondition(cond));
  }

  private splitAndConditions(clause: string): string[] {
    // 按 AND 分割（忽略大小写，保留 IS NOT NULL 完整性）
    return clause.split(/\s+AND\s+/i);
  }

  private parseCondition(cond: string): { column: string; op: string; value: unknown; isPlaceholder: boolean } {
    const trimmed = cond.trim();

    // IS NOT NULL / IS NULL
    if (/\s+IS\s+NOT\s+NULL$/i.test(trimmed)) {
      const col = trimmed.replace(/\s+IS\s+NOT\s+NULL$/i, '');
      return { column: col, op: 'IS NOT NULL', value: null, isPlaceholder: false };
    }
    if (/\s+IS\s+NULL$/i.test(trimmed)) {
      const col = trimmed.replace(/\s+IS\s+NULL$/i, '');
      return { column: col, op: 'IS NULL', value: null, isPlaceholder: false };
    }

    // 标准比较: col op value (value 可以是 ? 数字 或 '字符串')
    const parts = trimmed.split(/\s+/);
    if (parts.length >= 3) {
      const col = parts[0];
      const op = parts[1];
      const rawVal = parts.slice(2).join(' ');
      if (rawVal === '?') {
        return { column: col, op, value: undefined, isPlaceholder: true };
      }
      // 尝试解析为数字
      const num = Number(rawVal);
      if (!isNaN(num) && rawVal !== '') {
        return { column: col, op, value: num, isPlaceholder: false };
      }
      // 字符串（去掉引号）
      const strVal = rawVal.replace(/^['"]|['"]$/g, '');
      return { column: col, op, value: strVal, isPlaceholder: false };
    }

    return { column: parts[0] || '', op: '=', value: parts[1] === '?' ? undefined : parts[1], isPlaceholder: parts[1] === '?' };
  }

  // 解析 ORDER BY
  private parseOrderBy(sql: string): { column: string; dir: 'ASC' | 'DESC' } | null {
    const match = sql.match(/ORDER\s+BY\s+(\w+)\s*(ASC|DESC)?/i);
    if (!match) return null;
    return { column: match[1], dir: (match[2] || 'ASC').toUpperCase() as 'ASC' | 'DESC' };
  }

  // 解析 LIMIT
  private parseLimit(sql: string): number | null {
    const match = sql.match(/LIMIT\s+(\d+)/i);
    return match ? parseInt(match[1], 10) : null;
  }

  // 对结果排序
  private sortRows(rows: Record<string, unknown>[], orderBy: { column: string; dir: 'ASC' | 'DESC' } | null): Record<string, unknown>[] {
    if (!orderBy) return rows;
    return [...rows].sort((a, b) => {
      const va = a[orderBy.column] ?? 0;
      const vb = b[orderBy.column] ?? 0;
      if (typeof va === 'number' && typeof vb === 'number') {
        return orderBy.dir === 'ASC' ? va - vb : vb - va;
      }
      const sa = String(va);
      const sb = String(vb);
      return orderBy.dir === 'ASC' ? sa.localeCompare(sb) : sb.localeCompare(sa);
    });
  }

  // 检查行是否匹配 WHERE 条件
  // params 是所有 ? 占位符的值，按出现顺序排列
  private matchesConditions(
    row: Record<string, unknown>,
    conditions: { column: string; op: string; value: unknown; isPlaceholder: boolean }[],
    params: unknown[],
  ): boolean {
    let placeholderIdx = 0;
    for (const cond of conditions) {
      const param = cond.isPlaceholder ? params[placeholderIdx++] : cond.value;
      const rowVal = row[cond.column];

      switch (cond.op.toUpperCase()) {
        case 'IS NOT NULL':
          if (rowVal === null || rowVal === undefined) return false;
          break;
        case 'IS NULL':
          if (rowVal !== null && rowVal !== undefined) return false;
          break;
        case '=':
          // 宽松比较：数字/字符串互相转换
          if (rowVal !== param && String(rowVal) !== String(param)) return false;
          break;
        case '>':
          if (!(Number(rowVal) > Number(param))) return false;
          break;
        case '>=':
          if (!(Number(rowVal) >= Number(param))) return false;
          break;
        case '<':
          if (!(Number(rowVal) < Number(param))) return false;
          break;
        case '<=':
          if (!(Number(rowVal) <= Number(param))) return false;
          break;
        default:
          if (rowVal !== param) return false;
      }
    }
    return true;
  }

  prepare(sql: string): Statement {
    const trimmed = sql.trim();
    const upperTrimmed = trimmed.toUpperCase();
    const self = this;

    // --- INSERT ---
    if (upperTrimmed.startsWith('INSERT')) {
      const tableMatch = trimmed.match(/INSERT\s+(?:OR\s+REPLACE\s+)?INTO\s+(\w+)/i);
      const tableName = tableMatch ? tableMatch[1] : '';
      // 从 VALUES 前面的括号中提取列名
      const beforeValues = trimmed.split(/VALUES/i)[0] || '';
      const allCols = beforeValues.match(/\(([^)]+)\)/);
      const columns = allCols ? allCols[1].split(',').map(c => c.trim().replace(/["`]/g, '')) : [];

      return {
        run(...params: unknown[]) {
          if (!self.tables.has(tableName)) self.tables.set(tableName, new Map());
          const table = self.tables.get(tableName)!;
          const row: Record<string, unknown> = {};
          for (let i = 0; i < columns.length; i++) {
            row[columns[i]] = params[i];
          }
          // 如果有 id 字段，用 id 做 key；否则用 params[0]
          const key = String(row['id'] ?? (params[0] ?? `mem_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`));
          table.set(key, row);
          return { changes: 1, lastInsertRowid: 1 };
        },
        get() { return undefined; },
        all() { return []; },
      };
    }

    // --- SELECT ---
    if (upperTrimmed.startsWith('SELECT')) {
      const tableMatch = trimmed.match(/FROM\s+(\w+)/i);
      const tableName = tableMatch ? tableMatch[1] : '';
      const conditions = this.parseWhere(trimmed);
      const orderBy = this.parseOrderBy(trimmed);
      const limit = this.parseLimit(trimmed);
      const isCount = upperTrimmed.includes('COUNT(*)');

      return {
        run() { return { changes: 0, lastInsertRowid: 0 }; },
        get(...params: unknown[]) {
          const table = self.tables.get(tableName);
          if (!table) return undefined;
          const rows = Array.from(table.values());
          const filtered = rows.filter(r => self.matchesConditions(r, conditions, params));
          if (isCount) {
            return { count: filtered.length } as unknown as Record<string, unknown>;
          }
          const sorted = self.sortRows(filtered, orderBy);
          return sorted[0];
        },
        all(...params: unknown[]) {
          const table = self.tables.get(tableName);
          if (!table) return [];
          let rows = Array.from(table.values());

          // 先过滤
          if (conditions.length > 0) {
            rows = rows.filter(r => self.matchesConditions(r, conditions, params));
          }

          // 排序
          rows = self.sortRows(rows, orderBy);

          // 限制条数
          if (limit !== null) {
            rows = rows.slice(0, limit);
          }

          // 如果查询的是 COUNT
          if (isCount) {
            return [{ count: rows.length }] as unknown as Record<string, unknown>[];
          }

          return rows;
        },
      };
    }

    // --- UPDATE ---
    if (upperTrimmed.startsWith('UPDATE')) {
      const tableMatch = trimmed.match(/UPDATE\s+(\w+)/i);
      const tableName = tableMatch ? tableMatch[1] : '';
      // 提取 SET 子句（到 WHERE 或行尾）
      let setClause = '';
      const whereIdx = trimmed.search(/\s+WHERE\s+/i);
      if (whereIdx >= 0) {
        const afterSet = trimmed.substring(trimmed.toUpperCase().indexOf('SET') + 3, whereIdx);
        setClause = afterSet;
      } else {
        const afterSet = trimmed.substring(trimmed.toUpperCase().indexOf('SET') + 3);
        setClause = afterSet;
      }

      // 按顶级逗号（不在括号内）分割 SET 赋值
      interface SetPart { column: string; hasPlaceholder: boolean; literalValue: unknown; isExpression: boolean }
      const setParts: SetPart[] = this.splitTopLevelCommas(setClause).map(s => {
        const eqIdx = s.indexOf('=');
        if (eqIdx < 0) return { column: s.trim(), hasPlaceholder: false, literalValue: undefined, isExpression: false };
        const col = s.substring(0, eqIdx).trim();
        const val = s.substring(eqIdx + 1).trim();
        if (val === '?') return { column: col, hasPlaceholder: true, literalValue: undefined, isExpression: false };
        // 字面值（数字或字符串）
        const num = Number(val);
        if (!isNaN(num) && val !== '') return { column: col, hasPlaceholder: false, literalValue: num, isExpression: false };
        const strVal = val.replace(/^['"]|['"]$/g, '');
        if (strVal !== val) return { column: col, hasPlaceholder: false, literalValue: strVal, isExpression: false };
        // 复杂表达式（函数调用等）→ 跳过
        return { column: col, hasPlaceholder: false, literalValue: undefined, isExpression: true };
      });
      const setColumnCount = setParts.filter(p => p.hasPlaceholder).length;
      const conditions = this.parseWhere(trimmed);

      return {
        run(...params: unknown[]) {
          const table = self.tables.get(tableName);
          if (!table) return { changes: 0, lastInsertRowid: 0 };
          const setParams = params.slice(0, setColumnCount);
          const whereParams = params.slice(setColumnCount);
          const rows = Array.from(table.values());
          const matched = rows.filter(r => self.matchesConditions(r, conditions, whereParams));

          for (const row of matched) {
            let si = 0;
            for (const part of setParts) {
              if (part.hasPlaceholder) {
                row[part.column] = setParams[si++];
              } else if (!part.isExpression && part.literalValue !== undefined) {
                row[part.column] = part.literalValue;
              }
              // 跳过复杂表达式（需要真实 SQL 引擎支持）
            }
            table.set(String(row['id'] ?? ''), row);
          }
          return { changes: matched.length, lastInsertRowid: 0 };
        },
        get() { return undefined; },
        all() { return []; },
      };
    }

    // --- DELETE ---
    if (upperTrimmed.startsWith('DELETE')) {
      const tableMatch = trimmed.match(/DELETE\s+FROM\s+(\w+)/i);
      const tableName = tableMatch ? tableMatch[1] : '';
      const conditions = this.parseWhere(trimmed);

      return {
        run(...params: unknown[]) {
          const table = self.tables.get(tableName);
          if (!table) return { changes: 0, lastInsertRowid: 0 };
          const rows = Array.from(table.entries());
          const toDelete: string[] = [];
          for (const [key, row] of rows) {
            if (self.matchesConditions(row, conditions, params)) {
              toDelete.push(key);
            }
          }
          for (const key of toDelete) {
            table.delete(key);
          }
          return { changes: toDelete.length, lastInsertRowid: 0 };
        },
        get() { return undefined; },
        all() { return []; },
      };
    }

    // Default no-op
    return {
      run() { return { changes: 0, lastInsertRowid: 0 }; },
      get() { return undefined; },
      all() { return []; },
    };
  }

  close(): void {
    this.tables.clear();
  }
}

// ============================================================
// 连接工厂
// ============================================================

let instance: DatabaseEngine | null = null;

export function getDatabase(dbPath?: string): DatabaseEngine {
  if (instance) return instance;

  const resolvedPath = dbPath || path.join(process.cwd(), 'data', 'loop.db');

  if (SQLiteImpl) {
    instance = new SQLiteEngine(resolvedPath);
  } else {
    console.warn('[Loop DB] better-sqlite3 not found, using in-memory engine (data will not persist)');
    instance = new MemoryEngine();
  }

  return instance;
}

export function closeDatabase(): void {
  if (instance) {
    instance.close();
    instance = null;
  }
}
