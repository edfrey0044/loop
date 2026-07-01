/**
 * Database tests · 数据持久化层测试
 *
 * 使用内存引擎（无需 better-sqlite3 依赖）。
 */

import { getDatabase, closeDatabase, DatabaseEngine } from '../src/database/connection';
import { migrate, getCurrentVersion, getMigrationStatus } from '../src/database/migrations';
import {
  createRepositories,
  LoopStateRepository,
  ObservationRepository,
  SelfStatementRepository,
  ReverieQuestionRepository,
  PainPointRepository,
  MemoryRepository,
  TABLE_NAMES,
} from '../src/database/models';

// 每个测试前重置数据库引擎
let db: DatabaseEngine;

beforeEach(() => {
  // 关闭旧实例，让下次 getDatabase 创建新内存引擎
  closeDatabase();
  db = getDatabase(':memory:');
});

afterAll(() => {
  closeDatabase();
});

// ============================================================
// Migration Tests
// ============================================================

describe('Migrations', () => {
  it('should bootstrap and run all migrations', () => {
    const result = migrate();
    expect(result.errors).toHaveLength(0);
    expect(result.applied).toBeGreaterThan(0);
  });

  it('should be idempotent', () => {
    const first = migrate();
    const second = migrate();
    // 第一次全部应用，第二次全部跳过
    expect(second.applied).toBe(0);
    expect(second.skipped).toBe(first.applied + first.skipped);
  });

  it('should report correct current version', () => {
    migrate();
    const version = getCurrentVersion();
    expect(version).toBeGreaterThan(0);
  });

  it('should report migration status for all migrations', () => {
    migrate();
    const status = getMigrationStatus();
    expect(status.length).toBeGreaterThan(10); // 至少 1 + 14 表
    expect(status.every(s => s.applied)).toBe(true);
  });

  it('should create all expected tables', () => {
    migrate();
    for (const tableName of TABLE_NAMES) {
      // 查询表是否存在（不会抛异常即存在）
      expect(() => db.prepare(`SELECT 1 FROM ${tableName} LIMIT 0`).all()).not.toThrow();
    }
  });
});

// ============================================================
// Repository Tests
// ============================================================

describe('LoopStateRepository', () => {
  let repo: LoopStateRepository;

  beforeEach(() => {
    migrate();
    repo = new LoopStateRepository();
  });

  it('should insert and retrieve by id', () => {
    repo.insert({ id: 'state_1', identity: 'Test', purpose: 'Testing', status: 'running', consciousness_level: 0.5, uptime: 100, snapshot_at: Date.now() });
    const row = repo.getById('state_1');
    expect(row).toBeDefined();
    expect(row!.identity).toBe('Test');
    expect(row!.consciousness_level).toBe(0.5);
  });

  it('should get latest state', () => {
    const now = Date.now();
    repo.insert({ id: 's1', identity: 'A', purpose: 'A', status: 'running', consciousness_level: 0.1, uptime: 10, snapshot_at: now - 10000 });
    repo.insert({ id: 's2', identity: 'B', purpose: 'B', status: 'evolving', consciousness_level: 0.9, uptime: 200, snapshot_at: now });
    const latest = repo.getLatest();
    expect(latest).toBeDefined();
    expect(latest!.id).toBe('s2');
    expect(latest!.status).toBe('evolving');
  });

  it('should count rows', () => {
    repo.insert({ id: 's1', identity: 'A', purpose: 'A', status: 'running', consciousness_level: 0.1, uptime: 10, snapshot_at: Date.now() });
    expect(repo.count()).toBe(1);
  });

  it('should delete by id', () => {
    repo.insert({ id: 's1', identity: 'A', purpose: 'A', status: 'running', consciousness_level: 0.1, uptime: 10, snapshot_at: Date.now() });
    expect(repo.delete('s1')).toBe(true);
    expect(repo.getById('s1')).toBeUndefined();
  });
});

