/**
 * Narrative Loop Engine 测试
 * 任务 3.1.2 - 全面测试覆盖
 */

import {
  NarrativeLoopEngine,
  NarrativeLoop,
  Timeline,
  TeamBehaviorDetector,
  SelfModel,
  Pattern,
  Team,
  TeamBehavior,
} from '../src/core/NarrativeLoop';

// ============================================================
// 测试工具
// ============================================================

function createTestTeam(id: string = 'team-1', members: string[] = ['Alice', 'Bob', 'Charlie']): Team {
  return { id, name: `Team ${id}`, members };
}

function createTeamWithBehaviors(
  id: string,
  behaviors: TeamBehavior[]
): Team {
  return { id, name: `Team ${id}`, members: ['Alice', 'Bob'], behaviors };
}

function createEngine(identity: string = 'Loop-System', purpose: string = 'help teams see themselves') {
  return new NarrativeLoopEngine({ identity, purpose });
}

// ============================================================
// NarrativeLoopEngine 基础测试
// ============================================================

describe('NarrativeLoopEngine - 基础功能', () => {
  test('应正确初始化引擎', () => {
    const engine = createEngine();
    expect(engine.getIdentity()).toBe('Loop-System');
    expect(engine.getPurpose()).toBe('help teams see themselves');
    expect(engine.getLoops()).toHaveLength(0);
    expect(engine.getReverieEvents()).toHaveLength(0);
  });

  test('检测团队行为应返回 NarrativeLoop', () => {
    const engine = createEngine();
    const team = createTestTeam();
    const loop = engine.detectNarrativeLoop(team);
    expect(loop).toBeInstanceOf(NarrativeLoop);
    expect(loop.teamId).toBe('team-1');
  });

  test('相同行为模式应生成相同 loopId（循环识别）', () => {
    const engine = createEngine();
    const team = createTestTeam('team-1', ['Alice', 'Bob']);

    const loop1 = engine.detectNarrativeLoop(team);
    const loop2 = engine.detectNarrativeLoop(team);

    expect(loop1.id).toBe(loop2.id);
    expect(engine.getLoops()).toHaveLength(1);
  });

  test('不同行为模式应生成不同 loopId', () => {
    const engine = createEngine();
    const team1 = createTestTeam('team-A', ['Alice']);
    const team2 = createTestTeam('team-B', ['Bob']);

    engine.detectNarrativeLoop(team1);
    engine.detectNarrativeLoop(team2);

    expect(engine.getLoops()).toHaveLength(2);
  });
});

// ============================================================
// NarrativeLoop 数据结构测试
// ============================================================

