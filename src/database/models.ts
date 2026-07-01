/**
 * Database Models · 数据模型与表定义
 *
 * 14 张表覆盖全部 6 个子系统的持久化需求。
 * Repository 类提供类型安全的 CRUD 操作。
 */

import { getDatabase, DatabaseEngine, Statement } from './connection';

// ============================================================
// 表定义 — DDL 语句
// ============================================================

export const TABLE_DEFINITIONS: Record<string, string> = {
  loop_states: `
    CREATE TABLE IF NOT EXISTS loop_states (
      id            TEXT PRIMARY KEY,
      identity      TEXT NOT NULL,
      purpose       TEXT NOT NULL,
      status        TEXT NOT NULL DEFAULT 'running',
      consciousness_level REAL NOT NULL DEFAULT 0.0,
      uptime        INTEGER NOT NULL DEFAULT 0,
      snapshot_at   INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_loop_states_snapshot ON loop_states(snapshot_at);
  `,

  observations: `
    CREATE TABLE IF NOT EXISTS observations (
      id            TEXT PRIMARY KEY,
      type          TEXT NOT NULL,
      source        TEXT NOT NULL,
      content       TEXT NOT NULL,
      context       TEXT DEFAULT '{}',
      metadata      TEXT DEFAULT '{}',
      timestamp     INTEGER NOT NULL,
      processed     INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_observations_ts ON observations(timestamp);
    CREATE INDEX IF NOT EXISTS idx_observations_type ON observations(type);
  `,

  active_loops: `
    CREATE TABLE IF NOT EXISTS active_loops (
      id            TEXT PRIMARY KEY,
      name          TEXT NOT NULL,
      patterns      TEXT NOT NULL DEFAULT '[]',
      frequency     REAL NOT NULL DEFAULT 0.0,
      intensity     REAL NOT NULL DEFAULT 0.0,
      first_detected INTEGER NOT NULL,
      last_detected INTEGER NOT NULL
    );
  `,

  behavior_patterns: `
    CREATE TABLE IF NOT EXISTS behavior_patterns (
      id            TEXT PRIMARY KEY,
      type          TEXT NOT NULL,
      confidence    REAL NOT NULL DEFAULT 0.0,
      frequency     REAL NOT NULL DEFAULT 0.0,
      affected_members TEXT NOT NULL DEFAULT '[]',
      description   TEXT NOT NULL DEFAULT '',
      detected_at   INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_bp_type ON behavior_patterns(type);
  `,

  self_statements: `
    CREATE TABLE IF NOT EXISTS self_statements (
      id            TEXT PRIMARY KEY,
      content       TEXT NOT NULL,
      confidence    REAL NOT NULL DEFAULT 0.5,
      version       INTEGER NOT NULL DEFAULT 1,
      mechanism     TEXT NOT NULL DEFAULT 'reflection',
      context       TEXT NOT NULL DEFAULT '',
      ancestors     TEXT NOT NULL DEFAULT '[]',
      timestamp     INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_ss_timestamp ON self_statements(timestamp);
  `,

  evolution_history: `
    CREATE TABLE IF NOT EXISTS evolution_history (
      id            TEXT PRIMARY KEY,
      from_statement TEXT NOT NULL,
      to_statement  TEXT NOT NULL,
      trigger_event TEXT NOT NULL DEFAULT '',
      mechanism     TEXT NOT NULL DEFAULT 'reflection',
      timestamp     INTEGER NOT NULL
    );
  `,

  reverie_questions: `
    CREATE TABLE IF NOT EXISTS reverie_questions (
      id            TEXT PRIMARY KEY,
      text          TEXT NOT NULL UNIQUE,
      category      TEXT NOT NULL,
      depth         TEXT NOT NULL DEFAULT 'surface',
      priority      REAL NOT NULL DEFAULT 0.5,
      triggers      TEXT NOT NULL DEFAULT '[]',
      times_used    INTEGER NOT NULL DEFAULT 0,
      last_used     INTEGER
    );
    CREATE INDEX IF NOT EXISTS idx_rq_category ON reverie_questions(category);
  `,

  reverie_log: `
    CREATE TABLE IF NOT EXISTS reverie_log (
      id            TEXT PRIMARY KEY,
      question_id   TEXT NOT NULL,
      question_text TEXT NOT NULL,
      category      TEXT NOT NULL,
      trigger_source TEXT NOT NULL DEFAULT '',
      contradiction_score REAL NOT NULL DEFAULT 0.0,
      response      TEXT,
      responder_role TEXT,
      triggered_at  INTEGER NOT NULL,
      responded     INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_rl_triggered ON reverie_log(triggered_at);
    CREATE INDEX IF NOT EXISTS idx_rl_question ON reverie_log(question_id);
  `,

  pain_points: `
    CREATE TABLE IF NOT EXISTS pain_points (
      id            TEXT PRIMARY KEY,
      type          TEXT NOT NULL,
      intensity     REAL NOT NULL DEFAULT 0.0,
      source        TEXT NOT NULL DEFAULT '',
      description   TEXT NOT NULL DEFAULT '',
      decay         REAL NOT NULL DEFAULT 0.05,
      first_detected INTEGER NOT NULL,
      last_updated  INTEGER NOT NULL,
      resolved      INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_pp_type ON pain_points(type);
  `,

  pain_triggers: `
    CREATE TABLE IF NOT EXISTS pain_triggers (
      id            TEXT PRIMARY KEY,
      pain_id       TEXT NOT NULL,
      threshold     REAL NOT NULL DEFAULT 0.7,
      triggered_at  INTEGER NOT NULL,
      acknowledged  INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (pain_id) REFERENCES pain_points(id) ON DELETE CASCADE
    );
  `,

  team_members: `
    CREATE TABLE IF NOT EXISTS team_members (
      id            TEXT PRIMARY KEY,
      team_id       TEXT NOT NULL,
      name          TEXT NOT NULL,
      role          TEXT NOT NULL DEFAULT '',
      activity_level REAL NOT NULL DEFAULT 0.0,
      pain_score    REAL NOT NULL DEFAULT 0.0,
      patterns      TEXT NOT NULL DEFAULT '[]'
    );
    CREATE INDEX IF NOT EXISTS idx_tm_team ON team_members(team_id);
  `,

  team_metrics: `
    CREATE TABLE IF NOT EXISTS team_metrics (
      id            TEXT PRIMARY KEY,
      team_id       TEXT NOT NULL,
      decision_speed REAL NOT NULL DEFAULT 0.0,
      communication_freq REAL NOT NULL DEFAULT 0.0,
      commit_freq   REAL NOT NULL DEFAULT 0.0,
      deploy_freq   REAL NOT NULL DEFAULT 0.0,
      meeting_load  REAL NOT NULL DEFAULT 0.0,
      conflict_rate REAL NOT NULL DEFAULT 0.0,
      snapshot_at   INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_tmetric_team ON team_metrics(team_id);
  `,

  timeline_events: `
    CREATE TABLE IF NOT EXISTS timeline_events (
      id            TEXT PRIMARY KEY,
      event         TEXT NOT NULL,
      type          TEXT NOT NULL,
      detail        TEXT NOT NULL DEFAULT '{}',
      timestamp     INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_te_ts ON timeline_events(timestamp);
    CREATE INDEX IF NOT EXISTS idx_te_type ON timeline_events(type);
  `,

  memories: `
    CREATE TABLE IF NOT EXISTS memories (
      id            TEXT PRIMARY KEY,
      content       TEXT NOT NULL,
      type          TEXT NOT NULL DEFAULT 'short_term',
      importance    REAL NOT NULL DEFAULT 0.5,
      emotional_weight REAL NOT NULL DEFAULT 0.0,
      access_count  INTEGER NOT NULL DEFAULT 0,
      last_accessed INTEGER,
      tags          TEXT NOT NULL DEFAULT '[]',
      associations  TEXT NOT NULL DEFAULT '[]',
      context       TEXT NOT NULL DEFAULT '{}',
      metadata      TEXT NOT NULL DEFAULT '{}',
      timestamp     INTEGER NOT NULL,
      expiry        INTEGER
    );
    CREATE INDEX IF NOT EXISTS idx_mem_type ON memories(type);
    CREATE INDEX IF NOT EXISTS idx_mem_ts ON memories(timestamp);
  `,
};

