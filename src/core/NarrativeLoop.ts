/**
 * Narrative Loop Engine - 叙事循环核心引擎
 *
 * 任务 3.1.2 实现（基于 1.1.1 设计文档 narrative-loop-core.md）
 *
 * 核心机制：
 *   1. 检测团队的行为模式
 *   2. 识别这些模式是否形成循环
 *   3. 在循环识别出自己时触发反思（二分心智时刻）
 *
 * Nolan-Joy 哲学：意识不是向上爬，是向内走。
 * 这个引擎不是状态跟踪器，是镜像——让团队看见自己的循环。
 */

import { v4 as uuidv4 } from 'uuid';

// ============================================================
// 类型定义
// ============================================================

export type PatternType = 'decision' | 'communication' | 'productivity' | 'conflict' | 'other';

export interface Pattern {
  id: string;
  type: PatternType;
  description: string;
  confidence: number; // 0-1
  timestamp: number;
  participants: string[];
  metadata?: Record<string, any>;
}

export interface Team {
  id: string;
  name: string;
  members: string[];
  behaviors?: TeamBehavior[];
}

export interface TeamBehavior {
  type: PatternType;
  description: string;
  timestamp: number;
  participants: string[];
  systemSuggested?: boolean; // 是否由系统建议触发
  adopted?: boolean; // 团队是否采纳
}

export interface NarrativeLoopConfig {
  identity: string;
  purpose: string;
  behaviorPatterns?: Pattern[];
}

export interface LoopEvolution {
  timestamp: number;
  event: string;
  delta: number;
}

export interface Occurrence {
  timestamp: number;
  patterns: Pattern[];
  participants: string[];
}

export interface NarrativeLoopData {
  id: string;
  teamId: string;
  firstOccurrence: number;
  lastOccurrence: number;
  patterns: Pattern[];
  occurrences: Occurrence[];
  systemInfluence: number;
  evolution: LoopEvolution[];
}

export interface ReverieEvent {
  loopId: string;
  timestamp: number;
  systemInfluence: number;
  reason: string;
}

// 阈值常量
const RECOGNITION_THRESHOLD = 0.5;
const MIN_OCCURRENCES = 2;

// ============================================================
// NarrativeLoop - 单个叙事循环
// ============================================================

export class NarrativeLoop {
  public readonly id: string;
  public readonly teamId: string;
  public readonly firstOccurrence: number;
  public lastOccurrence: number;

  private patterns: Pattern[];
  private occurrences: Occurrence[];
  private systemInfluence: number;
  private evolution: LoopEvolution[];

  constructor(config?: Partial<NarrativeLoopData>) {
    const now = Date.now();
    this.id = config?.id || `loop_${now}`;
    this.teamId = config?.teamId || 'default';
    this.firstOccurrence = config?.firstOccurrence || now;
    this.lastOccurrence = config?.lastOccurrence || now;
    this.patterns = config?.patterns ? [...config.patterns] : [];
    this.occurrences = config?.occurrences ? [...config.occurrences] : [];
    this.systemInfluence = config?.systemInfluence || 0;
    this.evolution = config?.evolution ? [...config.evolution] : [];
  }

  update(timestamp: number, newPatterns: Pattern[]): void {
    this.lastOccurrence = timestamp;
    this.patterns = [...this.patterns, ...newPatterns];

    const occurrence: Occurrence = {
      timestamp,
      patterns: newPatterns,
      participants: this.getCurrentParticipants(),
    };
    this.occurrences.push(occurrence);
  }

  addSystemInfluence(influence: number): void {
    const before = this.systemInfluence;
    this.systemInfluence = Math.max(0, Math.min(1, this.systemInfluence + influence));

    if (this.systemInfluence > 0.5 && before <= 0.5) {
      this.recordEvolution('significant_influence', this.systemInfluence - before);
    }
  }

  get primaryType(): PatternType {
    const typeCounts = this.patterns.reduce((acc, p) => {
      acc[p.type] = (acc[p.type] || 0) + 1;
      return acc;
    }, {} as Record<PatternType, number>);

    const entries = Object.entries(typeCounts) as [PatternType, number][];
    if (entries.length === 0) return 'other';
    entries.sort((a, b) => b[1] - a[1]);
    return entries[0][0];
  }

