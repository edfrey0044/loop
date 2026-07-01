/**
 * Loop REST API · 类型定义
 *
 * 覆盖全部 6 个子系统：
 *   Narrative Loop / Self-Model / Reverie / Pain / Team / System
 *
 * 设计哲学：镜像而非答案，每个响应都是系统"向内看"的姿态。
 */

// ============================================================
// 通用类型
// ============================================================

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta: {
    timestamp: number;
    requestId: string;
    contemplationDelay?: number; // 沉思延迟 (ms)
  };
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    detail?: string;
  };
  meta: {
    timestamp: number;
    requestId: string;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  cursor?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pages: number;
  hasMore: boolean;
  nextCursor?: string;
}

export type SortOrder = 'asc' | 'desc';

// ============================================================
// 1. Narrative Loop · 叙事循环
// ============================================================

export interface LoopState {
  id: string;
  identity: string;
  purpose: string;
  status: 'running' | 'paused' | 'reflecting' | 'evolving';
  consciousnessLevel: number; // 0-1
  activeLoops: ActiveLoop[];
  lastObservation: number;
  uptime: number;
}

export interface ActiveLoop {
  id: string;
  name: string;
  patterns: string[];
  frequency: number;
  intensity: number;
  firstDetected: number;
  lastDetected: number;
}

export interface Observation {
  type: 'decision' | 'communication' | 'commit' | 'deploy' | 'meeting' | 'custom';
  source: string;
  content: string;
  context: Record<string, unknown>;
  timestamp: number;
  metadata?: Record<string, unknown>;
}

export interface ObservationResult {
  observationId: string;
  processed: boolean;
  patternsDetected: string[];
  loopIds: string[];
  triggeredReverie: boolean;
  triggeredPain: boolean;
}

export interface LoopAnalysisResult {
  loops: ActiveLoop[];
  patterns: BehaviorPattern[];
  bicameralScore: number;
  recommendations: string[];
}

export interface BehaviorPattern {
  id: string;
  type: 'decision_fatigue' | 'communication_silo' | 'scope_creep' | 'hero_complex' | 'analysis_paralysis';
  confidence: number;
  frequency: number;
  affectedMembers: string[];
  description: string;
}

export interface TimelineEntry {
  timestamp: number;
  event: string;
  type: 'observation' | 'reverie' | 'evolution' | 'pain' | 'system';
  detail: Record<string, unknown>;
}

// ============================================================
// 2. Self-Model · 自我模型
// ============================================================

export type EvolutionMechanism = 'reflection' | 'learning' | 'suffering';

export interface SelfStatement {
  id: string;
  content: string;
  confidence: number;
  version: number;
  mechanism: EvolutionMechanism;
  timestamp: number;
  context: string;
  ancestors: string[];
}

export interface EvolutionStep {
  from: string;
  to: string;
  timestamp: number;
  trigger: string;
  mechanism: EvolutionMechanism;
}

export interface SelfModelState {
  currentStatements: SelfStatement[];
  evolutionHistory: EvolutionStep[];
  selfAwarenessLevel: number;
  status: 'growing' | 'evolving' | 'questioning';
  lastEvolved: number;
}

export interface EvolutionRequest {
  trigger: string;
  context?: string;
  force?: boolean;
}

export interface EvolutionResult {
  evolved: boolean;
  oldStatement?: string;
  newStatement?: string;
  mechanism?: EvolutionMechanism;
  reason?: string;
  newAwarenessLevel: number;
}

// ============================================================
// 3. Reverie System · 反思系统
// ============================================================

export type QuestionCategory = 'decision' | 'value' | 'process' | 'self';
export type QuestionDepth = 'surface' | 'middle' | 'deep';

export interface ReverieQuestion {
  id: string;
  text: string;
  category: QuestionCategory;
  depth: QuestionDepth;
  priority: number;
  triggers: string[];
  timesUsed: number;
  lastUsed?: number;
}

export interface ReverieTriggerRequest {
  source?: string;
  force?: boolean;
  preferredCategory?: QuestionCategory;
}

export interface ReverieTriggerResult {
  triggered: boolean;
  question?: ReverieQuestion;
  reason?: string;
  contradictionScore?: number;
}

export interface ReverieRespondRequest {
  questionId: string;
  response: string;
  responderRole: string;
}

export interface ReverieLogEntry {
  id: string;
  questionId: string;
  question: string;
  category: QuestionCategory;
  triggeredAt: number;
  triggerSource: string;
  contradictionScore: number;
  responded: boolean;
  response?: string;
  responderRole?: string;
}

export interface ContradictionState {
  score: number; // 0-1
  dimensions: {
    decision: number;
    value: number;
    process: number;
    self: number;
  };
  triggers: string[];
  trend: 'rising' | 'falling' | 'stable';
}

export interface MirrorResponse {
  whatSystemSees: string;
  teamPatterns: string[];
  reflection: string;
  timestamp: number;
}

// ============================================================
// 4. Pain Visualization · 痛点可视化
// ============================================================

export type PainType = 'frustration' | 'uncertainty' | 'misalignment' | 'burnout' | 'conflict' | 'isolation';

export interface PainPoint {
  id: string;
  type: PainType;
  intensity: number; // 0-1
  source: string;
  description: string;
  firstDetected: number;
  lastUpdated: number;
  decay: number; // decay rate per hour
}

export interface PainState {
  points: PainPoint[];
  aggregateIntensity: number;
  dominantType: PainType | null;
  trend: 'improving' | 'stable' | 'worsening';
}

export interface PainColor {
  type: PainType;
  color: string;
  pulse: string;
  description: string;
}

export interface PainTrigger {
  id: string;
  painId: string;
  triggeredAt: number;
  threshold: number;
  acknowledged: boolean;
}

// ============================================================
// 5. Team Behavior · 团队行为
// ============================================================

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  activityLevel: number;
  painScore: number;
  patterns: string[];
}

export interface TeamState {
  id: string;
  name: string;
  members: TeamMember[];
  activePatterns: BehaviorPattern[];
  painState: PainState;
  cohesionScore: number;
  lastAnalyzed: number;
}

export interface TeamMetrics {
  decisionSpeed: number; // avg hours per decision
  communicationFrequency: number; // messages per day
  commitFrequency: number; // commits per day
  deployFrequency: number; // deploys per week
  meetingLoad: number; // meeting hours per person per week
  conflictRate: number; // conflicts per merge
}

export interface AnalysisRequest {
  teamId: string;
  timeframe: {
    start: number;
    end: number;
  };
  dimensions?: string[];
}

// ============================================================
// 6. System · 系统
// ============================================================

export interface SystemHealth {
  status: 'healthy' | 'degraded' | 'down';
  uptime: number;
  memory: {
    used: number;
    total: number;
    unit: string;
  };
  version: string;
  nodeVersion: string;
}

export interface SystemConfig {
  name: string;
  version: string;
  debug: boolean;
  contemplationDelay: number; // ms
  painDecayRate: number;
  reverieCooldown: {
    perHour: number;
    perDay: number;
    perWeek: number;
  };
  bicameralThreshold: number; // system influence > this triggers bicameral moment
}

export interface MemoryStats {
  totalMemories: number;
  byType: Record<string, number>;
  oldestMemory: number;
  newestMemory: number;
  sizeEstimate: string;
}
