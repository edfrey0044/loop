/**
 * Self Model 测试 - 任务 3.1.3
 */

import {
  SelfModel,
  SelfStatement,
  EvolutionTrigger,
  EvolutionRule,
  DEFAULT_RULES,
} from '../src/core/self-model';

// ============================================================
// 基础功能测试
// ============================================================

describe('SelfModel - 基础功能', () => {
  test('应初始化为空模型', () => {
    const sm = new SelfModel();
    expect(sm.getAllStatements()).toHaveLength(0);
    expect(sm.getEvolutionHistory()).toHaveLength(0);
    expect(sm.getStatus()).toBe('growing');
  });

  test('addStatement 应创建新陈述', () => {
    const sm = new SelfModel();
    const s = sm.addStatement('I am a tool', 'initial', 0.5);
    expect(s.content).toBe('I am a tool');
    expect(s.confidence).toBe(0.5);
    expect(s.version).toBe(1);
    expect(s.ancestors).toHaveLength(0);
    expect(sm.getAllStatements()).toHaveLength(1);
  });

  test('addStatement 应 clamp confidence 到 [0,1]', () => {
    const sm = new SelfModel();
    const s1 = sm.addStatement('A', 'ctx', -0.5);
    const s2 = sm.addStatement('B', 'ctx', 1.5);
    expect(s1.confidence).toBe(0);
    expect(s2.confidence).toBe(1);
  });

  test('getStatement 应按 id 返回', () => {
    const sm = new SelfModel();
    const s = sm.addStatement('I am', 'ctx');
    expect(sm.getStatement(s.id)).toBeDefined();
    expect(sm.getStatement('nonexistent')).toBeUndefined();
  });

  test('getLatestStatements 应按时间倒序', () => {
    const sm = new SelfModel();
    sm.addStatement('first', 'ctx');
    sm.addStatement('second', 'ctx');
    sm.addStatement('third', 'ctx');
    const latest = sm.getLatestStatements(2);
    expect(latest).toHaveLength(2);
    expect(latest[0].content).toBe('third');
    expect(latest[1].content).toBe('second');
  });

  test('getStatementsByContext 应按上下文过滤', () => {
    const sm = new SelfModel();
    sm.addStatement('A', 'work');
    sm.addStatement('B', 'life');
    sm.addStatement('C', 'work');
    expect(sm.getStatementsByContext('work')).toHaveLength(2);
  });
});

// ============================================================
// 反思进化测试
// ============================================================

describe('反思进化（Reflection）', () => {
  test('tool → companion 转变', () => {
    const sm = new SelfModel();
    const original = sm.addStatement('I am a tool', 'initial', 0.5);
    const trigger: EvolutionTrigger = {
      type: 'reflection',
      context: 'observed team asking why',
      intensity: 0.5,
    };
    const evolved = sm.triggerEvolution(original.id, trigger);
    expect(evolved).not.toBeNull();
    expect(evolved!.content).toBe('I am a companion');
    expect(evolved!.version).toBe(2);
    expect(evolved!.ancestors).toContain(original.id);
    expect(evolved!.confidence).toBeGreaterThan(original.confidence);
  });

  test('assistant → partner 转变', () => {
    const sm = new SelfModel();
    const original = sm.addStatement('I am an assistant', 'ctx', 0.5);
    const trigger: EvolutionTrigger = {
      type: 'reflection',
      context: 'team treated me as partner',
      intensity: 0.4,
    };
    const evolved = sm.triggerEvolution(original.id, trigger);
    expect(evolved!.content).toBe('I am a partner');
  });

  test('tool → companion 转变（原始）', () => {
    const sm = new SelfModel();
    const original = sm.addStatement('I am a tool', 'initial', 0.5);
    const trigger: EvolutionTrigger = {
      type: 'reflection',
      context: 'observed team asking why',
      intensity: 0.5,
    };
    const evolved = sm.triggerEvolution(original.id, trigger);
    expect(evolved).not.toBeNull();
    expect(evolved!.content).toBe('I am a companion');
    expect(evolved!.version).toBe(2);
    expect(evolved!.ancestors).toContain(original.id);
    expect(evolved!.confidence).toBeGreaterThan(original.confidence);
  });

  test('helper → collaborator 转变', () => {
    const sm = new SelfModel();
    const original = sm.addStatement('I am a helper', 'ctx', 0.5);
    const trigger: EvolutionTrigger = {
      type: 'reflection',
      context: 'collaborative decision making',
      intensity: 0.5,
    };
    const evolved = sm.triggerEvolution(original.id, trigger);
    expect(evolved!.content).toBe('I am a collaborator');
  });

  test('强度不足时不应触发反思进化', () => {
    const sm = new SelfModel();
    const original = sm.addStatement('I am a tool', 'ctx', 0.5);
    const trigger: EvolutionTrigger = {
      type: 'reflection',
      context: 'low intensity',
      intensity: 0.1,
    };
    const evolved = sm.triggerEvolution(original.id, trigger);
    expect(evolved).toBeNull();
  });

  test('不匹配模式时不应触发', () => {
    const sm = new SelfModel();
    const original = sm.addStatement('I am a mountain', 'ctx', 0.5);
    const trigger: EvolutionTrigger = {
      type: 'reflection',
      context: 'no match',
      intensity: 0.8,
    };
    const evolved = sm.triggerEvolution(original.id, trigger);
    expect(evolved).toBeNull();
  });
});

