/**
 * Pain Visualization Backend 测试 - 任务 3.1.5
 */

import {
  PainTracker,
  PainType,
  PainRecord,
  DEFAULT_PAIN_CONFIG,
} from '../src/core/PainVisualization';

// ============================================================
// 基础记录测试
// ============================================================

describe('PainTracker - 基础记录', () => {
  test('应记录痛苦事件', () => {
    const pt = new PainTracker();
    const rec = pt.record('frustration', 0.7, 'test', 'Test frustration');
    expect(rec.type).toBe('frustration');
    expect(rec.severity).toBe(0.7);
    expect(rec.resolved).toBe(false);
  });

  test('severity 应限制在 0-1', () => {
    const pt = new PainTracker();
    expect(pt.record('burnout', -0.5, '', '').severity).toBe(0);
    expect(pt.record('burnout', 1.5, '', '').severity).toBe(1);
  });

  test('resolve 应标记为已解决', () => {
    const pt = new PainTracker();
    const rec = pt.record('conflict', 0.5, '', '');
    expect(pt.resolve(rec.id)).toBe(true);
    expect(rec.resolved).toBe(true);
    expect(rec.resolvedAt).toBeGreaterThan(0);
  });

  test('resolve 不存在的 ID 应返回 false', () => {
    const pt = new PainTracker();
    expect(pt.resolve('nonexistent')).toBe(false);
  });

  test('重复 resolve 应返回 false', () => {
    const pt = new PainTracker();
    const rec = pt.record('isolation', 0.3, '', '');
    pt.resolve(rec.id);
    expect(pt.resolve(rec.id)).toBe(false);
  });
});

// ============================================================
// 聚合状态测试
// ============================================================

describe('PainTracker - 聚合状态', () => {
  test('无记录时 overallLevel 为 0', () => {
    const pt = new PainTracker();
    const agg = pt.getAggregate();
    expect(agg.overallLevel).toBe(0);
    expect(agg.dominantType).toBeNull();
    expect(agg.trend).toBe('stable');
    expect(agg.unresolved).toBe(0);
  });

  test('单一记录应正确聚合', () => {
    const pt = new PainTracker();
    pt.record('frustration', 0.8, '', '');
    const agg = pt.getAggregate();
    expect(agg.dominantType).toBe('frustration');
    expect(agg.byType.frustration.count).toBe(1);
    expect(agg.byType.frustration.maxSeverity).toBeCloseTo(0.8, 1);
    expect(agg.unresolved).toBe(1);
  });

  test('多类型应正确聚合', () => {
    const pt = new PainTracker();
    pt.record('frustration', 0.5, '', '');
    pt.record('uncertainty', 0.3, '', '');
    pt.record('burnout', 0.9, '', '');
    const agg = pt.getAggregate();
    expect(agg.byType.frustration.count).toBe(1);
    expect(agg.byType.uncertainty.count).toBe(1);
    expect(agg.byType.burnout.count).toBe(1);
    expect(agg.dominantType).toBe('burnout'); // 最高权重 × 严重度
    expect(agg.unresolved).toBe(3);
  });

  test('已解决的痛苦不计入聚合', () => {
    const pt = new PainTracker();
    const rec = pt.record('conflict', 0.8, '', '');
    pt.resolve(rec.id);
    const agg = pt.getAggregate();
    expect(agg.unresolved).toBe(0);
  });
});

// ============================================================
// 衰减测试
// ============================================================

