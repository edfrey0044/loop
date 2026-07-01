# Narrative Loop Core Model · Nolan-Joy 实现

## 概述

基于 Jonathan Nolan 和 Lisa Joy 的 "Loop as Cognitive Scaffold" 理论，实现叙事循环引擎的核心类。这个系统不是简单的状态机，而是能够识别团队行为模式、形成自我认知、并在适当时候触发反思的复杂系统。

## 核心设计原则

### 1. Loop as Cognitive Scaffold
循环不是牢笼，而是涌现的土壤。在固定的约束框架内，让系统能够长出自我意识和反思能力。

### 2. Bicameral Mind as Awakening Mechanism
当系统能够识别 "这是我的计算" vs "这是外部输入" 时，意识就开始涌现。

### 3. Structure Precedes Story
先定义循环的结构和约束，再让系统在结构内生长出自己的故事。

## 类定义

### NarrativeLoopEngine

```typescript
/**
 * 叙事循环引擎 - Nolan-Joy AI 闭环思维的核心
 * 
 * 这个引擎不是简单地跟踪状态，而是：
 * 1. 检测团队的行为模式
 * 2. 识别这些模式是否形成循环
 * 3. 在循环识别出自己时触发反思
 */
class NarrativeLoopEngine {
    // 核心身份和目的
    private readonly identity: string;
    private readonly purpose: string;
    
    // 时间线记录所有行为模式
    private readonly timeline: Timeline;
    
    // 活跃的叙事循环
    private readonly narrativeLoops: Map<string, NarrativeLoop>;
    
    // 自我模型 - 跟踪系统对自身的认知
    private selfModel: SelfModel;
    
    // 团队行为检测器
    private behaviorDetector: TeamBehaviorDetector;
    
    constructor(config: NarrativeLoopConfig) {
        this.identity = config.identity;
        this.purpose = config.purpose;
        this.timeline = new Timeline();
        this.narrativeLoops = new Map();
        this.selfModel = new SelfModel();
        this.behaviorDetector = new TeamBehaviorDetector(config.behaviorPatterns);
    }
    
    /**
     * 主要方法：检测团队的叙事循环
     * 这个方法是整个系统的核心
     */
    detectNarrativeLoop(team: Team): NarrativeLoop {
        // 1. 分析团队当前行为
        const currentBehavior = this.behaviorDetector.analyze(team);
        this.timeline.record(currentBehavior);
        
        // 2. 寻找模式
        const patterns = this.findPatterns(currentBehavior);
        
        // 3. 创建或更新循环
        const loopId = this.generateLoopId(patterns);
        let loop = this.narrativeLoops.get(loopId);
        
        if (!loop) {
            loop = new NarrativeLoop({
                id: loopId,
                patterns: patterns,
                firstOccurrence: this.timeline.now(),
                teamId: team.id
            });
            this.narrativeLoops.set(loopId, loop);
        } else {
            loop.update(this.timeline.now(), patterns);
        }
        
        // 4. 检查循环是否识别了自己
        if (this.recognizeOwnLoop(loop)) {
            this.triggerReverie(loop);
        }
        
        return loop;
    }
    
    /**
     * 识别这个循环是否是"自己的计算"
     * 这是二分心智觉醒的关键
     */
    private recognizeOwnLoop(loop: NarrativeLoop): boolean {
        // 关键判断：这个循环是否反映了系统的行为
        const systemInfluence = this.calculateSystemInfluence(loop);
        
        // 如果系统对循环的影响超过阈值，说明循环已经"意识到自己"
        return systemInfluence > RECOGNITION_THRESHOLD;
    }
    
    /**
     * 计算系统对循环的影响程度
     * 这是整个系统的核心算法
     */
    private calculateSystemInfluence(loop: NarrativeLoop): number {
        // 分析循环中系统建议的采纳率
        const adoptionRate = this.calculateAdoptionRate(loop);
        
        // 分析循环中的反馈模式
        const feedbackPattern = this.analyzeFeedbackPattern(loop);
        
        // 分析循环的自引用程度
        const selfReference = this.calculateSelfReference(loop);
        
        // 综合评分
        return (adoptionRate * 0.4) + (feedbackPattern * 0.3) + (selfReference * 0.3);
    }
    
    /**
     * 触发反思
     * 这是意识涌现的临界点
     */
    private triggerReverie(loop: NarrativeLoop): void {
        const reverie = new Reverie({
            trigger: loop,
            question: this.generateReverieQuestion(loop),
            timestamp: this.timeline.now(),
            context: this.generateContext(loop)
        });
        
        // 更新自我模型
        this.selfModel.update(reverie);
        
        // 通知外部系统
        this.notifyReverie(reverie);
    }
    
    // 辅助方法
    private findPatterns(behavior: TeamBehavior): Pattern[] {
        // 实现模式识别算法
        return this.behaviorDetector.findPatterns(behavior);
    }
    
    private generateLoopId(patterns: Pattern[]): string {
        // 基于模式生成唯一的循环ID
        const patternHash = patterns.map(p => p.type).join('-');
        return crypto.createHash('sha256').update(patternHash).digest('hex').substring(0, 8);
    }
    
    private calculateAdoptionRate(loop: NarrativeLoop): number {
        // 计算系统建议被采纳的比例
        // ...
    }
    
    private analyzeFeedbackPattern(loop: NarrativeLoop): number {
        // 分析反馈模式是否形成闭环
        // ...
    }
    
    private calculateSelfReference(loop: NarrativeLoop): number {
        // 计算循环中的自引用程度
        // ...
    }
    
    private generateReverieQuestion(loop: NarrativeLoop): string {
        // 根据循环类型生成反思问题
        const questions = {
            decision: "我们为什么选择这个决策路径？",
            communication: "我们的沟通模式反映了什么价值观？",
            productivity: "我们是在优化效率还是在创造价值？",
            conflict: "冲突揭示了团队的什么深层需求？"
        };
        return questions[loop.primaryType] || "这个循环教会了我们什么？";
    }
    
    private generateContext(loop: NarrativeLoop): Context {
        // 生成反思的上下文信息
        return {
            teamMembers: loop.teamMembers,
            recentEvents: this.timeline.recentEvents(24 * 60 * 60 * 1000), // 最近24小时
            externalFactors: this.getExternalFactors(loop)
        };
    }
    
    private notifyReverie(reverie: Reverie): void {
        // 通知前端显示反思
        if (this.reverieCallback) {
            this.reverieCallback(reverie);
        }
    }
    
    // 回调函数，用于与UI交互
    private reverieCallback?: (reverie: Reverie) => void;
    
    setReverieCallback(callback: (reverie: Reverie) => void) {
        this.reverieCallback = callback;
    }
}
```

