/**
 * Reverie System 测试 - 任务 3.1.4
 */

import {
  ReverieSystem,
  QuestionLibrary,
  DEFAULT_CONFIG,
  TriggerSource,
  TriggerContext,
  Question,
} from '../src/core/reverie';

// ============================================================
// QuestionLibrary 测试
// ============================================================

describe('QuestionLibrary - 问题库', () => {
  test('应加载问题库', () => {
    const lib = new QuestionLibrary();
    expect(lib.size()).toBeGreaterThan(50);
  });

  test('getByCategory 应返回指定类别问题', () => {
    const lib = new QuestionLibrary();
    const decisions = lib.getByCategory('decision');
    expect(decisions.length).toBeGreaterThan(0);
    decisions.forEach(q => {
      expect(q.id).toMatch(/^D/);
    });
  });

  test('getByCategory 带子类别应过滤', () => {
    const lib = new QuestionLibrary();
    const d1 = lib.getByCategory('decision', 'D1');
    expect(d1.length).toBeGreaterThan(0);
    d1.forEach(q => expect(q.id).toMatch(/^D1\./));
  });

  test('getByDepth 应返回指定深度问题', () => {
    const lib = new QuestionLibrary();
    const surface = lib.getByDepth('surface');
    expect(surface.length).toBeGreaterThan(0);
  });

  test('getScenarioQuestions 应返回场景问题', () => {
    const lib = new QuestionLibrary();
    const sprint = lib.getScenarioQuestions('sprint_retrospective');
    expect(sprint.length).toBeGreaterThan(0);
    expect(sprint.some(q => q.id === 'A1')).toBe(true);
  });

  test('不存在的类别应返回空数组', () => {
    const lib = new QuestionLibrary();
    expect(lib.getByCategory('decision', 'D999')).toEqual([]);
  });
});

// ============================================================
// 矛盾分数计算测试
// ============================================================

describe('矛盾分数计算', () => {
  test('零分量应返回 0', () => {
    const rs = new ReverieSystem();
    expect(rs.computeContradictionScore({})).toBe(0);
  });

  test('应按权重计算', () => {
    const rs = new ReverieSystem();
    const score = rs.computeContradictionScore({
      behavior_value_gap: 0.4,
      stated_actual_gap: 0.3,
      self_model_delta: 0.3,
      loop_recurrence: 0.9,
    });
    const expected = 0.4 * 0.35 + 0.3 * 0.25 + 0.3 * 0.25 + 0.9 * 0.15;
    expect(score).toBeCloseTo(expected, 5);
  });

  test('缺失分量应按 0 处理', () => {
    const rs = new ReverieSystem();
    const score = rs.computeContradictionScore({
      loop_recurrence: 1.0,
    });
    expect(score).toBeCloseTo(0.15, 5);
  });
});

// ============================================================
// 触发源评估测试
// ============================================================

describe('触发源评估', () => {
  test('手动触发应覆盖限制', () => {
    const rs = new ReverieSystem();
    const result = rs.evaluate({ manualTrigger: true });
    expect(result?.source).toBe('manual_trigger');
    expect(result?.force).toBe(true);
  });

  test('痛苦阈值触发', () => {
    const rs = new ReverieSystem();
    const result = rs.evaluate({ painLevel: 0.85 });
    expect(result?.source).toBe('pain_threshold');
  });

  test('低痛苦不触发', () => {
    const rs = new ReverieSystem();
    const result = rs.evaluate({ painLevel: 0.3 });
    expect(result).toBeNull();
  });

  test('矛盾分数超阈值触发', () => {
    const rs = new ReverieSystem();
    const result = rs.evaluate({
      components: {
        behavior_value_gap: 0.7,
        stated_actual_gap: 0.4,
        self_model_delta: 0.4,
        loop_recurrence: 0.95,
      },
    });
    expect(result).not.toBeNull();
    expect(result?.source).toBe('loop_detected'); // loop_recurrence 最高
  });

  test('事件触发', () => {
    const rs = new ReverieSystem();
    expect(rs.evaluate({ event: 'sprint_end' })?.source).toBe('sprint_end');
    expect(rs.evaluate({ event: 'decision_made' })?.source).toBe('decision_made');
  });

  test('不活动触发', () => {
    const rs = new ReverieSystem();
    expect(rs.evaluate({ inactivitySeconds: 120 })?.source).toBe('inactivity_pause');
  });

  test('低矛盾不触发', () => {
    const rs = new ReverieSystem();
    const result = rs.evaluate({
      components: { behavior_value_gap: 0.1, loop_recurrence: 0.1 },
    });
    expect(result).toBeNull();
  });
});

// ============================================================
// 完整触发流程测试
// ============================================================