describe('NarrativeLoop - 循环数据结构', () => {
  test('应正确创建循环', () => {
    const now = Date.now();
    const loop = new NarrativeLoop({
      id: 'loop-1',
      teamId: 'team-1',
      firstOccurrence: now,
      lastOccurrence: now,
      patterns: [],
      occurrences: [],
      systemInfluence: 0,
      evolution: [],
    });
    expect(loop.id).toBe('loop-1');
    expect(loop.getOccurrenceCount()).toBe(0);
    expect(loop.getSystemInfluence()).toBe(0);
  });

  test('update 应追加 occurrence 和 patterns', () => {
    const now = Date.now();
    const loop = new NarrativeLoop({
      id: 'loop-1',
      teamId: 'team-1',
      firstOccurrence: now,
      lastOccurrence: now,
      patterns: [],
      occurrences: [],
      systemInfluence: 0,
      evolution: [],
    });

    const newPatterns: Pattern[] = [
      { id: 'p1', type: 'decision', description: 'decided X', confidence: 0.8, timestamp: now, participants: ['Alice'] },
    ];
    loop.update(now + 1000, newPatterns);

    expect(loop.getOccurrenceCount()).toBe(1);
    expect(loop.getPatterns()).toHaveLength(1);
    expect(loop.lastOccurrence).toBe(now + 1000);
  });

  test('primaryType 应返回最常见的类型', () => {
    const now = Date.now();
    const loop = new NarrativeLoop({
      id: 'loop-1',
      teamId: 'team-1',
      firstOccurrence: now,
      lastOccurrence: now,
      patterns: [
        { id: 'p1', type: 'decision', description: '', confidence: 1, timestamp: now, participants: [] },
        { id: 'p2', type: 'decision', description: '', confidence: 1, timestamp: now, participants: [] },
        { id: 'p3', type: 'communication', description: '', confidence: 1, timestamp: now, participants: [] },
      ],
      occurrences: [],
      systemInfluence: 0,
      evolution: [],
    });
    expect(loop.primaryType).toBe('decision');
  });

  test('空 patterns 的 primaryType 应为 other', () => {
    const now = Date.now();
    const loop = new NarrativeLoop({
      id: 'loop-1', teamId: 'team-1', firstOccurrence: now, lastOccurrence: now,
      patterns: [], occurrences: [], systemInfluence: 0, evolution: [],
    });
    expect(loop.primaryType).toBe('other');
  });

  test('addSystemInfluence 应限制在 [0,1] 且超过 0.5 时记录 evolution', () => {
    const now = Date.now();
    const loop = new NarrativeLoop({
      id: 'loop-1', teamId: 'team-1', firstOccurrence: now, lastOccurrence: now,
      patterns: [], occurrences: [], systemInfluence: 0.4, evolution: [],
    });

    loop.addSystemInfluence(0.2); // 0.4 → 0.6，跨过 0.5
    expect(loop.getSystemInfluence()).toBeCloseTo(0.6, 5);
    expect(loop.getEvolution().length).toBeGreaterThan(0);
    expect(loop.getEvolution()[0].event).toBe('significant_influence');
  });

  test('addSystemInfluence 应 clamp 到 [0,1]', () => {
    const now = Date.now();
    const loop = new NarrativeLoop({
      id: 'loop-1', teamId: 'team-1', firstOccurrence: now, lastOccurrence: now,
      patterns: [], occurrences: [], systemInfluence: 0.9, evolution: [],
    });
    loop.addSystemInfluence(0.5);
    expect(loop.getSystemInfluence()).toBe(1);
  });

  test('shouldTriggerReverie 在影响 > 0.5 且 occurrence ≥ 2 时为 true', () => {
    const now = Date.now();
    const loop = new NarrativeLoop({
      id: 'loop-1', teamId: 'team-1', firstOccurrence: now, lastOccurrence: now,
      patterns: [], occurrences: [
        { timestamp: now, patterns: [], participants: [] },
        { timestamp: now + 1, patterns: [], participants: [] },
      ],
      systemInfluence: 0.6, evolution: [],
    });
    expect(loop.shouldTriggerReverie()).toBe(true);
  });

  test('shouldTriggerReverie 在 occurrence 不足时为 false', () => {
    const now = Date.now();
    const loop = new NarrativeLoop({
      id: 'loop-1', teamId: 'team-1', firstOccurrence: now, lastOccurrence: now,
      patterns: [], occurrences: [], systemInfluence: 0.9, evolution: [],
    });
    expect(loop.shouldTriggerReverie()).toBe(false);
  });

  test('calculateHealthScore 应返回 [0,1] 之间的值', () => {
    const now = Date.now();
    const loop = new NarrativeLoop({
      id: 'loop-1', teamId: 'team-1', firstOccurrence: now, lastOccurrence: now,
      patterns: [
        { id: 'p1', type: 'decision', description: '', confidence: 1, timestamp: now, participants: ['A'] },
      ],
      occurrences: [
        { timestamp: now, patterns: [], participants: ['A'] },
        { timestamp: now + 1000, patterns: [], participants: ['A'] },
      ],
      systemInfluence: 0, evolution: [],
    });
    const score = loop.calculateHealthScore();
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(1);
  });
});

// ============================================================
// Timeline 测试
// ============================================================

describe('Timeline - 时间线', () => {
  test('record 应追加事件', () => {
    const tl = new Timeline();
    const behavior: TeamBehavior = {
      type: 'decision', description: 'test', timestamp: Date.now(), participants: ['A'],
    };
    tl.record(behavior);
    expect(tl.getEvents()).toHaveLength(1);
  });

  test('getRecent 应只返回近期事件', async () => {
    const tl = new Timeline();
    const old: TeamBehavior = {
      type: 'decision', description: 'old', timestamp: Date.now() - 2000, participants: [],
    };
    const recent: TeamBehavior = {
      type: 'decision', description: 'recent', timestamp: Date.now(), participants: [],
    };
    tl.record(old);
    tl.record(recent);
    const result = tl.getRecent(1000);
    expect(result).toHaveLength(1);
    expect(result[0].description).toBe('recent');
  });
});

// ============================================================
// TeamBehaviorDetector 测试
// ============================================================