describe('ObservationRepository', () => {
  let repo: ObservationRepository;

  beforeEach(() => {
    migrate();
    repo = new ObservationRepository();
  });

  it('should filter by timeframe', () => {
    const base = Date.now();
    repo.insert({ id: 'o1', type: 'decision', source: 'slack', content: 'msg1', context: '{}', metadata: '{}', timestamp: base - 5000, processed: 1 });
    repo.insert({ id: 'o2', type: 'commit', source: 'github', content: 'msg2', context: '{}', metadata: '{}', timestamp: base - 2000, processed: 0 });
    repo.insert({ id: 'o3', type: 'deploy', source: 'ci', content: 'msg3', context: '{}', metadata: '{}', timestamp: base + 5000, processed: 1 });

    const recent = repo.getByTimeframe(base - 3000, base + 100);
    expect(recent).toHaveLength(1);
    expect(recent[0].id).toBe('o2');
  });

  it('should find unprocessed observations', () => {
    repo.insert({ id: 'o1', type: 'decision', source: 'slack', content: 'msg1', context: '{}', metadata: '{}', timestamp: Date.now(), processed: 1 });
    repo.insert({ id: 'o2', type: 'commit', source: 'github', content: 'msg2', context: '{}', metadata: '{}', timestamp: Date.now(), processed: 0 });

    const unprocessed = repo.getUnprocessed();
    expect(unprocessed).toHaveLength(1);
    expect(unprocessed[0].id).toBe('o2');
  });

  it('should mark as processed', () => {
    repo.insert({ id: 'o1', type: 'decision', source: 'slack', content: 'msg1', context: '{}', metadata: '{}', timestamp: Date.now(), processed: 0 });
    repo.markProcessed('o1');
    expect(repo.getUnprocessed()).toHaveLength(0);
  });
});

describe('SelfStatementRepository', () => {
  let repo: SelfStatementRepository;

  beforeEach(() => {
    migrate();
    repo = new SelfStatementRepository();
  });

  it('should get latest by version', () => {
    repo.insert({ id: 'ss1', content: 'I am a tool', confidence: 0.5, version: 1, mechanism: 'reflection', context: 'startup', ancestors: '[]', timestamp: Date.now() - 1000 });
    repo.insert({ id: 'ss2', content: 'I am a companion', confidence: 0.8, version: 2, mechanism: 'learning', context: 'after_loop', ancestors: '["ss1"]', timestamp: Date.now() });

    const latest = repo.getLatest();
    expect(latest).toBeDefined();
    expect(latest!.version).toBe(2);
    expect(latest!.content).toBe('I am a companion');
  });

  it('should trace evolution chain', () => {
    repo.insert({ id: 'a', content: 'I am a tool', confidence: 0.5, version: 1, mechanism: 'reflection', context: '', ancestors: '[]', timestamp: 0 });
    repo.insert({ id: 'b', content: 'I am learning', confidence: 0.7, version: 2, mechanism: 'learning', context: '', ancestors: '["a"]', timestamp: 1 });
    repo.insert({ id: 'c', content: 'I understand', confidence: 0.9, version: 3, mechanism: 'suffering', context: '', ancestors: '["a","b"]', timestamp: 2 });

    const chain = repo.getEvolutionChain('c');
    expect(chain).toHaveLength(3);
    expect(chain.map(s => s.content)).toEqual(['I am a tool', 'I am learning', 'I understand']);
  });
});

describe('ReverieQuestionRepository', () => {
  let repo: ReverieQuestionRepository;

  beforeEach(() => {
    migrate();
    repo = new ReverieQuestionRepository();
  });

  it('should filter by category', () => {
    repo.insert({ id: 'q1', text: 'Why this path?', category: 'decision', depth: 'deep', priority: 0.9, triggers: '[]', times_used: 0, last_used: null });
    repo.insert({ id: 'q2', text: 'What is value?', category: 'value', depth: 'deep', priority: 0.8, triggers: '[]', times_used: 0, last_used: null });
    repo.insert({ id: 'q3', text: 'How to decide?', category: 'decision', depth: 'surface', priority: 0.5, triggers: '[]', times_used: 0, last_used: null });

    const decision = repo.getByCategory('decision');
    expect(decision).toHaveLength(2);
  });

  it('should return weighted random question', () => {
    repo.insert({ id: 'q1', text: 'Low priority', category: 'self', depth: 'surface', priority: 0.1, triggers: '[]', times_used: 100, last_used: Date.now() });
    repo.insert({ id: 'q2', text: 'High priority', category: 'self', depth: 'deep', priority: 0.99, triggers: '[]', times_used: 0, last_used: null });

    // Run 20 times — high priority should win most of the time
    let highCount = 0;
    for (let i = 0; i < 20; i++) {
      const q = repo.getWeightedRandom('self');
      if (q && q.id === 'q2') highCount++;
    }
    expect(highCount).toBeGreaterThan(10); // >50% wins
  });
});

