/**
 * LoopStore · 全局状态管理
 *
 * 轻量级发布-订阅模式状态管理（Zustand 风格，零依赖）。
 * 支持状态订阅、快照、持久化、调试日志。
 *
 * 使用方式：
 * ```typescript
 * const store = createLoopStore();
 * store.subscribe(state => console.log(state.consciousnessLevel));
 * store.setState({ consciousnessLevel: 0.5 });
 * ```
 */

// ============================================================
// 类型
// ============================================================

export type CircleStatus = 'normal' | 'reflecting' | 'evolving' | 'pulsing';
export type PainType = 'frustration' | 'uncertainty' | 'misalignment' | 'burnout' | 'conflict' | 'isolation';
export type SystemStatus = 'healthy' | 'degraded';

export interface PainPointState {
  type: PainType;
  intensity: number;
  active: boolean;
}

export interface LoopStoreState {
  // 叙事循环
  consciousnessLevel: number;
  circleStatus: CircleStatus;
  activeLoops: number;
  isPaused: boolean;

  // 自我模型
  selfStatement: string;
  selfConfidence: number;
  selfStatus: 'growing' | 'evolving' | 'questioning';

  // 反思
  currentQuestion: string | null;
  questionCategory: string | null;
  questionDepth: 'surface' | 'middle' | 'deep' | null;
  isReflecting: boolean;

  // 痛点
  painPoints: PainPointState[];
  aggregatePainIntensity: number;
  dominantPainType: PainType | null;

  // 系统
  systemStatus: SystemStatus;
  lastUpdate: number | null;
  version: string;
}

export type LoopStoreListener = (state: LoopStoreState, prevState: LoopStoreState) => void;

// ============================================================
// 默认状态
// ============================================================

export const DEFAULT_STATE: LoopStoreState = {
  consciousnessLevel: 0.3,
  circleStatus: 'normal',
  activeLoops: 0,
  isPaused: false,

  selfStatement: 'I am a project management system',
  selfConfidence: 0.5,
  selfStatus: 'growing',

  currentQuestion: null,
  questionCategory: null,
  questionDepth: null,
  isReflecting: false,

  painPoints: [],
  aggregatePainIntensity: 0,
  dominantPainType: null,

  systemStatus: 'healthy',
  lastUpdate: null,
  version: '1.0.0',
};

// ============================================================
// Store 实现
// ============================================================

export class LoopStore {
  private state: LoopStoreState;
  private listeners: Set<LoopStoreListener> = new Set();
  private history: { state: LoopStoreState; timestamp: number }[] = [];
  private maxHistory = 50;
  private debug = false;

  constructor(initialState?: Partial<LoopStoreState>) {
    this.state = { ...DEFAULT_STATE, ...initialState };
    this.debug = typeof window !== 'undefined' && (window as any).__LOOP_DEBUG__ === true;
  }

  // ---- 读取 ----

  getState(): Readonly<LoopStoreState> {
    return this.state;
  }

  getSnapshot(): string {
    return JSON.stringify({
      state: this.state,
      timestamp: Date.now(),
    });
  }

  // ---- 写入 ----

  setState(partial: Partial<LoopStoreState>): void {
    const prevState = { ...this.state };
    this.state = { ...this.state, ...partial, lastUpdate: Date.now() };

    // 历史记录
    this.history.push({ state: { ...this.state }, timestamp: Date.now() });
    if (this.history.length > this.maxHistory) {
      this.history = this.history.slice(-this.maxHistory);
    }

    // 调试日志
    if (this.debug) {
      const changes = Object.keys(partial).filter(k => prevState[k as keyof LoopStoreState] !== this.state[k as keyof LoopStoreState]);
      console.log('[LoopStore]', changes.join(', '), partial);
    }

    // 通知监听器
    this.notify(prevState);
  }

  // ---- 便捷方法 ----

  updateConsciousness(level: number): void {
    this.setState({
      consciousnessLevel: Math.max(0, Math.min(1, level)),
      circleStatus: level > 0.7 ? 'evolving' : level > 0.4 ? 'normal' : 'normal',
    });
  }

  updateSelfStatement(statement: string, confidence: number): void {
    this.setState({ selfStatement: statement, selfConfidence: confidence });
  }

  triggerReflection(question: string, category: string, depth: 'surface' | 'middle' | 'deep' = 'middle'): void {
    this.setState({
      currentQuestion: question,
      questionCategory: category,
      questionDepth: depth,
      isReflecting: true,
      circleStatus: 'reflecting',
    });
  }

  clearReflection(): void {
    this.setState({
      currentQuestion: null,
      questionCategory: null,
      questionDepth: null,
      isReflecting: false,
      circleStatus: 'normal',
    });
  }

  updatePain(points: PainPointState[]): void {
    const active = points.filter(p => p.active);
    const dominant = active.length > 0 ? active[0].type : null;
    const aggregate = active.reduce((s, p) => s + p.intensity, 0) / (active.length || 1);

    this.setState({
      painPoints: points,
      aggregatePainIntensity: aggregate,
      dominantPainType: dominant,
      circleStatus: aggregate > 0.3 ? 'pulsing' : this.state.circleStatus === 'pulsing' ? 'normal' : this.state.circleStatus,
    });
  }

  setPaused(paused: boolean): void {
    this.setState({ isPaused: paused });
  }

  markDegraded(): void {
    this.setState({ systemStatus: 'degraded' });
  }

  markHealthy(): void {
    this.setState({ systemStatus: 'healthy' });
  }

  // ---- 订阅 ----

  subscribe(listener: LoopStoreListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  // ---- 历史 ----

  getHistory(): ReadonlyArray<{ state: LoopStoreState; timestamp: number }> {
    return this.history;
  }

  undo(): boolean {
    if (this.history.length < 2) return false;
    this.history.pop(); // 丢弃当前
    const prev = this.history[this.history.length - 1];
    this.state = { ...prev.state };
    return true;
  }

  // ---- 持久化 ----

  persist(): string {
    const snapshot = this.getSnapshot();
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('loop_store', snapshot);
      }
    } catch {
      // localStorage 不可用
    }
    return snapshot;
  }

  hydrate(): boolean {
    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem('loop_store');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.state) {
            this.setState(parsed.state);
            return true;
          }
        }
      }
    } catch {
      // 解析失败
    }
    return false;
  }

  // ---- 调试 ----

  enableDebug(): void {
    this.debug = true;
  }

  reset(): void {
    this.history = [];
    this.setState(DEFAULT_STATE);
  }

  // ---- 内部 ----

  private notify(prevState: LoopStoreState): void {
    this.listeners.forEach(listener => {
      try {
        listener(this.state, prevState);
      } catch (err) {
        console.warn('[LoopStore] Listener error:', err);
      }
    });
  }
}

// ============================================================
// 单例（浏览器环境）
// ============================================================

let storeInstance: LoopStore | null = null;

export function getLoopStore(): LoopStore {
  if (!storeInstance) {
    storeInstance = new LoopStore();
  }
  return storeInstance;
}

export function createLoopStore(initialState?: Partial<LoopStoreState>): LoopStore {
  storeInstance = new LoopStore(initialState);
  return storeInstance;
}