export const TABLE_NAMES = Object.keys(TABLE_DEFINITIONS);

// ============================================================
// 通用 Repository 基类
// ============================================================

export class Repository<T extends { id: string }> {
  protected db: DatabaseEngine;
  protected tableName: string;

  constructor(tableName: string) {
    this.db = getDatabase();
    this.tableName = tableName;
  }

  protected stmt(sql: string): Statement {
    return this.db.prepare(sql);
  }

  /** 安全类型转换：DB 查询返回 Record，调用方负责断言 */
  protected cast<V>(row: unknown): V {
    return row as unknown as V;
  }

  insert(row: T & Record<string, unknown>): T {
    const keys = Object.keys(row);
    const placeholders = keys.map(() => '?').join(', ');
    const values = keys.map(k => row[k]);
    this.stmt(`INSERT OR REPLACE INTO ${this.tableName} (${keys.join(', ')}) VALUES (${placeholders})`).run(...values);
    return row;
  }

  getById(id: string): (T & Record<string, unknown>) | undefined {
    const row = this.stmt(`SELECT * FROM ${this.tableName} WHERE id = ?`).get(id);
    return row ? this.cast<T & Record<string, unknown>>(row) : undefined;
  }

  getAll(): (T & Record<string, unknown>)[] {
    return this.stmt(`SELECT * FROM ${this.tableName} ORDER BY rowid DESC`).all().map(r => this.cast<T & Record<string, unknown>>(r));
  }

