/**
 * Reverie Trigger Algorithm
 * 任务 1.3.2 - 反思触发机制的可执行实现
 *
 * Nolan-Joy 设计：矛盾优先、痛苦即入口、循环即信号
 * Steve Jobs 克制：不频繁、不解释、不打断
 */

const questionLibrary = require('./question-categories.json');

// ============================================================
// 默认配置
// ============================================================
const DEFAULT_CONFIG = {
  contradiction_threshold: 0.5,
  weights: {
    behavior_value_gap: 0.35,
    stated_actual_gap: 0.25,
    self_model_delta: 0.25,
    loop_recurrence: 0.15,
  },
  rate_limits: {
    per_hour: 2,
    per_day: 5,
    per_week: 15,
  },
  cooldown: {
    same_category_hours: 48,
  },
  inactivity: {
    threshold_seconds: 90,
  },
  pain_threshold: {
    trigger_level: 0.7,
    delay_seconds: 90,
  },
};

// ============================================================
// 触发源定义
// ============================================================
const TRIGGER_SOURCES = {
  // 内部触发
  DECISION_MADE: 'decision_made',
  VALUE_CONFLICT: 'value_conflict',
  LOOP_DETECTED: 'loop_detected',
  SELF_MODEL_INCONSISTENCY: 'self_model_inconsistency',
  PAIN_THRESHOLD: 'pain_threshold',
  DECISION_FATIGUE: 'decision_fatigue',
  RITUALIZATION: 'ritualization',
  SILENCE_ANOMALY: 'silence_anomaly',
  // 外部触发
  MANUAL_TRIGGER: 'manual_trigger',
  SPRINT_END: 'sprint_end',
  MILESTONE_REACHED: 'milestone_reached',
  INCIDENT_POSTMORTEM: 'incident_postmortem',
  NEW_MEMBER_JOINING: 'new_member_joining',
  MEMBER_LEAVING: 'member_leaving',
  // 时间触发
  INACTIVITY_PAUSE: 'inactivity_pause',
  DAILY_REVERIE: 'daily_reverie',
  WEEKLY_DEEP_REVERIE: 'weekly_deep_reverie',
};

// 触发源 → 问题类别 + 深度映射
const TRIGGER_CATEGORY_MAP = {
  [TRIGGER_SOURCES.DECISION_MADE]: { category: 'decision', subcategory: 'D1', depth: 'surface' },
  [TRIGGER_SOURCES.VALUE_CONFLICT]: { category: 'value', subcategory: 'V1', depth: 'surface' },
  [TRIGGER_SOURCES.LOOP_DETECTED]: { category: 'process', subcategory: 'P2', depth: 'mid' },
  [TRIGGER_SOURCES.SELF_MODEL_INCONSISTENCY]: { category: 'self', subcategory: 'S2', depth: 'mid' },
  [TRIGGER_SOURCES.PAIN_THRESHOLD]: { category: 'self', subcategory: 'S3', depth: 'deep' },
  [TRIGGER_SOURCES.DECISION_FATIGUE]: { category: 'decision', subcategory: 'D2', depth: 'mid' },
  [TRIGGER_SOURCES.RITUALIZATION]: { category: 'process', subcategory: 'P1', depth: 'surface' },
  [TRIGGER_SOURCES.SILENCE_ANOMALY]: { category: 'self', subcategory: 'S1', depth: 'mid' },
  [TRIGGER_SOURCES.SPRINT_END]: { category: 'scenario', subcategory: 'sprint_retrospective', depth: 'mid' },
  [TRIGGER_SOURCES.MILESTONE_REACHED]: { category: 'scenario', subcategory: 'sprint_retrospective', depth: 'surface' },
  [TRIGGER_SOURCES.INCIDENT_POSTMORTEM]: { category: 'scenario', subcategory: 'delay_or_crisis', depth: 'deep' },
  [TRIGGER_SOURCES.NEW_MEMBER_JOINING]: { category: 'scenario', subcategory: 'new_member_joining', depth: 'surface' },
  [TRIGGER_SOURCES.MEMBER_LEAVING]: { category: 'scenario', subcategory: 'member_leaving', depth: 'mid' },
  [TRIGGER_SOURCES.INACTIVITY_PAUSE]: { category: null, subcategory: null, depth: 'surface' },
  [TRIGGER_SOURCES.DAILY_REVERIE]: { category: null, subcategory: null, depth: 'mid' },
  [TRIGGER_SOURCES.WEEKLY_DEEP_REVERIE]: { category: null, subcategory: null, depth: 'deep' },
  [TRIGGER_SOURCES.MANUAL_TRIGGER]: { category: null, subcategory: null, depth: null },
};