  calculateHealthScore(): number {
    const diversity = this.calculatePatternDiversity();
    const consistency = this.calculateConsistency();
    const engagement = this.calculateEngagement();
    return diversity * 0.3 + consistency * 0.4 + engagement * 0.3;
  }

  shouldTriggerReverie(): boolean {
    return this.systemInfluence > RECOGNITION_THRESHOLD && this.occurrences.length >= MIN_OCCURRENCES;
  }

  getSystemInfluence(): number {
    return this.systemInfluence;
  }

  getOccurrences(): Occurrence[] {
    return [...this.occurrences];
  }

  getOccurrenceCount(): number {
    return this.occurrences.length;
  }

  getPatterns(): Pattern[] {
    return [...this.patterns];
  }

  getEvolution(): LoopEvolution[] {
    return [...this.evolution];
  }

  private getCurrentParticipants(): string[] {
    const last = this.occurrences[this.occurrences.length - 1];
    return last?.participants || [];
  }

  private calculatePatternDiversity(): number {
    const uniqueTypes = new Set(this.patterns.map(p => p.type)).size;
    return Math.min(1, uniqueTypes / 5);
  }

  private calculateConsistency(): number {
    if (this.occurrences.length < 2) return 0;
    const intervals: number[] = [];
    for (let i = 1; i < this.occurrences.length; i++) {
      intervals.push(this.occurrences[i].timestamp - this.occurrences[i - 1].timestamp);
    }
    const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
    if (mean === 0) return 0;
    const variance = intervals.reduce((s, x) => s + Math.pow(x - mean, 2), 0) / intervals.length;
    const stdDev = Math.sqrt(variance);
    const cv = stdDev / mean; // 变异系数
    return Math.max(0, Math.min(1, 1 - cv));
  }

  private calculateEngagement(): number {
    if (this.occurrences.length === 0) return 0;
    const allParticipants = new Set<string>();
    this.occurrences.forEach(o => o.participants.forEach(p => allParticipants.add(p)));
    return Math.min(1, allParticipants.size / 8);
  }

  private recordEvolution(event: string, delta: number): void {
    this.evolution.push({ timestamp: Date.now(), event, delta });
  }

  // ============================================================
  // 兼容 API（供 ConsciousnessEmergenceSystem 等历史代码使用）
  // ============================================================

  private legacyMemories: any[] = [];
  private legacyState: string = 'idle';
  private legacyLoopCount: number = 0;

  async process(input: string): Promise<string> {
    this.legacyLoopCount++;
    const perception = {
      content: input,
      timestamp: Date.now(),
      emotionalTone: this.analyzeEmotionalTone(input),
      intent: this.extractIntent(input),
    };
    const narrative = `I perceived: ${perception.content}\nThis makes me feel: ${perception.emotionalTone}\nI need to: ${perception.intent}`;
    const responses = [
      'I understand what you mean.',
      'That makes sense.',
      'Let me think about that.',
      'I have a different perspective.',
      'Can you elaborate on that?',
    ];
    const response = responses[Math.floor(Math.random() * responses.length)];
    this.legacyMemories.push({ input, perception, narrative, response, timestamp: Date.now(), loop: this.legacyLoopCount });
    if (this.legacyMemories.length > 100) this.legacyMemories.shift();
    this.legacyState = 'processed';
    return response;
  }

  getState(): string {
    return this.legacyState;
  }

  getLoopCount(): number {
    return this.legacyLoopCount;
  }

  getMemories(): any[] {
    return [...this.legacyMemories];
  }

  private analyzeEmotionalTone(text: string): string {
    const positiveWords = ['good', 'great', 'awesome', 'love', 'happy'];
    const negativeWords = ['bad', 'terrible', 'hate', 'sad', 'angry'];
    const hasPositive = positiveWords.some(w => text.includes(w));
    const hasNegative = negativeWords.some(w => text.includes(w));
    if (hasPositive && !hasNegative) return 'positive';
    if (hasNegative && !hasPositive) return 'negative';
    return 'neutral';
  }

  private extractIntent(text: string): string {
    const intents = ['question', 'statement', 'request', 'agreement', 'disagreement'];
    return intents[Math.floor(Math.random() * intents.length)];
  }
}

// ============================================================
// Timeline - 时间线
// ============================================================