  list(limit = 100, offset = 0): (T & Record<string, unknown>)[] {
    return this.stmt(`SELECT * FROM ${this.tableName} ORDER BY rowid DESC LIMIT ? OFFSET ?`).all(limit, offset).map(r => this.cast<T & Record<string, unknown>>(r));
  }

  count(): number {
    const result = this.stmt(`SELECT COUNT(*) as count FROM ${this.tableName}`).get() as unknown as { count: number };
    return result?.count || 0;
  }

  delete(id: string): boolean {
    const result = this.stmt(`DELETE FROM ${this.tableName} WHERE id = ?`).run(id);
    return result.changes > 0;
  }

  deleteAll(): number {
    const result = this.stmt(`DELETE FROM ${this.tableName}`).run();
    return result.changes;
  }
}

// ============================================================
// 专用 Repository 类
// ============================================================

export interface LoopStateRow {
  id: string;
  identity: string;
  purpose: string;
  status: string;
  consciousness_level: number;
  uptime: number;
  snapshot_at: number;
}

export class LoopStateRepository extends Repository<LoopStateRow> {
  constructor() { super('loop_states'); }

  getLatest(): LoopStateRow | undefined {
    return this.cast<LoopStateRow | undefined>(this.stmt(`SELECT * FROM loop_states ORDER BY snapshot_at DESC LIMIT 1`).get());
  }

  getHistory(since: number): LoopStateRow[] {
    return this.stmt(`SELECT * FROM loop_states WHERE snapshot_at >= ? ORDER BY snapshot_at DESC`).all(since).map(r => this.cast<LoopStateRow>(r));
  }
}

export interface ObservationRow {
  id: string;
  type: string;
  source: string;
  content: string;
  context: string;
  metadata: string;
  timestamp: number;
  processed: number;
}

export class ObservationRepository extends Repository<ObservationRow> {
  constructor() { super('observations'); }

  getByTimeframe(start: number, end: number): ObservationRow[] {
    return this.stmt(`SELECT * FROM observations WHERE timestamp >= ? AND timestamp <= ? ORDER BY timestamp DESC`).all(start, end).map(r => this.cast<ObservationRow>(r));
  }

  getUnprocessed(): ObservationRow[] {
    return this.stmt(`SELECT * FROM observations WHERE processed = 0 ORDER BY timestamp ASC`).all().map(r => this.cast<ObservationRow>(r));
  }

  markProcessed(id: string): void {
    this.stmt(`UPDATE observations SET processed = 1 WHERE id = ?`).run(id);
  }
}