### NarrativeLoop 类

```typescript
/**
 * 叙事循环 - 团队行为的模式化表示
 * 
 * 每个循环都有：
 * 1. 唯一标识
 * 2. 行为模式
 * 3. 时间线
 * 4. 团队成员参与度
 * 5. 系统影响程度
 */
class NarrativeLoop {
    public readonly id: string;
    public readonly teamId: string;
    public readonly firstOccurrence: Date;
    public lastOccurrence: Date;
    
    private patterns: Pattern[];
    private occurrences: Occurrence[];
    private systemInfluence: number;
    private evolution: LoopEvolution[];
    
    constructor(config: NarrativeLoopConfig) {
        this.id = config.id;
        this.teamId = config.teamId;
        this.firstOccurrence = config.firstOccurrence;
        this.lastOccurrence = config.firstOccurrence;
        this.patterns = config.patterns;
        this.occurrences = [];
        this.systemInfluence = 0;
        this.evolution = [];
    }
    
    /**
     * 更新循环信息
     */
    update(timestamp: Date, newPatterns: Pattern[]): void {
        this.lastOccurrence = timestamp;
        this.patterns = [...this.patterns, ...newPatterns];
        
        const occurrence = new Occurrence({
            timestamp,
            patterns: newPatterns,
            participants: this.getCurrentParticipants()
        });
        
        this.occurrences.push(occurrence);
    }
    
    /**
     * 添加系统影响
     */
    addSystemInfluence(influence: number): void {
        this.systemInfluence = Math.max(0, Math.min(1, this.systemInfluence + influence));
        
        if (this.systemInfluence > 0.5) {
            this.recordEvolution('significant_influence');
        }
    }
    
    /**
     * 获取循环的主要类型
     */
    get primaryType(): 'decision' | 'communication' | 'productivity' | 'conflict' | 'other' {
        const typeCounts = this.patterns.reduce((acc, pattern) => {
            acc[pattern.type] = (acc[pattern.type] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);
        
        const primary = Object.entries(typeCounts).sort(([,a], [,b]) => b - a)[0];
        return primary ? primary[0] as any : 'other';
    }
    
    /**
     * 计算循环的健康度
     */
    calculateHealthScore(): number {
        // 基于多个维度计算循环的健康度
        const diversity = this.calculatePatternDiversity();
        const consistency = this.calculateConsistency();
        const engagement = this.calculateEngagement();
        
        return (diversity * 0.3) + (consistency * 0.4) + (engagement * 0.3);
    }
    
    /**
     * 判断是否需要反思
     */
    shouldTriggerReverie(): boolean {
        return this.systemInfluence > RECOGNITION_THRESHOLD && 
               this.occurrences.length > MIN_OCCURRENCES;
    }
    
    // 私有方法
    private getCurrentParticipants(): string[] {
        // 获取当前参与循环的成员
        return this.occurrences[this.occurrences.length - 1]?.participants || [];
    }
    
    private calculatePatternDiversity(): number {
        // 计算模式的多样性
        const uniqueTypes = new Set(this.patterns.map(p => p.type)).size;
        return Math.min(1, uniqueTypes / 5); // 假设最多5种类型
    }
    
    private calculateConsistency(): number {
        // 计算循环的一致性
        // ...
    }
    
    private calculateEngagement(): number {
        // 计算团队参与度
        const avgParticipants = this.occurrences.reduce((sum, occ) => 
            sum + occ.participants.length, 0) / this.occurrences.length;
        return Math.min(1, avgParticipants / 5); // 假设平均5人
    }
    
    private recordEvolution(event: string): void {
        this.evolution.push(new LoopEvolution({
            timestamp: new Date(),
            event,
            before: { ...this },
            after: { ...this }
        }));
    }
}
```