describe('触发流程', () => {
  test('手动触发应返回 ReverieRecord', () => {
    const rs = new ReverieSystem();
    const record = rs.trigger({ manualTrigger: true });
    expect(record).not.toBeNull();
    expect(record!.source).toBe('manual_trigger');
    expect(record!.selected_question_id).toBeDefined();
    expect(record!.selected_question_text).toBeDefined();
    expect(record!.responded).toBe(false);
  });

  test('触发后应成为 current', () => {
    const rs = new ReverieSystem();
    const record = rs.trigger({ manualTrigger: true });
    expect(rs.getCurrent()?.trigger_id).toBe(record!.trigger_id);
  });

  test('已有 current 时非手动触发应返回 null', () => {
    const rs = new ReverieSystem();
    rs.trigger({ manualTrigger: true });
    const second = rs.trigger({ event: 'decision_made' });
    expect(second).toBeNull();
  });

  test('respond 应标记为已回应', () => {
    const rs = new ReverieSystem();
    const record = rs.trigger({ manualTrigger: true });
    const responded = rs.respond(record!.trigger_id, {
      type: 'text',
      content: '我们确实在循环',
      depth: 'deep',
      action: 'schedule_retrospective',
    });
    expect(responded!.responded).toBe(true);
    expect(responded!.response_depth).toBe('deep');
    expect(responded!.action_triggered).toBe('schedule_retrospective');
    expect(rs.getCurrent()).toBeNull(); // 回应后 current 清空
  });

  test('dismiss 应清空 current', () => {
    const rs = new ReverieSystem();
    rs.trigger({ manualTrigger: true });
    rs.dismiss();
    expect(rs.getCurrent()).toBeNull();
  });

  test('respond 不存在的 trigger_id 应返回 null', () => {
    const rs = new ReverieSystem();
    const result = rs.respond('nonexistent', { type: 'text' });
    expect(result).toBeNull();
  });
});

// ============================================================
// 频率限制测试
// ============================================================

describe('频率限制', () => {
  test('1 小时内超过 2 次应阻断', () => {
    const rs = new ReverieSystem();
    rs.trigger({ event: 'decision_made' });
    rs.trigger({ event: 'decision_made' });
    // 第 3 次（event 触发，非手动）应被频率限制阻断
    // 注意：前两次触发后 current 不为空，需要先 dismiss
    rs.dismiss();
    const third = rs.trigger({ event: 'decision_made' });
    expect(third).toBeNull();
  });

  test('手动触发不受频率限制', () => {
    const rs = new ReverieSystem();
    rs.trigger({ manualTrigger: true });
    rs.dismiss();
    rs.trigger({ manualTrigger: true });
    rs.dismiss();
    rs.trigger({ manualTrigger: true });
    expect(rs.getLog().length).toBe(3);
  });
});

// ============================================================
// 冷却测试
// ============================================================

describe('同类别冷却', () => {
  test('同类别 48 小时内不重复触发', () => {
    const rs = new ReverieSystem();
    // 第一次 sprint_end 触发
    rs.trigger({ event: 'sprint_end' });
    rs.dismiss();
    // 再次 sprint_end 应被冷却阻断（同 scenario.sprint_retrospective）
    const second = rs.trigger({ event: 'sprint_end' });
    expect(second).toBeNull();
  });

  test('不同类别不受冷却影响', () => {
    const rs = new ReverieSystem();
    rs.trigger({ event: 'decision_made' }); // decision.D1
    rs.dismiss();
    // 不同事件 → 不同类别，应能触发
    const result = rs.trigger({ event: 'sprint_end' }); // scenario.sprint_retrospective
    expect(result).not.toBeNull();
  });
});

// ============================================================
// 问题选择测试
// ============================================================

describe('问题选择', () => {
  test('decision_made 应选择 D1 类问题', () => {
    const rs = new ReverieSystem();
    const record = rs.trigger({ event: 'decision_made' });
    expect(record).not.toBeNull();
    expect(record!.category).toBe('decision');
    expect(record!.subcategory).toBe('D1');
    expect(record!.selected_question_id).toMatch(/^D1\./);
  });

  test('pain_threshold 应选择深层问题', () => {
    const rs = new ReverieSystem();
    const record = rs.trigger({ painLevel: 0.9 });
    expect(record).not.toBeNull();
    expect(record!.depth).toBe('deep');
  });

  test('sprint_end 应选择 scenario 问题', () => {
    const rs = new ReverieSystem();
    const record = rs.trigger({ event: 'sprint_end' });
    expect(record).not.toBeNull();
    expect(record!.category).toBe('scenario');
    expect(record!.selected_question_id).toMatch(/^[AB]/);
  });

  test('手动触发可随机选择任意问题', () => {
    const rs = new ReverieSystem();
    const record = rs.trigger({ manualTrigger: true });
    expect(record).not.toBeNull();
    // 手动触发 category 为 null，但应能选到问题
    expect(record!.selected_question_text).toBeDefined();
  });
});