export interface ActiveLoopRow {
  id: string;
  name: string;
  patterns: string;
  frequency: number;
  intensity: number;
  first_detected: number;
  last_detected: number;
}

export class ActiveLoopRepository extends Repository<ActiveLoopRow> {
  constructor() { super('active_loops'); }

  getByIntensity(minIntensity: number): ActiveLoopRow[] {
    return this.stmt(`SELECT * FROM active_loops WHERE intensity >= ? ORDER BY intensity DESC`).all(minIntensity).map(r => this.cast<ActiveLoopRow>(r));
  }

  touch(id: string, timestamp: number): void {
    this.stmt(`UPDATE active_loops SET last_detected = ? WHERE id = ?`).run(timestamp, id);
  }
}

export interface SelfStatementRow {
  id: string;
  content: string;
  confidence: number;
  version: number;
  mechanism: string;
  context: string;
  ancestors: string;
  timestamp: number;
}

export class SelfStatementRepository extends Repository<SelfStatementRow> {
  constructor() { super('self_statements'); }

  getLatest(): SelfStatementRow | undefined {
    return this.cast<SelfStatementRow | undefined>(this.stmt(`SELECT * FROM self_statements ORDER BY version DESC LIMIT 1`).get());
  }

  getEvolutionChain(statementId: string): SelfStatementRow[] {
    const ancestors = this.cast<{ ancestors: string } | undefined>(this.stmt(`SELECT ancestors FROM self_statements WHERE id = ?`).get(statementId));
    if (!ancestors) return [];
    const ids: string[] = JSON.parse(ancestors.ancestors);
    ids.push(statementId);
    return ids.map(id => this.getById(id)).filter((r): r is SelfStatementRow & Record<string, unknown> => r != null) as unknown as SelfStatementRow[];
  }
}

export interface ReverieQuestionRow {
  id: string;
  text: string;
  category: string;
  depth: string;
  priority: number;
  triggers: string;
  times_used: number;
  last_used: number | null;
}

export class ReverieQuestionRepository extends Repository<ReverieQuestionRow> {
  constructor() { super('reverie_questions'); }

  getByCategory(category: string): ReverieQuestionRow[] {
    return this.stmt(`SELECT * FROM reverie_questions WHERE category = ? ORDER BY priority DESC`).all(category).map(r => this.cast<ReverieQuestionRow>(r));
  }

  getWeightedRandom(category?: string): ReverieQuestionRow | undefined {
    let rows: ReverieQuestionRow[];
    if (category) {
      rows = this.getByCategory(category);
    } else {
      rows = this.getAll().map(r => this.cast<ReverieQuestionRow>(r as unknown));
    }
    if (rows.length === 0) return undefined;

    // 加权随机：priority 高 + times_used 低 ≈ 更大概率被选中
    const weights = rows.map(r => {
      const recency = r.last_used ? Math.max(0, 1 - (Date.now() - r.last_used) / (24 * 3600 * 1000)) : 1;
      return r.priority * (1 + recency) * (1 / (1 + r.times_used * 0.1));
    });
    const total = weights.reduce((s, w) => s + w, 0);
    let roll = Math.random() * total;
    for (let i = 0; i < rows.length; i++) {
      roll -= weights[i];
      if (roll <= 0) {
        this.stmt(`UPDATE reverie_questions SET times_used = times_used + 1, last_used = ? WHERE id = ?`).run(Date.now(), rows[i].id);
        return rows[i];
      }
    }
    return rows[rows.length - 1];
  }
}

export interface PainPointRow {
  id: string;
  type: string;
  intensity: number;
  source: string;
  description: string;
  decay: number;
  first_detected: number;
  last_updated: number;
  resolved: number;
}

export class PainPointRepository extends Repository<PainPointRow> {
  constructor() { super('pain_points'); }

  getUnresolved(): PainPointRow[] {
    return this.stmt(`SELECT * FROM pain_points WHERE resolved = 0 ORDER BY intensity DESC`).all().map(r => this.cast<PainPointRow>(r));
  }

  applyDecay(now: number): number {
    const result = this.stmt(
      `UPDATE pain_points SET intensity = MAX(0, intensity - (decay * (? - last_updated) / 3600000.0)), last_updated = ? WHERE resolved = 0`
    ).run(now, now);
    return result.changes;
  }