// ============================================================
// 触发引擎
// ============================================================
class TriggerEngine {
  constructor(config = DEFAULT_CONFIG, questionLib = questionLibrary) {
    this.config = config;
    this.questionLib = questionLib;
    this.triggerLog = [];
    this.recentQuestions = []; // {id, timestamp}
  }

  /**
   * 计算矛盾分数
   * contradiction_score = w1*behavior_value_gap + w2*stated_actual_gap
   *                     + w3*self_model_delta + w4*loop_recurrence
   */
  computeContradictionScore(components) {
    const { weights } = this.config;
    return (
      weights.behavior_value_gap * (components.behavior_value_gap || 0) +
      weights.stated_actual_gap * (components.stated_actual_gap || 0) +
      weights.self_model_delta * (components.self_model_delta || 0) +
      weights.loop_recurrence * (components.loop_recurrence || 0)
    );
  }

  /**
   * 评估触发条件，返回应触发的源（或 null）
   */
  evaluate(context) {
    // 外部手动触发：覆盖所有限制
    if (context.manualTrigger) {
      return { source: TRIGGER_SOURCES.MANUAL_TRIGGER, force: true, ...context };
    }

    // 频率限制检查
    if (!this.checkRateLimit()) {
      return null;
    }

    // 痛苦阈值触发
    if (context.painLevel >= this.config.pain_threshold.trigger_level) {
      return {
        source: TRIGGER_SOURCES.PAIN_THRESHOLD,
        contradictionScore: this.computeContradictionScore(context.components || {}),
        components: context.components,
      };
    }

    // 矛盾分数触发
    const score = this.computeContradictionScore(context.components || {});
    if (score >= this.config.contradiction_threshold) {
      // 根据 max 分量决定触发源
      const source = this.pickSourceByMaxComponent(context.components);
      return { source, contradictionScore: score, components: context.components };
    }

    // 事件型触发
    if (context.event) {
      const eventMap = {
        sprint_end: TRIGGER_SOURCES.SPRINT_END,
        milestone_reached: TRIGGER_SOURCES.MILESTONE_REACHED,
        incident_postmortem: TRIGGER_SOURCES.INCIDENT_POSTMORTEM,
        new_member_joining: TRIGGER_SOURCES.NEW_MEMBER_JOINING,
        member_leaving: TRIGGER_SOURCES.MEMBER_LEAVING,
        decision_made: TRIGGER_SOURCES.DECISION_MADE,
        loop_detected: TRIGGER_SOURCES.LOOP_DETECTED,
      };
      if (eventMap[context.event]) {
        return { source: eventMap[context.event], event: context.event };
      }
    }

    // 不活动触发
    if (context.inactivitySeconds >= this.config.inactivity.threshold_seconds) {
      return {
        source: TRIGGER_SOURCES.INACTIVITY_PAUSE,
        inactivitySeconds: context.inactivitySeconds,
      };
    }

    return null;
  }

  /**
   * 根据最大分量选择触发源
   */
  pickSourceByMaxComponent(components) {
    if (!components) return TRIGGER_SOURCES.SELF_MODEL_INCONSISTENCY;
    const entries = Object.entries(components);
    if (entries.length === 0) return TRIGGER_SOURCES.SELF_MODEL_INCONSISTENCY;

    const max = entries.reduce((a, b) => (b[1] > a[1] ? b : a));
    const map = {
      behavior_value_gap: TRIGGER_SOURCES.VALUE_CONFLICT,
      stated_actual_gap: TRIGGER_SOURCES.VALUE_CONFLICT,
      self_model_delta: TRIGGER_SOURCES.SELF_MODEL_INCONSISTENCY,
      loop_recurrence: TRIGGER_SOURCES.LOOP_DETECTED,
    };
    return map[max[0]] || TRIGGER_SOURCES.SELF_MODEL_INCONSISTENCY;
  }

  /**
   * 频率限制检查
   */
  checkRateLimit() {
    const now = Date.now();
    const hourAgo = now - 3600 * 1000;
    const dayAgo = now - 24 * 3600 * 1000;
    const weekAgo = now - 7 * 24 * 3600 * 1000;

    const hourCount = this.triggerLog.filter(t => t.timestamp >= hourAgo).length;
    const dayCount = this.triggerLog.filter(t => t.timestamp >= dayAgo).length;
    const weekCount = this.triggerLog.filter(t => t.timestamp >= weekAgo).length;

    if (hourCount >= this.config.rate_limits.per_hour) return false;
    if (dayCount >= this.config.rate_limits.per_day) return false;
    if (weekCount >= this.config.rate_limits.per_week) return false;
    return true;
  }

