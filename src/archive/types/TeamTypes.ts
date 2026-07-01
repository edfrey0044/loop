/**
 * Team Types - 团队相关类型定义
 */

// 模式类型枚举
export enum PatternType {
    TEMPORAL = 'temporal',
    INTERACTION = 'interaction',
    DECISION = 'decision',
    EMOTIONAL = 'emotional'
}

// 模式类别枚举
export enum PatternCategory {
    CYCLICAL = 'cyclical',
    TREND = 'trend',
    ANOMALY = 'anomaly',
    STRUCTURAL = 'structural',
    COMMUNITY = 'community',
    FLOW = 'flow',
    SPEED = 'speed',
    QUALITY = 'quality',
    STYLE = 'style',
    IMPACT = 'impact',
    TRAJECTORY = 'trajectory',
    CONTAGION = 'contagion',
    TRIGGER = 'trigger',
    RESILIENCE = 'resilience'
}

// 模式接口
export interface Pattern {
    id: string;
    type: string;
    category: string;
    description: string;
    confidence: number; // 0-1
    timeframe: {
        start: number;
        end: number;
    };
    characteristics: Record<string, any>;
}

// 时间模式接口
export interface TemporalPattern extends Pattern {
    type: 'cyclical' | 'trend' | 'anomaly';
    category: PatternCategory.TEMPORAL | PatternCategory.CYCLICAL | PatternCategory.TREND | PatternCategory.ANOMALY;
    characteristics: {
        period?: string;
        peakHours?: string[];
        consistency?: number;
        direction?: 'upward' | 'downward' | 'stable';
        slope?: number;
        strength?: string;
    };
}

// 交互模式接口
export interface InteractionPattern extends Pattern {
    type: 'structural' | 'community' | 'flow' | 'interaction';
    category: PatternCategory.STRUCTURAL | PatternCategory.COMMUNITY | PatternCategory.FLOW;
    characteristics: {
        centralPersons?: Array<{
            name: string;
            centrality: number;
            role?: string;
            influence?: number;
        }>;
        community?: {
            name: string;
            members: string[];
            collaborationIntensity?: number;
        };
        flowType?: 'information' | 'knowledge' | 'decision' | 'resource';
    };
}

// 决策模式接口
export interface DecisionPattern extends Pattern {
    type: 'speed' | 'quality' | 'style' | 'impact';
    category: PatternCategory.SPEED | PatternCategory.QUALITY | PatternCategory.STYLE | PatternCategory.IMPACT;
    characteristics: {
        frequency?: number;
        trend?: string;
        method?: string;
        style?: string;
        impactType?: 'high' | 'medium' | 'low';
    };
}

// 情绪模式接口
export interface EmotionalPattern extends Pattern {
    type: 'trajectory' | 'contagion' | 'trigger' | 'resilience';
    category: PatternCategory.TRAJECTORY | PatternCategory.CONTAGION | PatternCategory.TRIGGER | PatternCategory.RESILIENCE;
    characteristics: {
        volatility?: number;
        stability?: number;
        spreadRate?: number;
        reach?: number;
        triggerFactors?: string[];
        recoverySpeed?: string;
    };
}

// 团队接口
export interface Team {
    id: string;
    name: string;
    members: TeamMember[];
    size: number;
    domain: string;
    formationTime: number;
    characteristics: Record<string, any>;
}

// 团队成员接口
export interface TeamMember {
    id: string;
    name: string;
    role: string;
    tenure: number; // 任职时间（月）
    skills: string[];
    personalityTraits: string[];
    interactionStyle: string;
    emotionalProfile: string;
}

// 异常接口
export interface Anomaly {
    id: string;
    type: 'frequency' | 'pattern' | 'temporal' | 'behavior';
    severity: 'low' | 'medium' | 'high';
    description: string;
    timestamp: number;
    confidence: number;
    context: Record<string, any>;
}

// 行为模式接口
export interface BehaviorPattern {
    id: string;
    name: string;
    description: string;
    triggers: string[];
    manifestations: string[];
    frequency: number;
    impact: 'positive' | 'neutral' | 'negative';
    pattern: string[]; // 时间序列数据
}

// 社区接口
export interface Community {
    id: string;
    name: string;
    members: string[];
    purpose: string;
    formationTime: number;
    activityLevel: number;
    interactionPatterns: string[];
}

// 交互类型枚举
export enum InteractionType {
    COMMUNICATION = 'communication',
    COLLABORATION = 'collaboration',
    CONFLICT = 'conflict',
    SUPPORT = 'support',
    COMPETITION = 'competition'
}

// 决策方法枚举
export enum DecisionMethod {
    CONSENSUS = 'consensus',
    MAJORITY = 'majority',
    EXPERT = 'expert',
    LEADER = 'leader',
    DATA_DRIVEN = 'data_driven'
}

// 风险等级枚举
export enum RiskLevel {
    LOW = 'low',
    MEDIUM = 'medium',
    HIGH = 'high'
}

// 情绪状态枚举
export enum EmotionalState {
    VERY_POSITIVE = 'very_positive',
    POSITIVE = 'positive',
    NEUTRAL = 'neutral',
    NEGATIVE = 'negative',
    VERY_NEGATIVE = 'very_negative'
}

// 情绪传染方向枚举
export enum ContagionDirection {
    UPWARD = 'upward',
    DOWNWARD = 'downward',
    HORIZONTAL = 'horizontal'
}

// 分析配置接口
export interface AnalysisConfig {
    timeframe: {
        start: number;
        end: number;
    };
    resolution: 'hourly' | 'daily' | 'weekly' | 'monthly';
    minConfidence: number;
    includeHistorical: boolean;
    crossDomainAnalysis: boolean;
}

// 分析结果接口
export interface AnalysisResult {
    teamId: string;
    patterns: Pattern[];
    anomalies: Anomaly[];
    communities: Community[];
    behaviorPatterns: BehaviorPattern[];
    insights: string[];
    recommendations: string[];
    summary: string;
    confidence: number;
    timestamp: number;
}

// 自我模型相关类型
export interface SelfStatement {
    id: string;
    content: string;
    timestamp: number;
    context: string;
    confidence: number;
    version: number;
    ancestors: string[];
    evolution: EvolutionStep[];
}

export interface EvolutionStep {
    from: string;
    to: string;
    timestamp: number;
    trigger: string;
    mechanism: string;
}

export interface EvolutionTrigger {
    type: 'reflection' | 'learning' | 'suffering';
    context: string;
    intensity: number;
    data?: any;
}

export interface EvolutionRule {
    type: string;
    description: string;
    priority: number;
}

export interface EvolutionHistory {
    timestamp: number;
    oldStatement: SelfStatement;
    newStatement: SelfStatement;
    trigger: string;
    similarity: number;
}

export interface EvolutionReport {
    totalEvolution: number;
    averageSimilarity: number;
    mostEvolvedStatement: SelfStatement | null;
    evolutionTrend: 'increasing' | 'decreasing' | 'stable';
}

export interface ReflectionPoint {
    condition: (statement: SelfStatement) => boolean;
    context: string;
    intensity: number;
    data?: any;
}

export enum EvolutionMechanism {
    REFLECTION = 'reflection',
    LEARNING = 'learning',
    SUFFERING = 'suffering'
}

export enum SelfModelStatus {
    GROWING = 'growing',
    STABLE = 'stable',
    EVOLVING = 'evolving',
    QUESTIONING = 'questioning'
}