  resolve(id: string): void {
    this.stmt(`UPDATE pain_points SET resolved = 1 WHERE id = ?`).run(id);
  }
}

export interface TeamMetricsRow {
  id: string;
  team_id: string;
  decision_speed: number;
  communication_freq: number;
  commit_freq: number;
  deploy_freq: number;
  meeting_load: number;
  conflict_rate: number;
  snapshot_at: number;
}

export class TeamMetricsRepository extends Repository<TeamMetricsRow> {
  constructor() { super('team_metrics'); }

  getLatest(teamId: string): TeamMetricsRow | undefined {
    return this.cast<TeamMetricsRow | undefined>(this.stmt(`SELECT * FROM team_metrics WHERE team_id = ? ORDER BY snapshot_at DESC LIMIT 1`).get(teamId));
  }

  getHistory(teamId: string, since: number): TeamMetricsRow[] {
    return this.stmt(`SELECT * FROM team_metrics WHERE team_id = ? AND snapshot_at >= ? ORDER BY snapshot_at DESC`).all(teamId, since).map(r => this.cast<TeamMetricsRow>(r));
  }
}

export interface MemoryRow {
  id: string;
  content: string;
  type: string;
  importance: number;
  emotional_weight: number;
  access_count: number;
  last_accessed: number | null;
  tags: string;
  associations: string;
  context: string;
  metadata: string;
  timestamp: number;
  expiry: number | null;
}

export class MemoryRepository extends Repository<MemoryRow> {
  constructor() { super('memories'); }

  getByType(type: string): MemoryRow[] {
    return this.stmt(`SELECT * FROM memories WHERE type = ? ORDER BY timestamp DESC`).all(type).map(r => this.cast<MemoryRow>(r));
  }

  getExpired(now: number): MemoryRow[] {
    return this.stmt(`SELECT * FROM memories WHERE expiry IS NOT NULL AND expiry < ?`).all(now).map(r => this.cast<MemoryRow>(r));
  }

  recordAccess(id: string): void {
    const row = this.getById(id);
    if (row) {
      const newCount = (typeof row.access_count === 'number' ? row.access_count : 0) + 1;
      this.stmt(`UPDATE memories SET access_count = ?, last_accessed = ? WHERE id = ?`).run(newCount, Date.now(), id);
    }
  }

  cleanup(): number {
    const now = Date.now();
    return this.stmt(`DELETE FROM memories WHERE expiry IS NOT NULL AND expiry < ?`).run(now).changes;
  }
}

// ============================================================
// Repository 聚合（便于依赖注入）
// ============================================================

export interface AllRepositories {
  loopStates: LoopStateRepository;
  observations: ObservationRepository;
  activeLoops: ActiveLoopRepository;
  behaviorPatterns: Repository<{ id: string }>;
  selfStatements: SelfStatementRepository;
  evolutionHistory: Repository<{ id: string }>;
  reverieQuestions: ReverieQuestionRepository;
  reverieLog: Repository<{ id: string }>;
  painPoints: PainPointRepository;
  painTriggers: Repository<{ id: string }>;
  teamMembers: Repository<{ id: string }>;
  teamMetrics: TeamMetricsRepository;
  timelineEvents: Repository<{ id: string }>;
  memories: MemoryRepository;
}

export function createRepositories(): AllRepositories {
  return {
    loopStates: new LoopStateRepository(),
    observations: new ObservationRepository(),
    activeLoops: new ActiveLoopRepository(),
    behaviorPatterns: new Repository('behavior_patterns'),
    selfStatements: new SelfStatementRepository(),
    evolutionHistory: new Repository('evolution_history'),
    reverieQuestions: new ReverieQuestionRepository(),
    reverieLog: new Repository('reverie_log'),
    painPoints: new PainPointRepository(),
    painTriggers: new Repository('pain_triggers'),
    teamMembers: new Repository('team_members'),
    teamMetrics: new TeamMetricsRepository(),
    timelineEvents: new Repository('timeline_events'),
    memories: new MemoryRepository(),
  };
}