  /**
   * 同类别冷却检查
   */
  checkCooldown(category, subcategory) {
    const cooldownMs = this.config.cooldown.same_category_hours * 3600 * 1000;
    const now = Date.now();
    const recent = this.triggerLog.find(t => {
      return (
        t.category === category &&
        t.subcategory === subcategory &&
        now - t.timestamp < cooldownMs
      );
    });
    return !recent;
  }

  /**
   * 加权随机选择问题
   */
  selectQuestion(triggerSource, context = {}) {
    const mapping = TRIGGER_CATEGORY_MAP[triggerSource];
    if (!mapping) return null;

    let candidates = [];

    if (mapping.category === null) {
      // 时间触发或手动触发：从所有问题中按 depth 选（depth=null 表示任意）
      candidates = mapping.depth ? this.collectAllByDepth(mapping.depth) : this.collectAllQuestions();
    } else if (mapping.category === 'scenario') {
      candidates = this.questionLib.categories.scenario.subcategories[mapping.subcategory].questions;
    } else {
      const cat = this.questionLib.categories[mapping.category];
      if (mapping.subcategory) {
        candidates = cat.subcategories[mapping.subcategory].questions;
      } else {
        candidates = Object.values(cat.subcategories).flatMap(s => s.questions);
      }
    }

    if (candidates.length === 0) return null;

    // 应用优先级权重
    const weighted = candidates.map(q => {
      let weight = q.priority === 1 ? 3 : q.priority === 2 ? 1 : 2;

      // 近期使用衰减
      const usedRecently = this.recentQuestions.some(r => r.id === q.id);
      if (usedRecently) weight *= 0.3;

      // 时间偏好
      const hour = new Date().getHours();
      if (hour < 10 && mapping.depth === 'deep') weight *= 0.5;
      if (hour >= 22 && mapping.depth === 'surface') weight *= 0.5;

      return { ...q, weight };
    });

    return this.weightedRandom(weighted);
  }

  collectAllByDepth(depth) {
    const result = [];
    for (const catKey of ['decision', 'value', 'process', 'self']) {
      const cat = this.questionLib.categories[catKey];
      for (const sub of Object.values(cat.subcategories)) {
        if (sub.depth === depth) {
          result.push(...sub.questions);
        }
      }
    }
    return result;
  }

  collectAllQuestions() {
    const result = [];
    for (const catKey of Object.keys(this.questionLib.categories)) {
      const cat = this.questionLib.categories[catKey];
      for (const sub of Object.values(cat.subcategories)) {
        if (sub.questions) result.push(...sub.questions);
      }
    }
    return result;
  }

  weightedRandom(weighted) {
    const total = weighted.reduce((s, x) => s + x.weight, 0);
    let r = Math.random() * total;
    for (const item of weighted) {
      r -= item.weight;
      if (r <= 0) return item;
    }
    return weighted[weighted.length - 1];
  }

  /**
   * 完整触发流程
   */
  trigger(context) {
    const evaluation = this.evaluate(context);
    if (!evaluation) return null;

    const question = this.selectQuestion(evaluation.source, context);
    if (!question) return null;

    const mapping = TRIGGER_CATEGORY_MAP[evaluation.source];

    // 冷却检查（手动触发豁免）
    if (!evaluation.force && mapping.category && !this.checkCooldown(mapping.category, mapping.subcategory)) {
      return null;
    }

    const record = {
      trigger_id: `trg_${Date.now()}`,
      timestamp: Date.now(),
      source: evaluation.source,
      contradiction_score: evaluation.contradictionScore || null,
      selected_question_id: question.id,
      selected_question_text: question.text,
      category: mapping.category,
      subcategory: mapping.subcategory,
      depth: mapping.depth,
    };

    this.triggerLog.push(record);
    this.recentQuestions.push({ id: question.id, timestamp: Date.now() });

    // 清理 7 天前的 recentQuestions
    const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
    this.recentQuestions = this.recentQuestions.filter(r => r.timestamp >= weekAgo);

    return record;
  }

  /**
   * 获取触发日志（用于可观测性）
   */
  getLog() {
    return this.triggerLog;
  }
}