describe('PainTracker - 衰减', () => {
  test('痛苦严重度应随时间衰减', () => {
    const pt = new PainTracker({
      ...DEFAULT_PAIN_CONFIG,
      decay: { halfLifeHours: 1, minSeverity: 0.01 },
    });
    const rec = pt.record('frustration', 1.0, '', '');
    // 修改时间戳模拟时间流逝
    rec.timestamp = Date.now() - 1 * 3600 * 1000; // 1 小时前
    const agg = pt.getAggregate();
    // 半衰期 1 小时，应衰减到 ~0.5
    expect(agg.byType.frustration.maxSeverity).toBeLessThan(0.6);
    expect(agg.byType.frustration.maxSeverity).toBeGreaterThan(0.4);
  });

  test('低于 minSeverity 应被清除', () => {
    const pt = new PainTracker({
      ...DEFAULT_PAIN_CONFIG,
      decay: { halfLifeHours: 1, minSeverity: 0.5 },
    });
    const rec = pt.record('frustration', 0.1, '', '');
    rec.timestamp = Date.now() - 1 * 3600 * 1000;
    const agg = pt.getAggregate();
    expect(agg.byType.frustration.count).toBe(0);
  });
});

// ============================================================
// 反思触发测试
// ============================================================

describe('PainTracker - 反思触发', () => {
  test('低痛苦不应触发', () => {
    const pt = new PainTracker();
    pt.record('frustration', 0.3, '', '');
    expect(pt.shouldTriggerReverie()).toBe(false);
  });

  test('高痛苦应触发反思', () => {
    const pt = new PainTracker();
    pt.record('burnout', 1.0, '', '');
    pt.record('misalignment', 1.0, '', '');
    pt.record('conflict', 1.0, '', '');
    pt.record('frustration', 1.0, '', '');
    expect(pt.shouldTriggerReverie()).toBe(true);
  });

  test('高警觉级别检测', () => {
    const pt = new PainTracker();
    for (const type of ['frustration', 'uncertainty', 'misalignment', 'burnout', 'conflict', 'isolation'] as PainType[]) {
      pt.record(type, 1.0, '', '');
    }
    expect(pt.isAlertLevel()).toBe(true);
  });
});

// ============================================================
// 历史查询测试
// ============================================================

describe('PainTracker - 历史查询', () => {
  test('getHistory 应返回最近记录', () => {
    const pt = new PainTracker();
    for (let i = 0; i < 10; i++) {
      pt.record('frustration', 0.5, '', '');
    }
    const history = pt.getHistory(5);
    expect(history.length).toBe(5);
  });

  test('getByType 应过滤类型', () => {
    const pt = new PainTracker();
    pt.record('frustration', 0.5, '', '');
    pt.record('burnout', 0.6, '', '');
    pt.record('frustration', 0.4, '', '');
    expect(pt.getByType('frustration').length).toBe(2);
    expect(pt.getByType('burnout').length).toBe(1);
  });

  test('clear 应清空所有记录', () => {
    const pt = new PainTracker();
    pt.record('frustration', 0.5, '', '');
    pt.clear();
    expect(pt.getAggregate().unresolved).toBe(0);
  });
});

// ============================================================
// 6 种痛苦类型场景测试
// ============================================================

describe('PainTracker - 6 种痛苦类型', () => {
  const types: PainType[] = [
    'frustration', 'uncertainty', 'misalignment',
    'burnout', 'conflict', 'isolation',
  ];

  test('所有 6 种类型均可记录', () => {
    const pt = new PainTracker();
    for (const type of types) {
      const rec = pt.record(type, 0.5, '', '');
      expect(rec.type).toBe(type);
    }
    const agg = pt.getAggregate();
    expect(agg.unresolved).toBe(6);
  });

  test('每种类型在聚合中独立统计', () => {
    const pt = new PainTracker();
    for (const type of types) {
      pt.record(type, 0.6, '', '');
    }
    const agg = pt.getAggregate();
    for (const type of types) {
      expect(agg.byType[type].count).toBe(1);
      expect(agg.byType[type].maxSeverity).toBeGreaterThan(0);
    }
  });

  test('dominantType 应为权重×严重度最大的类型', () => {
    const pt = new PainTracker();
    pt.record('frustration', 0.5, '', '');  // 0.5 * 0.15 = 0.075
    pt.record('misalignment', 0.8, '', ''); // 0.8 * 0.2 = 0.16
    pt.record('burnout', 0.7, '', '');      // 0.7 * 0.2 = 0.14
    const agg = pt.getAggregate();
    expect(agg.dominantType).toBe('misalignment');
  });
});