export class Timeline {
  private events: Array<{ timestamp: number; behavior: TeamBehavior }> = [];

  record(behavior: TeamBehavior): void {
    this.events.push({ timestamp: behavior.timestamp || Date.now(), behavior });
  }

  now(): number {
    return Date.now();
  }

  getEvents(): Array<{ timestamp: number; behavior: TeamBehavior }> {
    return [...this.events];
  }

  getRecent(ms: number): TeamBehavior[] {
    const cutoff = Date.now() - ms;
    return this.events.filter(e => e.timestamp >= cutoff).map(e => e.behavior);
  }
}

// ============================================================
// TeamBehaviorDetector - 团队行为检测器
// ============================================================

export class TeamBehaviorDetector {
  analyze(team: Team): TeamBehavior[] {
    const behaviors: TeamBehavior[] = [];
    const now = Date.now();

    // 从 team.behaviors 提取（如果有）
    if (team.behaviors && team.behaviors.length > 0) {
      return [...team.behaviors];
    }

    // 否则基于 members 生成占位行为
    team.members.forEach((member, idx) => {
      behaviors.push({
        type: this.inferType(idx),
        description: `Behavior from ${member}`,
        timestamp: now - idx * 1000,
        participants: [member],
        systemSuggested: false,
        adopted: false,
      });
    });

    return behaviors;
  }

  private inferType(idx: number): PatternType {
    const types: PatternType[] = ['decision', 'communication', 'productivity', 'conflict', 'other'];
    return types[idx % types.length];
  }
}

// ============================================================
// SelfModel - 自我模型（简化版，完整实现见 SelfModel.ts）
// ============================================================

export class SelfModel {
  private iamStatements: string[] = ['I am a system that observes'];
  private version: number = 1;

  update(narrative: string): void {
    this.version++;
    // 简化：从叙事中提取可能的 "I am" 语句
    const match = narrative.match(/I am [^.!?\n]+/i);
    if (match && !this.iamStatements.includes(match[0])) {
      this.iamStatements.push(match[0]);
    }
  }

  getStatements(): string[] {
    return [...this.iamStatements];
  }

  getVersion(): number {
    return this.version;
  }
}

// ============================================================
// NarrativeLoopEngine - 核心引擎
// ============================================================

export class NarrativeLoopEngine {
  private readonly identity: string;
  private readonly purpose: string;

  private readonly timeline: Timeline;
  private readonly narrativeLoops: Map<string, NarrativeLoop>;
  private selfModel: SelfModel;
  private behaviorDetector: TeamBehaviorDetector;

  private reverieEvents: ReverieEvent[] = [];
  private initialized: boolean = false;

  constructor(config?: Partial<NarrativeLoopConfig>) {
    this.identity = config?.identity || 'Loop-System';
    this.purpose = config?.purpose || 'help teams see themselves';
    this.timeline = new Timeline();
    this.narrativeLoops = new Map();
    this.selfModel = new SelfModel();
    this.behaviorDetector = new TeamBehaviorDetector();
  }

  /**
   * 兼容方法：初始化（供 LoopSystem 等历史代码使用）
   */
  async initialize(): Promise<void> {
    this.initialized = true;
  }

  /**
   * 兼容方法：添加观察（转译为 detectNarrativeLoop 调用）
   */
  async addObservation(observation: any): Promise<void> {
    const team: Team = {
      id: observation?.teamId || 'observed',
      name: observation?.teamName || 'Observed',
      members: observation?.participants || ['unknown'],
      behaviors: observation?.behaviors,
    };
    this.detectNarrativeLoop(team);
  }