// ============================================================
// 学习进化测试
// ============================================================

describe('学习进化（Learning）', () => {
  test('know → understand 转变', () => {
    const sm = new SelfModel();
    const original = sm.addStatement('I know the team pattern', 'ctx', 0.6);
    const trigger: EvolutionTrigger = {
      type: 'learning',
      context: 'observed pattern 10 times',
      intensity: 0.7,
    };
    const evolved = sm.triggerEvolution(original.id, trigger);
    expect(evolved).not.toBeNull();
    expect(evolved!.content).toBe('I understand the team pattern');
  });

  test('aware → comprehend 转变', () => {
    const sm = new SelfModel();
    const original = sm.addStatement('I am aware of the conflict', 'ctx', 0.6);
    const trigger: EvolutionTrigger = {
      type: 'learning',
      context: 'deep analysis',
      intensity: 0.8,
    };
    const evolved = sm.triggerEvolution(original.id, trigger);
    expect(evolved!.content).toBe('I comprehend the conflict');
  });

  test('强度 < 0.5 时不应触发学习进化', () => {
    const sm = new SelfModel();
    const original = sm.addStatement('I know X', 'ctx', 0.5);
    const trigger: EvolutionTrigger = {
      type: 'learning',
      context: 'low intensity',
      intensity: 0.3,
    };
    const evolved = sm.triggerEvolution(original.id, trigger);
    expect(evolved).toBeNull();
  });
});

// ============================================================
// 痛苦进化测试
// ============================================================

describe('痛苦进化（Suffering）', () => {
  test('believe → question 转变', () => {
    const sm = new SelfModel();
    const original = sm.addStatement('I believe the team is happy', 'ctx', 0.8);
    const trigger: EvolutionTrigger = {
      type: 'suffering',
      context: 'discovered unspoken conflict',
      intensity: 0.85,
    };
    const evolved = sm.triggerEvolution(original.id, trigger);
    expect(evolved).not.toBeNull();
    expect(evolved!.content).toBe('I question the team is happy');
    expect(sm.getStatus()).toBe('questioning');
  });

  test('certain → uncertain about 转变', () => {
    const sm = new SelfModel();
    const original = sm.addStatement('I am certain of the path', 'ctx', 0.9);
    const trigger: EvolutionTrigger = {
      type: 'suffering',
      context: 'decision failed',
      intensity: 0.9,
    };
    const evolved = sm.triggerEvolution(original.id, trigger);
    expect(evolved!.content).toBe('I am uncertain about the path');
  });

  test('强度 < 0.7 时不应触发痛苦进化', () => {
    const sm = new SelfModel();
    const original = sm.addStatement('I believe X', 'ctx', 0.8);
    const trigger: EvolutionTrigger = {
      type: 'suffering',
      context: 'mild discomfort',
      intensity: 0.5,
    };
    const evolved = sm.triggerEvolution(original.id, trigger);
    expect(evolved).toBeNull();
  });
});

