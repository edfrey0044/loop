/**
 * Reverie System - 反思系统（任务 3.1.4）
 *
 * 基于 1.3.1 问题库 + 1.3.2 触发机制的 TypeScript 实现。
 *
 * Nolan-Joy 设计：
 *   - 不是暂停，是诗意的暂停
 *   - 矛盾即入口——痛苦、循环、自我不一致时触发
 *   - 镜像而非答案——问题不提供解决方案，只提供看见
 *
 * Steve Jobs 克制：
 *   - 不频繁（频率限制）
 *   - 不解释（只显示问题）
 *   - 不打断（自然停顿时浮现）
 */

import { v4 as uuidv4 } from 'uuid';
import * as questionData from './question-categories.json';

// ============================================================
// 类型定义
// ============================================================

export type TriggerSource =
  | 'decision_made' | 'value_conflict' | 'loop_detected'
  | 'self_model_inconsistency' | 'pain_threshold' | 'decision_fatigue'
  | 'ritualization' | 'silence_anomaly' | 'manual_trigger'
  | 'sprint_end' | 'milestone_reached' | 'incident_postmortem'
  | 'new_member_joining' | 'member_leaving'
  | 'inactivity_pause' | 'daily_reverie' | 'weekly_deep_reverie';

export type Category = 'decision' | 'value' | 'process' | 'self' | 'scenario';
export type Depth = 'surface' | 'mid' | 'deep';
export type ResponseType = 'text' | 'emoji' | 'dismiss' | 'action';

export interface Question {
  id: string;
  text: string;
  category?: Category;
  depth?: Depth;
  priority: 1 | 2 | 3;
  scenario?: string;
}

export interface TriggerContext {
  manualTrigger?: boolean;
  painLevel?: number;
  components?: {
    behavior_value_gap?: number;
    stated_actual_gap?: number;
    self_model_delta?: number;
    loop_recurrence?: number;
  };
  event?: string;
  inactivitySeconds?: number;
  scenario?: string;
}

export interface ReverieRecord {
  trigger_id: string;
  timestamp: number;
  source: TriggerSource;
  contradiction_score: number | null;
  selected_question_id: string;
  selected_question_text: string;
  category: Category | null;
  subcategory: string | null;
  depth: Depth | null;
  responded: boolean;
  response_depth?: Depth;
  action_triggered?: string;
  auto_dismiss_at: number;
}

export interface ReverieConfig {
  contradiction_threshold: number;
  weights: {
    behavior_value_gap: number;
    stated_actual_gap: number;
    self_model_delta: number;
    loop_recurrence: number;
  };
  rate_limits: { per_hour: number; per_day: number; per_week: number };
  cooldown: { same_category_hours: number };
  inactivity: { threshold_seconds: number };
  pain_threshold: { trigger_level: number; delay_seconds: number };
}

// ============================================================
// 默认配置
// ============================================================

export const DEFAULT_CONFIG: ReverieConfig = {
  contradiction_threshold: 0.5,
  weights: {
    behavior_value_gap: 0.35,
    stated_actual_gap: 0.25,
    self_model_delta: 0.25,
    loop_recurrence: 0.15,
  },
  rate_limits: { per_hour: 2, per_day: 5, per_week: 15 },
  cooldown: { same_category_hours: 48 },
  inactivity: { threshold_seconds: 90 },
  pain_threshold: { trigger_level: 0.7, delay_seconds: 90 },
};

// ============================================================
// 触发源 → 类别映射
// ============================================================