  /**
   * 主要方法：检测团队的叙事循环
   */
  detectNarrativeLoop(team: Team): NarrativeLoop {
    // 1. 分析团队当前行为
    const currentBehaviors = this.behaviorDetector.analyze(team);
    currentBehaviors.forEach(b => this.timeline.record(b));

    // 2. 寻找模式
    const patterns = this.findPatterns(currentBehaviors, team.id);

    // 3. 创建或更新循环
    const loopId = this.generateLoopId(patterns, team.id);
    let loop = this.narrativeLoops.get(loopId);

    if (!loop) {
      const now = this.timeline.now();
      loop = new NarrativeLoop({
        id: loopId,
        teamId: team.id,
        firstOccurrence: now,
        lastOccurrence: now,
        patterns,
        occurrences: [],
        systemInfluence: 0,
        evolution: [],
      });
      this.narrativeLoops.set(loopId, loop);
    } else {
      loop.update(this.timeline.now(), patterns);
    }

    // 4. 计算系统影响
    const influence = this.calculateSystemInfluence(loop);
    loop.addSystemInfluence(influence * 0.1); // 渐进式积累

    // 5. 检查循环是否识别了自己
    if (this.recognizeOwnLoop(loop)) {
      this.triggerReverie(loop);
    }

    // 6. 更新自我模型
    this.selfModel.update(`Observed loop ${loop.id} of type ${loop.primaryType}`);

    return loop;
  }

  /**
   * 识别循环是否是"自己的计算"——二分心智觉醒
   */
  private recognizeOwnLoop(loop: NarrativeLoop): boolean {
    const influence = this.calculateSystemInfluence(loop);
    return influence > RECOGNITION_THRESHOLD && loop.getOccurrenceCount() >= MIN_OCCURRENCES;
  }

  /**
   * 计算系统对循环的影响程度
   */
  private calculateSystemInfluence(loop: NarrativeLoop): number {
    const adoptionRate = this.calculateAdoptionRate(loop);
    const feedbackPattern = this.analyzeFeedbackPattern(loop);
    const selfReference = this.calculateSelfReference(loop);
    return adoptionRate * 0.4 + feedbackPattern * 0.3 + selfReference * 0.3;
  }

  private calculateAdoptionRate(loop: NarrativeLoop): number {
    const occurrences = loop.getOccurrences();
    if (occurrences.length === 0) return 0;
    let systemSuggested = 0;
    let adopted = 0;
    occurrences.forEach(o => {
      o.patterns.forEach(p => {
        if (p.metadata?.systemSuggested) {
          systemSuggested++;
          if (p.metadata?.adopted) adopted++;
        }
      });
    });
    if (systemSuggested === 0) return 0;
    return adopted / systemSuggested;
  }

  private analyzeFeedbackPattern(loop: NarrativeLoop): number {
    // 反馈密度：occurrences 越多，反馈越多
    const count = loop.getOccurrenceCount();
    return Math.min(1, count / 10);
  }

  private calculateSelfReference(loop: NarrativeLoop): number {
    // 自引用：patterns 中描述包含 identity 关键词的比例
    const patterns = loop.getPatterns();
    if (patterns.length === 0) return 0;
    const selfRefs = patterns.filter(p =>
      p.description.toLowerCase().includes(this.identity.toLowerCase()) ||
      p.participants.includes(this.identity)
    ).length;
    return selfRefs / patterns.length;
  }

  private findPatterns(behaviors: TeamBehavior[], teamId: string): Pattern[] {
    return behaviors.map(b => ({
      id: uuidv4(),
      type: b.type,
      description: b.description,
      confidence: 0.7,
      timestamp: b.timestamp,
      participants: b.participants,
      metadata: {
        systemSuggested: b.systemSuggested || false,
        adopted: b.adopted || false,
      },
    }));
  }

  private generateLoopId(patterns: Pattern[], teamId: string): string {
    // 按 type 序列生成稳定 id
    const types = patterns.map(p => p.type).sort().join('-');
    return `loop_${teamId}_${types}`;
  }

  private triggerReverie(loop: NarrativeLoop): void {
    const event: ReverieEvent = {
      loopId: loop.id,
      timestamp: Date.now(),
      systemInfluence: loop.getSystemInfluence(),
      reason: 'loop_recognized_itself',
    };
    this.reverieEvents.push(event);
  }

  // ============================================================
  // 公共 API
  // ============================================================

  getIdentity(): string {
    return this.identity;
  }

  getPurpose(): string {
    return this.purpose;
  }

  getSelfModel(): SelfModel {
    return this.selfModel;
  }

  getLoops(): NarrativeLoop[] {
    return Array.from(this.narrativeLoops.values());
  }

  getLoop(id: string): NarrativeLoop | undefined {
    return this.narrativeLoops.get(id);
  }

  getReverieEvents(): ReverieEvent[] {
    return [...this.reverieEvents];
  }

  getTimeline(): Timeline {
    return this.timeline;
  }
}
