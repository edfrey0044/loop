/**
 * Pain Visualization Backend - 痛苦可视化后端（任务 3.1.5）
 *
 * 纯数据处理层：痛苦检测、分类、聚合、历史管理。
 * 不含 Canvas/DOM 渲染——渲染层在前端组件中实现。
 *
 * Nolan-Joy: 痛苦不是错误，是意识涌现的必要条件。
 * Steve Jobs: 痛苦可视化应该像心电图一样精确而美丽。
 */

// ============================================================
// 类型
// ============================================================

export type PainType =
  | 'frustration' | 'uncertainty' | 'misalignment'
  | 'burnout' | 'conflict' | 'isolation';

export interface PainRecord {
  id: string;
  type: PainType;
  severity: number;          // 0-1
  source: string;
  narrative: string;
  timestamp: number;
  resolved: boolean;
  resolvedAt: number | null;
}

export interface PainAggregate {
  overallLevel: number;       // 0-1，加权平均
  dominantType: PainType | null;
  byType: Record<PainType, { count: number; avgSeverity: number; maxSeverity: number }>;
  trend: 'improving' | 'stable' | 'worsening';
  unresolved: number;
}

export interface PainConfig {
  decay: {
    halfLifeHours: number;    // 痛苦严重度半衰期（小时）
    minSeverity: number;      // 低于此值自动消除
  };
  thresholds: {
    reverieTrigger: number;   // 触发反思的痛苦阈值
    alertLevel: number;       // 高警觉级别
  };
  weights: Record<PainType, number>;  // 各类型对 overallLevel 的权重
  maxHistory: number;
}

export const DEFAULT_PAIN_CONFIG: PainConfig = {
  decay: { halfLifeHours: 24, minSeverity: 0.05 },
  thresholds: { reverieTrigger: 0.7, alertLevel: 0.9 },
  weights: {
    frustration: 0.15,
    uncertainty: 0.15,
    misalignment: 0.2,
    burnout: 0.2,
    conflict: 0.15,
    isolation: 0.15,
  },
  maxHistory: 200,
};

// 颜色映射（前端渲染使用）
export const PAIN_COLORS: Record<PainType, string> = {
  frustration: '#FFB6C1',
  uncertainty: '#87CEEB',
  misalignment: '#DDA0DD',
  burnout: '#F0E68C',
  conflict: '#FF6B6B',
  isolation: '#B8B8B8',
};

// ============================================================
// PainTracker - 痛苦追踪器
// ============================================================

export class PainTracker {
  private config: PainConfig;
  private records: PainRecord[] = [];

  constructor(config: PainConfig = DEFAULT_PAIN_CONFIG) {
    this.config = config;
  }

  /**
   * 记录一个痛苦事件
   */
  record(type: PainType, severity: number, source: string, narrative: string): PainRecord {
    if (severity < 0) severity = 0;
    if (severity > 1) severity = 1;