const TRIGGER_CATEGORY_MAP: Record<TriggerSource, {
  category: Category | null;
  subcategory: string | null;
  depth: Depth | null;
}> = {
  decision_made: { category: 'decision', subcategory: 'D1', depth: 'surface' },
  value_conflict: { category: 'value', subcategory: 'V1', depth: 'surface' },
  loop_detected: { category: 'process', subcategory: 'P2', depth: 'mid' },
  self_model_inconsistency: { category: 'self', subcategory: 'S2', depth: 'mid' },
  pain_threshold: { category: 'self', subcategory: 'S3', depth: 'deep' },
  decision_fatigue: { category: 'decision', subcategory: 'D2', depth: 'mid' },
  ritualization: { category: 'process', subcategory: 'P1', depth: 'surface' },
  silence_anomaly: { category: 'self', subcategory: 'S1', depth: 'mid' },
  manual_trigger: { category: null, subcategory: null, depth: null },
  sprint_end: { category: 'scenario', subcategory: 'sprint_retrospective', depth: 'mid' },
  milestone_reached: { category: 'scenario', subcategory: 'sprint_retrospective', depth: 'surface' },
  incident_postmortem: { category: 'scenario', subcategory: 'delay_or_crisis', depth: 'deep' },
  new_member_joining: { category: 'scenario', subcategory: 'new_member_joining', depth: 'surface' },
  member_leaving: { category: 'scenario', subcategory: 'member_leaving', depth: 'mid' },
  inactivity_pause: { category: null, subcategory: null, depth: 'surface' },
  daily_reverie: { category: null, subcategory: null, depth: 'mid' },
  weekly_deep_reverie: { category: null, subcategory: null, depth: 'deep' },
};

// ============================================================
// QuestionLibrary - 问题库
// ============================================================

export class QuestionLibrary {
  private categories: any;

  constructor(data: any = questionData) {
    this.categories = data.categories;
  }

  getByCategory(category: Category, subcategory?: string): Question[] {
    const cat = this.categories[category];
    if (!cat) return [];
    if (subcategory) {
      const sub = cat.subcategories?.[subcategory];
      return sub?.questions || [];
    }
    return Object.values(cat.subcategories || {}).flatMap((s: any) => s.questions || []);
  }

  getByDepth(depth: Depth): Question[] {
    const result: Question[] = [];
    for (const catKey of ['decision', 'value', 'process', 'self']) {
      const cat = this.categories[catKey];
      if (!cat) continue;
      for (const sub of Object.values(cat.subcategories || {})) {
        if ((sub as any).depth === depth) {
          result.push(...((sub as any).questions || []));
        }
      }
    }
    return result;
  }

  getScenarioQuestions(scenario: string): Question[] {
    return this.categories.scenario?.subcategories?.[scenario]?.questions || [];
  }

  getAll(): Question[] {
    const result: Question[] = [];
    for (const catKey of Object.keys(this.categories)) {
      const cat = this.categories[catKey];
      for (const sub of Object.values(cat.subcategories || {})) {
        if ((sub as any).questions) result.push(...((sub as any).questions || []));
      }
    }
    return result;
  }

  size(): number {
    return this.getAll().length;
  }
}

// ============================================================
// ReverieSystem - 核心反思系统
// ============================================================

export class ReverieSystem {
  private config: ReverieConfig;
  private questionLibrary: QuestionLibrary;
  private triggerLog: ReverieRecord[] = [];
  private recentQuestionIds: Array<{ id: string; timestamp: number }> = [];
  private current: ReverieRecord | null = null;

  constructor(config: ReverieConfig = DEFAULT_CONFIG, questionLib?: QuestionLibrary) {
    this.config = config;
    this.questionLibrary = questionLib || new QuestionLibrary();
  }

  /**
   * 计算矛盾分数
   */
  computeContradictionScore(components: TriggerContext['components']): number {
    if (!components) return 0;
    const { weights } = this.config;
    return (
      weights.behavior_value_gap * (components.behavior_value_gap || 0) +
      weights.stated_actual_gap * (components.stated_actual_gap || 0) +
      weights.self_model_delta * (components.self_model_delta || 0) +
      weights.loop_recurrence * (components.loop_recurrence || 0)
    );
  }

