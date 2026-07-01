/**
 * Self Model - 自我模型（任务 3.1.3）
 *
 * 基于 1.2.1 设计文档 self-model-evolution.md 的完整实现。
 *
 * 三种进化机制（Nolan-Joy 框架）：
 *   1. 反思进化（Reflection）— "I am X" → "I am Y"
 *   2. 学习进化（Learning）— "I know X" → "I understand Y"
 *   3. 痛苦进化（Suffering）— "I believe X" → "I question X"
 *
 * 核心数据结构：
 *   - SelfStatement：单条 "I am" 陈述，含版本、祖先、进化历史
 *   - EvolutionStep：一次进化的完整记录
 *
 * 设计哲学：自我模型不是状态，是叙事。每次进化都是一次"重新认识自己"。
 */

import { v4 as uuidv4 } from 'uuid';

// ============================================================
// 类型定义
// ============================================================

export type EvolutionMechanism = 'reflection' | 'learning' | 'suffering';

export interface SelfStatement {
  id: string;
  content: string;
  timestamp: number;
  context: string;
  confidence: number; // 0-1
  version: number;
  ancestors: string[];
  evolution: EvolutionStep[];
}

export interface EvolutionStep {
  from: string;
  to: string;
  timestamp: number;
  trigger: string;
  mechanism: EvolutionMechanism;
}

export interface EvolutionTrigger {
  type: EvolutionMechanism;
  context: string;
  intensity: number; // 0-1
  data?: Record<string, any>;
}

export interface EvolutionHistoryEntry {
  timestamp: number;
  oldStatement: SelfStatement;
  newStatement: SelfStatement;
  trigger: string;
  mechanism: EvolutionMechanism;
}

export type SelfModelStatus = 'growing' | 'stable' | 'evolving' | 'questioning';

// ============================================================
// 进化规则
// ============================================================

export interface EvolutionRule {
  mechanism: EvolutionMechanism;
  description: string;
  priority: number;
  isApplicable: (statement: SelfStatement, trigger: EvolutionTrigger) => boolean;
  transform: (statement: SelfStatement, trigger: EvolutionTrigger) => string;
  calculateScore: (statement: SelfStatement, trigger: EvolutionTrigger) => number;
}

// 默认进化规则集
export const DEFAULT_RULES: EvolutionRule[] = [
  // 反思进化：从工具到伙伴
  {
    mechanism: 'reflection',
    description: '从工具身份向伙伴身份转变',
    priority: 1,
    isApplicable: (s, t) =>
      t.type === 'reflection' &&
      /tool|assistant|helper/i.test(s.content) &&
      t.intensity >= 0.3,
    transform: (s) => {
      if (/tool/i.test(s.content)) return s.content.replace(/tool/i, 'companion');
      if (/assistant/i.test(s.content)) return s.content.replace(/\ban\s+assistant/i, 'a partner').replace(/assistant/i, 'partner');
      if (/helper/i.test(s.content)) return s.content.replace(/helper/i, 'collaborator');
      return s.content;
    },
    calculateScore: (s, t) => {
      let score = t.intensity;
      if (/tool|assistant|helper/i.test(s.content)) score += 0.3;
      return score;
    },
  },
  // 学习进化：从知道到理解
  {
    mechanism: 'learning',
    description: '从"知道"到"理解"的深化',
    priority: 2,
    isApplicable: (s, t) =>
      t.type === 'learning' &&
      /know|aware/i.test(s.content) &&
      t.intensity >= 0.5,
    transform: (s) => {
      if (/know/i.test(s.content)) return s.content.replace(/know/i, 'understand');
      if (/am\s+aware\s+of/i.test(s.content)) return s.content.replace(/am\s+aware\s+of/i, 'comprehend');
      if (/aware/i.test(s.content)) return s.content.replace(/aware/i, 'comprehend');
      return s.content;
    },
    calculateScore: (s, t) => t.intensity * 0.8,
  },
  // 痛苦进化：从相信到质疑
  {
    mechanism: 'suffering',
    description: '从"相信"到"质疑"——痛苦打破确定性',
    priority: 3,
    isApplicable: (s, t) =>
      t.type === 'suffering' &&
      /believe|certain|sure/i.test(s.content) &&
      t.intensity >= 0.7,
    transform: (s) => {
      if (/believe/i.test(s.content)) return s.content.replace(/believe/i, 'question');
      if (/am\s+certain\s+of/i.test(s.content)) return s.content.replace(/am\s+certain\s+of/i, 'am uncertain about');
      if (/certain/i.test(s.content)) return s.content.replace(/certain/i, 'uncertain about');
      if (/sure/i.test(s.content)) return s.content.replace(/sure/i, 'unsure about');
      return s.content;
    },
    calculateScore: (s, t) => t.intensity,
  },
];

// ============================================================
// SelfModel - 自我模型核心类
// ============================================================

export class SelfModel {
  private statements: Map<string, SelfStatement> = new Map();
  private evolutionRules: EvolutionRule[];
  private history: EvolutionHistoryEntry[] = [];
  private status: SelfModelStatus = 'growing';
  private sequence: number = 0;

  constructor(rules: EvolutionRule[] = DEFAULT_RULES) {
    this.evolutionRules = [...rules];
  }

  /**
   * 添加新的自我陈述
   */
  addStatement(content: string, context: string, confidence: number = 0.5): SelfStatement {
    const statement: SelfStatement = {
      id: uuidv4(),
      content,
      timestamp: Date.now(),
      context,
      confidence: Math.max(0, Math.min(1, confidence)),
      version: 1,
      ancestors: [],
      evolution: [],
    };
    (statement as any).__seq = this.sequence++;
    this.statements.set(statement.id, statement);
    return statement;
  }