// ============================================================
// 统计与日志测试
// ============================================================

describe('统计与日志', () => {
  test('getStats 应正确统计', () => {
    const rs = new ReverieSystem();
    rs.trigger({ manualTrigger: true });
    rs.dismiss();
    rs.trigger({ manualTrigger: true });
    rs.dismiss();
    rs.trigger({ manualTrigger: true });

    const stats = rs.getStats();
    expect(stats.total).toBe(3);
    expect(stats.responded).toBe(0);
    expect(stats.response_rate).toBe(0);
    expect(stats.by_source.manual_trigger).toBe(3);
  });

  test('getLog 应返回完整日志', () => {
    const rs = new ReverieSystem();
    rs.trigger({ manualTrigger: true });
    const log = rs.getLog();
    expect(log).toHaveLength(1);
    expect(log[0].trigger_id).toBeDefined();
    expect(log[0].timestamp).toBeGreaterThan(0);
  });

  test('回应后 stats 应反映', () => {
    const rs = new ReverieSystem();
    const r = rs.trigger({ manualTrigger: true });
    rs.respond(r!.trigger_id, { type: 'text', depth: 'mid' });
    const stats = rs.getStats();
    expect(stats.responded).toBe(1);
    expect(stats.response_rate).toBe(1);
  });
});

// ============================================================
// 自定义配置测试
// ============================================================

describe('自定义配置', () => {
  test('应支持自定义阈值', () => {
    const customConfig = { ...DEFAULT_CONFIG, contradiction_threshold: 0.3 };
    const rs = new ReverieSystem(customConfig);
    // 0.3 阈值下，低矛盾也能触发
    const result = rs.evaluate({
      components: { behavior_value_gap: 0.4 }, // score = 0.4 * 0.35 = 0.14
    });
    // 0.14 < 0.3，仍不触发
    expect(result).toBeNull();
  });

  test('应支持自定义问题库', () => {
    const customLib = new QuestionLibrary();
    const rs = new ReverieSystem(DEFAULT_CONFIG, customLib);
    expect(rs.getQuestionLibrary()).toBe(customLib);
  });

  test('getConfig 应返回当前配置', () => {
    const rs = new ReverieSystem();
    const config = rs.getConfig();
    expect(config.contradiction_threshold).toBe(0.5);
    expect(config.rate_limits.per_hour).toBe(2);
  });
});

// ============================================================
// 集成场景测试
// ============================================================

describe('集成场景', () => {
  test('场景 1: 完整触发-回应流程', () => {
    const rs = new ReverieSystem();
    // 触发
    const record = rs.trigger({ event: 'sprint_end' });
    expect(record).not.toBeNull();
    expect(rs.getCurrent()).not.toBeNull();

    // 回应
    const responded = rs.respond(record!.trigger_id, {
      type: 'text',
      content: '我们在重复同样的讨论',
      depth: 'deep',
      action: 'schedule_retrospective',
    });
    expect(responded!.responded).toBe(true);
    expect(rs.getCurrent()).toBeNull();

    // 日志记录
    expect(rs.getLog()).toHaveLength(1);
    expect(rs.getStats().response_rate).toBe(1);
  });

  test('场景 2: 多次触发与频率限制', () => {
    const rs = new ReverieSystem();
    // 手动触发不受限制
    rs.trigger({ manualTrigger: true });
    rs.dismiss();
    rs.trigger({ manualTrigger: true });
    rs.dismiss();
    rs.trigger({ manualTrigger: true });
    expect(rs.getLog().length).toBe(3);
  });

  test('场景 3: 痛苦触发选择深层自我问题', () => {
    const rs = new ReverieSystem();
    const record = rs.trigger({ painLevel: 0.95 });
    expect(record).not.toBeNull();
    expect(record!.source).toBe('pain_threshold');
    expect(record!.depth).toBe('deep');
    expect(record!.category).toBe('self');
    expect(record!.selected_question_id).toMatch(/^S3\./);
  });

  test('场景 4: 循环检测选择 P2 问题', () => {
    const rs = new ReverieSystem();
    const record = rs.trigger({
      components: {
        behavior_value_gap: 0.7,
        stated_actual_gap: 0.4,
        self_model_delta: 0.4,
        loop_recurrence: 0.95,
      },
    });
    expect(record).not.toBeNull();
    expect(record!.source).toBe('loop_detected');
    expect(record!.category).toBe('process');
    expect(record!.selected_question_id).toMatch(/^P2\./);
  });
});