  /**
   * 评估触发条件
   */
  evaluate(context: TriggerContext): { source: TriggerSource; force?: boolean; contradictionScore?: number } | null {
    // 手动触发：覆盖所有限制
    if (context.manualTrigger) {
      return { source: 'manual_trigger', force: true };
    }

    // 频率限制
    if (!this.checkRateLimit()) return null;

    // 痛苦阈值
    if ((context.painLevel || 0) >= this.config.pain_threshold.trigger_level) {
      return {
        source: 'pain_threshold',
        contradictionScore: this.computeContradictionScore(context.components),
      };
    }

    // 矛盾分数
    const score = this.computeContradictionScore(context.components);
    if (score >= this.config.contradiction_threshold) {
      return { source: this.pickSourceByMaxComponent(context.components), contradictionScore: score };
    }

    // 事件触发
    if (context.event) {
      const eventMap: Record<string, TriggerSource> = {
        sprint_end: 'sprint_end',
        milestone_reached: 'milestone_reached',
        incident_postmortem: 'incident_postmortem',
        new_member_joining: 'new_member_joining',
        member_leaving: 'member_leaving',
        decision_made: 'decision_made',
        loop_detected: 'loop_detected',
      };
      if (eventMap[context.event]) return { source: eventMap[context.event] };
    }

    // 不活动触发
    if ((context.inactivitySeconds || 0) >= this.config.inactivity.threshold_seconds) {
      return { source: 'inactivity_pause' };
    }

    return null;
  }

  private pickSourceByMaxComponent(components?: TriggerContext['components']): TriggerSource {
    if (!components) return 'self_model_inconsistency';
    const entries = Object.entries(components);
    if (entries.length === 0) return 'self_model_inconsistency';
    const max = entries.reduce((a, b) => (b[1] > a[1] ? b : a));
    const map: Record<string, TriggerSource> = {
      behavior_value_gap: 'value_conflict',
      stated_actual_gap: 'value_conflict',
      self_model_delta: 'self_model_inconsistency',
      loop_recurrence: 'loop_detected',
    };
    return map[max[0]] || 'self_model_inconsistency';
  }

  private checkRateLimit(): boolean {
    const now = Date.now();
    const hourAgo = now - 3600 * 1000;
    const dayAgo = now - 24 * 3600 * 1000;
    const weekAgo = now - 7 * 24 * 3600 * 1000;
    if (this.triggerLog.filter(t => t.timestamp >= hourAgo).length >= this.config.rate_limits.per_hour) return false;
    if (this.triggerLog.filter(t => t.timestamp >= dayAgo).length >= this.config.rate_limits.per_day) return false;
    if (this.triggerLog.filter(t => t.timestamp >= weekAgo).length >= this.config.rate_limits.per_week) return false;
    return true;
  }

  private checkCooldown(category: Category | null, subcategory: string | null): boolean {
    if (!category) return true;
    const cooldownMs = this.config.cooldown.same_category_hours * 3600 * 1000;
    const now = Date.now();
    const recent = this.triggerLog.find(t => {
      return t.category === category && t.subcategory === subcategory && now - t.timestamp < cooldownMs;
    });
    return !recent;
  }

  /**
   * 选择问题（加权随机）
   */
  selectQuestion(source: TriggerSource, context: TriggerContext = {}): Question | null {
    const mapping = TRIGGER_CATEGORY_MAP[source];
    if (!mapping) return null;

    let candidates: Question[] = [];

    if (mapping.category === null) {
      candidates = mapping.depth ? this.questionLibrary.getByDepth(mapping.depth) : this.questionLibrary.getAll();
    } else if (mapping.category === 'scenario') {
      candidates = this.questionLibrary.getScenarioQuestions(mapping.subcategory!);
    } else {
      candidates = this.questionLibrary.getByCategory(mapping.category, mapping.subcategory || undefined);
    }

    if (candidates.length === 0) return null;

    const weighted = candidates.map(q => {
      let weight = q.priority === 1 ? 3 : q.priority === 2 ? 1 : 2;
      // 近期使用衰减
      if (this.recentQuestionIds.some(r => r.id === q.id)) weight *= 0.3;
      // 时间偏好
      const hour = new Date().getHours();
      if (hour < 10 && mapping.depth === 'deep') weight *= 0.5;
      if (hour >= 22 && mapping.depth === 'surface') weight *= 0.5;
      // 场景匹配加权
      if (context.scenario && q.scenario === context.scenario) weight *= 2;
      return { ...q, weight };
    });

    return this.weightedRandom(weighted);
  }