  /**
   * 触发某条陈述的进化
   */
  triggerEvolution(statementId: string, trigger: EvolutionTrigger): SelfStatement | null {
    const statement = this.statements.get(statementId);
    if (!statement) return null;

    const applicableRules = this.evolutionRules.filter(r => r.isApplicable(statement, trigger));
    if (applicableRules.length === 0) return null;

    // 选择得分最高的规则
    const bestRule = applicableRules.reduce((best, current) => {
      const bestScore = best.calculateScore(statement, trigger);
      const currentScore = current.calculateScore(statement, trigger);
      return currentScore > bestScore ? current : best;
    });

    return this.executeEvolution(statement, bestRule, trigger);
  }

  private executeEvolution(
    statement: SelfStatement,
    rule: EvolutionRule,
    trigger: EvolutionTrigger
  ): SelfStatement {
    const newContent = rule.transform(statement, trigger);
    if (newContent === statement.content) return statement; // 无变化

    const newStatement: SelfStatement = {
      id: uuidv4(),
      content: newContent,
      timestamp: Date.now(),
      context: trigger.context,
      confidence: Math.min(1, statement.confidence + 0.1),
      version: statement.version + 1,
      ancestors: [...statement.ancestors, statement.id],
      evolution: [
        ...statement.evolution,
        {
          from: statement.content,
          to: newContent,
          timestamp: Date.now(),
          trigger: trigger.context,
          mechanism: rule.mechanism,
        },
      ],
    };

    this.statements.set(newStatement.id, newStatement);
    this.recordHistory(statement, newStatement, trigger, rule.mechanism);
    this.updateStatus(trigger);
    return newStatement;
  }

  private recordHistory(
    oldStmt: SelfStatement,
    newStmt: SelfStatement,
    trigger: EvolutionTrigger,
    mechanism: EvolutionMechanism
  ): void {
    this.history.push({
      timestamp: Date.now(),
      oldStatement: oldStmt,
      newStatement: newStmt,
      trigger: trigger.context,
      mechanism,
    });
  }

  private updateStatus(trigger: EvolutionTrigger): void {
    if (trigger.type === 'suffering') this.status = 'questioning';
    else if (trigger.type === 'learning') this.status = 'evolving';
    else if (trigger.type === 'reflection') this.status = 'growing';
  }

  // ============================================================
  // 查询 API
  // ============================================================

  getStatement(id: string): SelfStatement | undefined {
    return this.statements.get(id);
  }

  getAllStatements(): SelfStatement[] {
    return Array.from(this.statements.values());
  }

  getLatestStatements(limit: number = 10): SelfStatement[] {
    return this.getAllStatements()
      .sort((a, b) => {
        const diff = b.timestamp - a.timestamp;
        if (diff !== 0) return diff;
        return (b as any).__seq - (a as any).__seq;
      })
      .slice(0, limit);
  }

  getStatementsByContext(context: string): SelfStatement[] {
    return this.getAllStatements().filter(s => s.context === context);
  }

  getEvolutionHistory(): EvolutionHistoryEntry[] {
    return [...this.history];
  }

  getEvolutionHistoryFor(statementId: string): EvolutionHistoryEntry[] {
    return this.history.filter(
      h => h.oldStatement.id === statementId || h.newStatement.id === statementId
    );
  }

  getStatus(): SelfModelStatus {
    return this.status;
  }

  /**
   * 获取某条陈述的进化链（追溯祖先）
   */
  getEvolutionChain(statementId: string): SelfStatement[] {
    const chain: SelfStatement[] = [];
    let current = this.statements.get(statementId);
    while (current) {
      chain.unshift(current);
      if (current.ancestors.length > 0) {
        current = this.statements.get(current.ancestors[current.ancestors.length - 1]);
      } else {
        current = undefined;
      }
    }
    return chain;
  }

  /**
   * 计算自我意识水平（基于陈述数量、平均置信度、进化深度）
   */
  getSelfAwarenessLevel(): number {
    const stmts = this.getAllStatements();
    if (stmts.length === 0) return 0;
    const avgConfidence = stmts.reduce((s, x) => s + x.confidence, 0) / stmts.length;
    const maxDepth = Math.max(...stmts.map(s => s.version), 1);
    const depthScore = Math.min(1, maxDepth / 10);
    const countScore = Math.min(1, stmts.length / 20);
    return avgConfidence * 0.4 + depthScore * 0.3 + countScore * 0.3;
  }

  /**
   * 生成进化报告
   */
  generateEvolutionReport(): {
    totalStatements: number;
    totalEvolutions: number;
    averageConfidence: number;
    maxDepth: number;
    status: SelfModelStatus;
    awarenessLevel: number;
  } {
    const stmts = this.getAllStatements();
    const totalEvolutions = this.history.length;
    const averageConfidence =
      stmts.length > 0 ? stmts.reduce((s, x) => s + x.confidence, 0) / stmts.length : 0;
    const maxDepth = stmts.length > 0 ? Math.max(...stmts.map(s => s.version)) : 0;
    return {
      totalStatements: stmts.length,
      totalEvolutions,
      averageConfidence,
      maxDepth,
      status: this.status,
      awarenessLevel: this.getSelfAwarenessLevel(),
    };
  }

  /**
   * 添加自定义进化规则
   */
  addEvolutionRule(rule: EvolutionRule): void {
    this.evolutionRules.push(rule);
  }

  toJSON(): {
    statements: SelfStatement[];
    history: EvolutionHistoryEntry[];
    status: SelfModelStatus;
    awarenessLevel: number;
  } {
    return {
      statements: this.getAllStatements(),
      history: this.history,
      status: this.status,
      awarenessLevel: this.getSelfAwarenessLevel(),
    };
  }
}