// ============================================================
// 测试用例
// ============================================================
function runTests() {
  const engine = new TriggerEngine();
  const results = [];

  function assert(name, actual, expected, condition) {
    const pass = condition;
    results.push({ name, pass, actual, expected });
  }

  // T1: 决策事件触发
  let r = engine.trigger({ event: 'decision_made' });
  assert('T1 决策事件触发', r?.source, TRIGGER_SOURCES.DECISION_MADE, r?.source === TRIGGER_SOURCES.DECISION_MADE);

  // T2: 痛苦阈值触发
  r = engine.trigger({ painLevel: 0.85 });
  assert('T2 痛苦阈值触发', r?.source, TRIGGER_SOURCES.PAIN_THRESHOLD, r?.source === TRIGGER_SOURCES.PAIN_THRESHOLD);

  // T3: 矛盾分数触发（loop_recurrence 最高）— 用新 engine 避免频率限制
  const engine3 = new TriggerEngine();
  r = engine3.trigger({
    components: {
      behavior_value_gap: 0.7,
      stated_actual_gap: 0.4,
      self_model_delta: 0.4,
      loop_recurrence: 0.95,
    },
  });
  const score3 = engine3.computeContradictionScore({
    behavior_value_gap: 0.7, stated_actual_gap: 0.4, self_model_delta: 0.4, loop_recurrence: 0.95,
  });
  assert('T3 循环复发触发', r?.source, TRIGGER_SOURCES.LOOP_DETECTED,
    score3 >= 0.5 && r?.source === TRIGGER_SOURCES.LOOP_DETECTED);

  // T4: 不活动触发
  const engine4 = new TriggerEngine();
  r = engine4.trigger({ inactivitySeconds: 120 });
  assert('T4 不活动触发', r?.source, TRIGGER_SOURCES.INACTIVITY_PAUSE, r?.source === TRIGGER_SOURCES.INACTIVITY_PAUSE);

  // T5: 频率限制（1 小时内 3 次，第 3 次应阻断）
  const engine5 = new TriggerEngine();
  engine5.trigger({ event: 'decision_made' });
  engine5.trigger({ event: 'decision_made' });
  r = engine5.trigger({ event: 'decision_made' });
  assert('T5 频率限制阻断', r, null, r === null);

  // T6: 低矛盾分数不触发
  const engine6 = new TriggerEngine();
  r = engine6.trigger({
    components: { behavior_value_gap: 0.1, stated_actual_gap: 0.05, self_model_delta: 0.05, loop_recurrence: 0.1 },
  });
  assert('T6 低矛盾不触发', r, null, r === null);

  // T7: 手动触发覆盖频率限制
  const engine7 = new TriggerEngine();
  engine7.trigger({ event: 'decision_made' });
  engine7.trigger({ event: 'decision_made' });
  r = engine7.trigger({ manualTrigger: true });
  assert('T7 手动触发豁免', r?.source, TRIGGER_SOURCES.MANUAL_TRIGGER, r?.source === TRIGGER_SOURCES.MANUAL_TRIGGER);

  // T8: Sprint 结束触发场景问题
  const engine8 = new TriggerEngine();
  r = engine8.trigger({ event: 'sprint_end' });
  assert('T8 Sprint 结束触发', r?.source, TRIGGER_SOURCES.SPRINT_END,
    r?.source === TRIGGER_SOURCES.SPRINT_END && r?.category === 'scenario');

  // T9: 痛苦触发选择深层问题
  const engine9 = new TriggerEngine();
  r = engine9.trigger({ painLevel: 0.9 });
  assert('T9 痛苦触发深层问题', r?.depth, 'deep', r?.depth === 'deep');

  // T10: 问题 ID 格式正确
  const engine10 = new TriggerEngine();
  r = engine10.trigger({ event: 'decision_made' });
  assert('T10 问题 ID 有效', r?.selected_question_id, null,
    r?.selected_question_id && r?.selected_question_text);

  // 输出结果
  console.log('\n=== Reverie Trigger Algorithm 测试结果 ===\n');
  let passCount = 0;
  results.forEach(r => {
    const mark = r.pass ? '✅' : '❌';
    console.log(`${mark} ${r.name}`);
    if (!r.pass) {
      console.log(`   实际: ${JSON.stringify(r.actual)}`);
      console.log(`   期望: ${JSON.stringify(r.expected)}`);
    }
    if (r.pass) passCount++;
  });
  console.log(`\n通过: ${passCount}/${results.length}\n`);

  return results;
}

// ============================================================
// 导出
// ============================================================
module.exports = {
  TriggerEngine,
  TRIGGER_SOURCES,
  TRIGGER_CATEGORY_MAP,
  DEFAULT_CONFIG,
  runTests,
};

// 命令行直接运行：执行测试
if (require.main === module) {
  runTests();
}