  private weightedRandom<T extends { weight: number }>(items: T[]): T {
    const total = items.reduce((s, x) => s + x.weight, 0);
    let r = Math.random() * total;
    for (const item of items) {
      r -= item.weight;
      if (r <= 0) return item;
    }
    return items[items.length - 1];
  }

  /**
   * 触发反思流程
   */
  trigger(context: TriggerContext): ReverieRecord | null {
    // 已有活跃反思时不再叠加（除非手动）
    if (this.current && !context.manualTrigger) return null;

    const evaluation = this.evaluate(context);
    if (!evaluation) return null;

    const question = this.selectQuestion(evaluation.source, context);
    if (!question) return null;

    const mapping = TRIGGER_CATEGORY_MAP[evaluation.source];

    // 冷却检查（手动豁免）
    if (!evaluation.force && !this.checkCooldown(mapping.category, mapping.subcategory)) {
      return null;
    }

    const record: ReverieRecord = {
      trigger_id: `trg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
      source: evaluation.source,
      contradiction_score: evaluation.contradictionScore ?? null,
      selected_question_id: question.id,
      selected_question_text: question.text,
      category: mapping.category,
      subcategory: mapping.subcategory,
      depth: mapping.depth,
      responded: false,
      auto_dismiss_at: Date.now() + 5 * 60 * 1000, // 5 分钟自动消失
    };

    this.triggerLog.push(record);
    this.recentQuestionIds.push({ id: question.id, timestamp: Date.now() });
    // 清理 7 天前
    const weekAgo = Date.now() - 7 * 24 * 3600 * 1000;
    this.recentQuestionIds = this.recentQuestionIds.filter(r => r.timestamp >= weekAgo);

    this.current = record;
    return record;
  }

  /**
   * 对当前反思作出回应
   */
  respond(triggerId: string, response: {
    type: ResponseType;
    content?: string;
    depth?: Depth;
    action?: string;
  }): ReverieRecord | null {
    const record = this.triggerLog.find(r => r.trigger_id === triggerId);
    if (!record) return null;

    record.responded = true;
    record.response_depth = response.depth;
    record.action_triggered = response.action;

    if (this.current?.trigger_id === triggerId) {
      this.current = null;
    }
    return record;
  }

  /**
   * 关闭当前反思（不回应）
   */
  dismiss(): void {
    this.current = null;
  }

  // ============================================================
  // 查询 API
  // ============================================================

  getCurrent(): ReverieRecord | null {
    return this.current;
  }

  getLog(): ReverieRecord[] {
    return [...this.triggerLog];
  }

  getStats(): {
    total: number;
    responded: number;
    response_rate: number;
    by_source: Record<string, number>;
  } {
    const total = this.triggerLog.length;
    const responded = this.triggerLog.filter(r => r.responded).length;
    const by_source: Record<string, number> = {};
    this.triggerLog.forEach(r => {
      by_source[r.source] = (by_source[r.source] || 0) + 1;
    });
    return {
      total,
      responded,
      response_rate: total > 0 ? responded / total : 0,
      by_source,
    };
  }

  getQuestionLibrary(): QuestionLibrary {
    return this.questionLibrary;
  }

  getConfig(): ReverieConfig {
    return this.config;
  }
}