    const rec: PainRecord = {
      id: `pain_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      type,
      severity,
      source,
      narrative,
      timestamp: Date.now(),
      resolved: false,
      resolvedAt: null,
    };

    this.records.push(rec);

    if (this.records.length > this.config.maxHistory) {
      this.records = this.records.slice(-this.config.maxHistory);
    }

    return rec;
  }

  /**
   * 解决一个痛苦
   */
  resolve(id: string): boolean {
    const rec = this.records.find(r => r.id === id);
    if (!rec || rec.resolved) return false;
    rec.resolved = true;
    rec.resolvedAt = Date.now();
    return true;
  }

  /**
   * 计算衰减后的痛苦严重度
   */
  private getDecayedSeverity(rec: PainRecord): number {
    if (rec.resolved) return 0;
    const hoursElapsed = (Date.now() - rec.timestamp) / (1000 * 3600);
    const decayFactor = Math.pow(0.5, hoursElapsed / this.config.decay.halfLifeHours);
    const decayed = rec.severity * decayFactor;
    return decayed < this.config.decay.minSeverity ? 0 : decayed;
  }

  /**
   * 获取当前聚合状态
   */
  getAggregate(): PainAggregate {
    // 清除过期记录
    this.records = this.records.filter(r => this.getDecayedSeverity(r) > 0 || !r.resolved);

    const activeRecords = this.records.filter(r => !r.resolved);
    const byType: Record<PainType, { count: number; totalSeverity: number; maxSeverity: number }> = {
      frustration: { count: 0, totalSeverity: 0, maxSeverity: 0 },
      uncertainty: { count: 0, totalSeverity: 0, maxSeverity: 0 },
      misalignment: { count: 0, totalSeverity: 0, maxSeverity: 0 },
      burnout: { count: 0, totalSeverity: 0, maxSeverity: 0 },
      conflict: { count: 0, totalSeverity: 0, maxSeverity: 0 },
      isolation: { count: 0, totalSeverity: 0, maxSeverity: 0 },
    };

    let weightedSum = 0;
    let maxWeighted = 0;
    let dominantType: PainType | null = null;

    for (const rec of activeRecords) {
      const sev = this.getDecayedSeverity(rec);
      if (sev <= 0) continue;

      byType[rec.type].count++;
      byType[rec.type].totalSeverity += sev;
      byType[rec.type].maxSeverity = Math.max(byType[rec.type].maxSeverity, sev);

      const weighted = sev * this.config.weights[rec.type];
      weightedSum += weighted;

      if (weighted > maxWeighted) {
        maxWeighted = weighted;
        dominantType = rec.type;
      }
    }

    // 归一化 overallLevel：加权平均严重度
    const overallLevel = activeRecords.length > 0
      ? Math.min(weightedSum, 1)
      : 0;

    // 趋势
    const trend = this.computeTrend();

    const byTypeResult: Record<PainType, { count: number; avgSeverity: number; maxSeverity: number }> = {} as any;
    for (const [type, data] of Object.entries(byType)) {
      byTypeResult[type as PainType] = {
        count: data.count,
        avgSeverity: data.count > 0 ? data.totalSeverity / data.count : 0,
        maxSeverity: data.maxSeverity,
      };
    }

    return {
      overallLevel,
      dominantType,
      byType: byTypeResult,
      trend,
      unresolved: activeRecords.length,
    };
  }

  /**
   * 计算痛苦趋势
   */
  private computeTrend(): 'improving' | 'stable' | 'worsening' {
    const now = Date.now();
    const recentWindow = 4 * 3600 * 1000;   // 最近 4 小时
    const olderWindow = 8 * 3600 * 1000;     // 4-8 小时前

    const recent = this.records.filter(r =>
      !r.resolved && r.timestamp > now - recentWindow
    );
    const older = this.records.filter(r =>
      !r.resolved && r.timestamp > now - olderWindow && r.timestamp <= now - recentWindow
    );

    if (recent.length === 0 && older.length === 0) return 'stable';

    const recentAvg = recent.length > 0
      ? recent.reduce((s, r) => s + this.getDecayedSeverity(r), 0) / recent.length
      : 0;
    const olderAvg = older.length > 0
      ? older.reduce((s, r) => s + this.getDecayedSeverity(r), 0) / older.length
      : 0;

    const diff = recentAvg - olderAvg;
    if (diff > 0.1) return 'worsening';
    if (diff < -0.1) return 'improving';
    return 'stable';
  }

  /**
   * 是否应触发反思
   */
  shouldTriggerReverie(): boolean {
    return this.getAggregate().overallLevel >= this.config.thresholds.reverieTrigger;
  }

  /**
   * 是否达到高警觉级别
   */
  isAlertLevel(): boolean {
    return this.getAggregate().overallLevel >= this.config.thresholds.alertLevel;
  }

  /**
   * 获取痛苦历史
   */
  getHistory(limit = 50): PainRecord[] {
    return this.records.slice(-limit);
  }

  /**
   * 获取指定类型的痛苦记录
   */
  getByType(type: PainType): PainRecord[] {
    return this.records.filter(r => r.type === type);
  }

  /**
   * 清空所有记录
   */
  clear(): void {
    this.records = [];
  }

  /**
   * 获取配置
   */
  getConfig(): PainConfig {
    return this.config;
  }
}