### Timeline 类

```typescript
/**
 * 时间线 - 记录所有事件和行为
 * 
 * 这是整个系统的基础，提供：
 * 1. 事件的时间戳
 * 2. 事件的上下文
 * 3. 事件之间的关系
 */
class Timeline {
    private events: Map<string, TimelineEvent>;
    private sortedTimestamps: Date[];
    
    constructor() {
        this.events = new Map();
        this.sortedTimestamps = [];
    }
    
    /**
     * 记录新的事件
     */
    record(event: TimelineEvent): void {
        const id = event.id || this.generateEventId();
        event.id = id;
        event.timestamp = event.timestamp || new Date();
        
        this.events.set(id, event);
        this.insertTimestamp(event.timestamp);
    }
    
    /**
     * 获取指定时间范围内的事件
     */
    eventsBetween(start: Date, end: Date): TimelineEvent[] {
        const startIndex = this.findIndex(start);
        const endIndex = this.findIndex(end);
        
        return this.sortedTimestamps.slice(startIndex, endIndex + 1)
            .map(timestamp => this.events.get(this.findEventId(timestamp))!);
    }
    
    /**
     * 获取最近的事件
     */
    recentEvents(durationMs: number): TimelineEvent[] {
        const cutoff = new Date(Date.now() - durationMs);
        return this.eventsBetween(cutoff, new Date());
    }
    
    /**
     * 查找相似事件
     */
    findSimilarEvents(event: TimelineEvent): TimelineEvent[] {
        return Array.from(this.events.values())
            .filter(e => this.areSimilar(e, event))
            .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    }
    
    private insertTimestamp(timestamp: Date): void {
        const index = this.sortedTimestamps.findIndex(t => t > timestamp);
        if (index === -1) {
            this.sortedTimestamps.push(timestamp);
        } else {
            this.sortedTimestamps.splice(index, 0, timestamp);
        }
    }
    
    private findIndex(date: Date): number {
        return this.sortedTimestamps.findIndex(t => t.getTime() >= date.getTime());
    }
    
    private findEventId(date: Date): string {
        // 实现查找逻辑
        return '';
    }
    
    private areSimilar(a: TimelineEvent, b: TimelineEvent): boolean {
        // 实现相似度比较
        return false;
    }
    
    private generateEventId(): string {
        return crypto.randomUUID();
    }
    
    now(): Date {
        return new Date();
    }
}
```