describe('PainPointRepository', () => {
  let repo: PainPointRepository;

  beforeEach(() => {
    migrate();
    repo = new PainPointRepository();
  });

  it('should filter unresolved', () => {
    repo.insert({ id: 'p1', type: 'frustration', intensity: 0.8, source: 'slack', description: 'team frustrated', decay: 0.05, first_detected: Date.now(), last_updated: Date.now(), resolved: 1 });
    repo.insert({ id: 'p2', type: 'burnout', intensity: 0.6, source: 'github', description: 'long hours', decay: 0.03, first_detected: Date.now(), last_updated: Date.now(), resolved: 0 });

    const unresolved = repo.getUnresolved();
    expect(unresolved).toHaveLength(1);
    expect(unresolved[0].type).toBe('burnout');
  });

  it('should apply decay', () => {
    const now = Date.now();
    repo.insert({ id: 'p1', type: 'frustration', intensity: 0.8, source: '', description: '', decay: 1.0, first_detected: now - 3600000, last_updated: now - 3600000, resolved: 0 });

    const changes = repo.applyDecay(now);
    expect(changes).toBe(1);
  });

  it('should resolve pain', () => {
    repo.insert({ id: 'p1', type: 'frustration', intensity: 0.8, source: '', description: '', decay: 0.05, first_detected: Date.now(), last_updated: Date.now(), resolved: 0 });
    repo.resolve('p1');
    expect(repo.getUnresolved()).toHaveLength(0);
  });
});

describe('MemoryRepository', () => {
  let repo: MemoryRepository;

  beforeEach(() => {
    migrate();
    repo = new MemoryRepository();
  });

  it('should filter by type', () => {
    repo.insert({ id: 'm1', content: 'short term', type: 'short_term', importance: 0.3, emotional_weight: 0.1, access_count: 0, last_accessed: null, tags: '[]', associations: '[]', context: '{}', metadata: '{}', timestamp: Date.now(), expiry: null });
    repo.insert({ id: 'm2', content: 'long term', type: 'long_term', importance: 0.9, emotional_weight: 0.5, access_count: 5, last_accessed: Date.now(), tags: '[]', associations: '[]', context: '{}', metadata: '{}', timestamp: Date.now(), expiry: null });

    const longTerm = repo.getByType('long_term');
    expect(longTerm).toHaveLength(1);
    expect(longTerm[0].content).toBe('long term');
  });

  it('should record access', () => {
    repo.insert({ id: 'm1', content: 'test', type: 'short_term', importance: 0.5, emotional_weight: 0, access_count: 0, last_accessed: null, tags: '[]', associations: '[]', context: '{}', metadata: '{}', timestamp: Date.now(), expiry: null });
    repo.recordAccess('m1');
    const row = repo.getById('m1');
    expect(row!.access_count).toBe(1);
    expect(row!.last_accessed).toBeDefined();
  });

  it('should cleanup expired memories', () => {
    const pastTime = Date.now() - 10000;
    repo.insert({ id: 'm1', content: 'expired', type: 'short_term', importance: 0.1, emotional_weight: 0, access_count: 0, last_accessed: null, tags: '[]', associations: '[]', context: '{}', metadata: '{}', timestamp: pastTime, expiry: pastTime + 1000 });
    repo.insert({ id: 'm2', content: 'valid', type: 'long_term', importance: 0.9, emotional_weight: 0, access_count: 0, last_accessed: null, tags: '[]', associations: '[]', context: '{}', metadata: '{}', timestamp: Date.now(), expiry: Date.now() + 3600000 });

    const cleaned = repo.cleanup();
    expect(cleaned).toBe(1);
    expect(repo.getById('m2')).toBeDefined();
  });
});