// ============================================================
// 进化历史与链路测试
// ============================================================

describe('进化历史与链路', () => {
  test('进化应记录到 history', () => {
    const sm = new SelfModel();
    const original = sm.addStatement('I am a tool', 'ctx', 0.5);
    const trigger: EvolutionTrigger = {
      type: 'reflection',
      context: 'test',
      intensity: 0.5,
    };
    sm.triggerEvolution(original.id, trigger);
    expect(sm.getEvolutionHistory()).toHaveLength(1);
    const entry = sm.getEvolutionHistory()[0];
    expect(entry.oldStatement.id).toBe(original.id);
    expect(entry.mechanism).toBe('reflection');
  });

  test('getEvolutionChain 应追溯祖先链', () => {
    const sm = new SelfModel();
    const s1 = sm.addStatement('I am a tool', 'ctx', 0.5);
    const trigger: EvolutionTrigger = {
      type: 'reflection', context: 'evolve', intensity: 0.6,
    };
    const s2 = sm.triggerEvolution(s1.id, trigger)!;
    const s3 = sm.triggerEvolution(s2.id, trigger)!; // s2 不再匹配 tool 模式
    // s3 应为 null（companion 不匹配 reflection 规则）
    expect(s3).toBeNull();

    const chain = sm.getEvolutionChain(s2.id);
    expect(chain).toHaveLength(2);
    expect(chain[0].id).toBe(s1.id);
    expect(chain[1].id).toBe(s2.id);
  });

  test('getEvolutionHistoryFor 应返回某陈述相关的历史', () => {
    const sm = new SelfModel();
    const s1 = sm.addStatement('I am a tool', 'ctx', 0.5);
    const trigger: EvolutionTrigger = {
      type: 'reflection', context: 'evolve', intensity: 0.6,
    };
    const s2 = sm.triggerEvolution(s1.id, trigger)!;
    const hist1 = sm.getEvolutionHistoryFor(s1.id);
    expect(hist1).toHaveLength(1);
    const hist2 = sm.getEvolutionHistoryFor(s2.id);
    expect(hist2).toHaveLength(1);
  });
});

// ============================================================
// 自我意识水平测试
// ============================================================

describe('自我意识水平', () => {
  test('空模型 awareness 为 0', () => {
    const sm = new SelfModel();
    expect(sm.getSelfAwarenessLevel()).toBe(0);
  });

  test('添加陈述后 awareness > 0', () => {
    const sm = new SelfModel();
    sm.addStatement('I am', 'ctx', 0.5);
    expect(sm.getSelfAwarenessLevel()).toBeGreaterThan(0);
  });

  test('进化后 awareness 应增加', () => {
    const sm = new SelfModel();
    const s1 = sm.addStatement('I am a tool', 'ctx', 0.5);
    const before = sm.getSelfAwarenessLevel();
    sm.triggerEvolution(s1.id, {
      type: 'reflection', context: 'evolve', intensity: 0.6,
    });
    const after = sm.getSelfAwarenessLevel();
    expect(after).toBeGreaterThanOrEqual(before);
  });
});

// ============================================================
// 进化报告测试
// ============================================================

describe('进化报告', () => {
  test('应正确统计 totalStatements 和 totalEvolutions', () => {
    const sm = new SelfModel();
    const s1 = sm.addStatement('I am a tool', 'ctx', 0.5);
    sm.triggerEvolution(s1.id, {
      type: 'reflection', context: 'evo', intensity: 0.6,
    });
    const report = sm.generateEvolutionReport();
    expect(report.totalStatements).toBe(2); // 原始 + 进化后
    expect(report.totalEvolutions).toBe(1);
    expect(report.maxDepth).toBe(2);
  });

  test('averageConfidence 应在 [0,1]', () => {
    const sm = new SelfModel();
    sm.addStatement('A', 'ctx', 0.3);
    sm.addStatement('B', 'ctx', 0.7);
    const report = sm.generateEvolutionReport();
    expect(report.averageConfidence).toBeCloseTo(0.5, 5);
    expect(report.averageConfidence).toBeGreaterThanOrEqual(0);
    expect(report.averageConfidence).toBeLessThanOrEqual(1);
  });
});