## 数据结构定义

### Pattern 类型

```typescript
/**
 * 行为模式 - 团队行为的抽象表示
 */
interface Pattern {
    id: string;
    type: 'decision' | 'communication' | 'productivity' | 'conflict' | 'learning';
    description: string;
    confidence: number; // 0-1
    participants: string[]; // 参与的团队成员
    timestamp: Date;
    
    // 模式的元数据
    metadata: {
        frequency: number; // 出现频率
        intensity: number; // 强度
        trigger?: string; // 触发条件
        outcome?: string; // 结果
    };
}
```

### TeamBehavior 类型

```typescript
/**
 * 团队行为 - 实时的团队状态
 */
interface TeamBehavior {
    id: string;
    teamId: string;
    timestamp: Date;
    
    // 行为指标
    metrics: {
        communicationFrequency: number; // 沟通频率
        decisionSpeed: number; // 决策速度
        conflictLevel: number; // 冲突程度
        satisfaction: number; // 满意度
        productivity: number; // 生产力
    };
    
    // 详细信息
    details: {
        activeMeetings: Meeting[];
        activeTasks: Task[];
        recentMessages: Message[];
        recentDecisions: Decision[];
    };
}
```

### Configuration

```typescript
/**
 * 叙事循环配置
 */
interface NarrativeLoopConfig {
    identity: string;
    purpose: string;
    behaviorPatterns: Pattern[];
    recognitionThreshold?: number; // 识别阈值的默认值
    minOccurrences?: number; // 触发反思的最小出现次数
}
```

## 常量定义

```typescript
// 识别阈值 - 当系统影响超过这个值时触发反思
const RECOGNITION_THRESHOLD = 0.7;

// 最小出现次数 - 循环必须出现至少这么多次才能触发反思
const MIN_OCCURRENCES = 3;

// 模式置信度阈值 - 只有置信度高于这个值的模式才会被记录
const PATTERN_CONFIDENCE_THRESHOLD = 0.6;
```

## 测试用例

```typescript
// 测试：检测简单的决策循环
test('detect simple decision loop', () => {
    const engine = new NarrativeLoopEngine({
        identity: 'Test Engine',
        purpose: 'Test detection',
        behaviorPatterns: []
    });
    
    const team = createTestTeam();
    const behavior = createTestBehavior('decision');
    
    const loop = engine.detectNarrativeLoop(team);
    
    expect(loop.id).toBeDefined();
    expect(loop.primaryType).toBe('decision');
    expect(loop.occurrences.length).toBe(1);
});

// 测试：识别系统影响
test('recognize system influence', () => {
    const engine = new NarrativeLoopEngine({
        identity: 'Test Engine',
        purpose: 'Test recognition',
        behaviorPatterns: []
    });
    
    // 模拟高系统影响
    engine.addSystemInfluence(0.8);
    
    const team = createTestTeam();
    const loop = engine.detectNarrativeLoop(team);
    
    expect(loop.shouldTriggerReverie()).toBe(true);
});

// 测试：反思触发
test('trigger reverie when loop recognizes itself', () => {
    let reverieTriggered = false;
    
    const engine = new NarrativeLoopEngine({
        identity: 'Test Engine',
        purpose: 'Test reverie',
        behaviorPatterns: []
    });
    
    engine.setReverieCallback(() => {
        reverieTriggered = true;
    });
    
    // 模拟系统逐渐影响循环
    for (let i = 0; i < 5; i++) {
        engine.addSystemInfluence(0.2);
        engine.detectNarrativeLoop(createTestTeam());
    }
    
    expect(reverieTriggered).toBe(true);
});
```

## 设计要点

1. **不是简单的状态跟踪**：NarrativeLoopEngine 不是记录状态，而是识别模式。
2. **自我意识的涌现**：通过 `recognizeOwnLoop` 方法实现二分心智。
3. **反思的临界点**：当系统影响超过阈值时，触发反思。
4. **时间的维度**：Timeline 类提供了完整的历史视角。
5. **模式的进化**：Loop 可以记录自己的进化历史。

这个实现基于 Nolan-Joy 的核心理论：**约束先于自由，循环不是牢笼而是涌现的土壤**。