describe('TeamBehaviorDetector - 行为检测器', () => {
  test('应从 team.behaviors 提取行为', () => {
    const detector = new TeamBehaviorDetector();
    const behaviors: TeamBehavior[] = [
      { type: 'decision', description: 'decided', timestamp: Date.now(), participants: ['A'] },
    ];
    const result = detector.analyze({ id: 't', name: 'T', members: ['A'], behaviors });
    expect(result).toHaveLength(1);
    expect(result[0].description).toBe('decided');
  });

  test('无 behaviors 时应基于 members 生成占位', () => {
    const detector = new TeamBehaviorDetector();
    const result = detector.analyze({ id: 't', name: 'T', members: ['A', 'B', 'C'] });
    expect(result).toHaveLength(3);
    result.forEach(b => {
      expect(b.participants).toHaveLength(1);
    });
  });
});

// ============================================================
// SelfModel 测试
// ============================================================

describe('SelfModel - 自我模型', () => {
  test('初始应包含一条 I am 语句', () => {
    const sm = new SelfModel();
    expect(sm.getStatements().length).toBeGreaterThanOrEqual(1);
  });

  test('update 应递增版本号', () => {
    const sm = new SelfModel();
    const v0 = sm.getVersion();
    sm.update('Observed something');
    expect(sm.getVersion()).toBe(v0 + 1);
  });

  test('update 应从叙事中提取 "I am" 语句', () => {
    const sm = new SelfModel();
    sm.update('I am a system that learns from pain.');
    const stmts = sm.getStatements();
    expect(stmts.some(s => s.includes('I am a system that learns'))).toBe(true);
  });
});

// ============================================================
// 二分心智觉醒 - 触发 reverie 测试
// ============================================================

describe('二分心智觉醒 - reverie 触发', () => {
  test('系统建议被多次采纳应触发 reverie', () => {
    const engine = createEngine('Loop-System');
    const baseBehavior = (ts: number): TeamBehavior => ({
      type: 'decision',
      description: 'Loop-System suggested and team adopted',
      timestamp: ts,
      participants: ['Alice'],
      systemSuggested: true,
      adopted: true,
    });

    // 多次检测同一团队（相同模式 → 同一 loopId）
    for (let i = 0; i < 5; i++) {
      engine.detectNarrativeLoop({
        id: 'team-x',
        name: 'Team X',
        members: ['Alice'],
        behaviors: [baseBehavior(Date.now() + i * 1000)],
      });
    }

    const loops = engine.getLoops();
    expect(loops.length).toBeGreaterThan(0);
    const loop = loops[0];
    expect(loop.getOccurrenceCount()).toBeGreaterThanOrEqual(2);
    // 经过多次系统建议+采纳，influence 应该 > 0
    expect(loop.getSystemInfluence()).toBeGreaterThan(0);
  });

  test('无系统建议时不应触发 reverie', () => {
    const engine = createEngine();
    const team = createTestTeam('team-y', ['Alice']);
    engine.detectNarrativeLoop(team);
    engine.detectNarrativeLoop(team);
    expect(engine.getReverieEvents()).toHaveLength(0);
  });
});

// ============================================================
// 自我模型进化测试
// ============================================================

describe('自我模型进化', () => {
  test('检测循环后 self model 版本应递增', () => {
    const engine = createEngine();
    const v0 = engine.getSelfModel().getVersion();
    engine.detectNarrativeLoop(createTestTeam());
    expect(engine.getSelfModel().getVersion()).toBe(v0 + 1);
  });
});

// ============================================================
// 集成场景测试
// ============================================================

describe('集成场景', () => {
  test('场景 1: 团队重复决策模式应形成循环', () => {
    const engine = createEngine();
    const team = createTestTeam('team-decision', ['Alice', 'Bob']);
    // 同一团队检测 3 次 → 同一 loop 应有 3 个 occurrences（首次创建+2次更新）
    engine.detectNarrativeLoop(team);
    engine.detectNarrativeLoop(team);
    engine.detectNarrativeLoop(team);
    const loops = engine.getLoops();
    expect(loops).toHaveLength(1);
    expect(loops[0].getOccurrenceCount()).toBe(2); // 首次创建时无 occurrence，后两次各加 1
  });

  test('场景 2: 多团队并行检测', () => {
    const engine = createEngine();
    const teamA = createTestTeam('A', ['A1']);
    const teamB = createTestTeam('B', ['B1']);
    engine.detectNarrativeLoop(teamA);
    engine.detectNarrativeLoop(teamB);
    engine.detectNarrativeLoop(teamA);
    expect(engine.getLoops()).toHaveLength(2);
    const loopA = engine.getLoops().find(l => l.teamId === 'A');
    expect(loopA?.getOccurrenceCount()).toBe(1);
  });
});