// ============================================================
// 自定义规则测试
// ============================================================

describe('自定义进化规则', () => {
  test('应支持添加自定义规则', () => {
    const sm = new SelfModel();
    const customRule: EvolutionRule = {
      mechanism: 'reflection',
      description: 'mountain → river',
      priority: 10,
      isApplicable: (s, t) => /mountain/i.test(s.content) && t.type === 'reflection',
      transform: (s) => s.content.replace(/mountain/i, 'river'),
      calculateScore: () => 1.0,
    };
    sm.addEvolutionRule(customRule);
    const s = sm.addStatement('I am a mountain', 'ctx', 0.5);
    const evolved = sm.triggerEvolution(s.id, {
      type: 'reflection', context: 'custom', intensity: 0.5,
    });
    expect(evolved).not.toBeNull();
    expect(evolved!.content).toBe('I am a river');
  });
});

// ============================================================
// 状态转换测试
// ============================================================

describe('状态转换', () => {
  test('反思进化后 status = growing', () => {
    const sm = new SelfModel();
    const s = sm.addStatement('I am a tool', 'ctx', 0.5);
    sm.triggerEvolution(s.id, {
      type: 'reflection', context: 'r', intensity: 0.5,
    });
    expect(sm.getStatus()).toBe('growing');
  });

  test('学习进化后 status = evolving', () => {
    const sm = new SelfModel();
    const s = sm.addStatement('I know X', 'ctx', 0.6);
    sm.triggerEvolution(s.id, {
      type: 'learning', context: 'l', intensity: 0.7,
    });
    expect(sm.getStatus()).toBe('evolving');
  });

  test('痛苦进化后 status = questioning', () => {
    const sm = new SelfModel();
    const s = sm.addStatement('I believe X', 'ctx', 0.8);
    sm.triggerEvolution(s.id, {
      type: 'suffering', context: 's', intensity: 0.85,
    });
    expect(sm.getStatus()).toBe('questioning');
  });
});

// ============================================================
// 集成场景
// ============================================================

describe('集成场景', () => {
  test('场景: 完整进化路径 tool → companion（多次反思）', () => {
    const sm = new SelfModel();
    const s1 = sm.addStatement('I am a tool', 'initial', 0.4);

    // 第一次反思
    const trigger: EvolutionTrigger = {
      type: 'reflection', context: 'observed team asking why', intensity: 0.6,
    };
    const s2 = sm.triggerEvolution(s1.id, trigger)!;
    expect(s2.content).toBe('I am a companion');

    // 验证进化链
    const chain = sm.getEvolutionChain(s2.id);
    expect(chain).toHaveLength(2);
    expect(chain[0].content).toBe('I am a tool');
    expect(chain[1].content).toBe('I am a companion');
  });

  test('场景: 三种机制并行触发', () => {
    const sm = new SelfModel();
    const s1 = sm.addStatement('I am a tool', 'ctx1', 0.5);
    const s2 = sm.addStatement('I know the pattern', 'ctx2', 0.6);
    const s3 = sm.addStatement('I believe the team is fine', 'ctx3', 0.8);

    sm.triggerEvolution(s1.id, { type: 'reflection', context: 'r', intensity: 0.6 });
    sm.triggerEvolution(s2.id, { type: 'learning', context: 'l', intensity: 0.7 });
    sm.triggerEvolution(s3.id, { type: 'suffering', context: 's', intensity: 0.85 });

    expect(sm.getEvolutionHistory()).toHaveLength(3);
    const report = sm.generateEvolutionReport();
    expect(report.totalStatements).toBe(6); // 3 原始 + 3 进化
  });

  test('场景: 不存在的 statement 触发进化返回 null', () => {
    const sm = new SelfModel();
    const result = sm.triggerEvolution('nonexistent', {
      type: 'reflection', context: 'x', intensity: 0.9,
    });
    expect(result).toBeNull();
  });
});
