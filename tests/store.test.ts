/**
 * LoopStore 状态管理测试
 */

import { LoopStore, createLoopStore, getLoopStore, DEFAULT_STATE } from '../src/store/useLoopStore';

// ---- localStorage mock (node 环境) ----

const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: jest.fn((key: string) => store[key] ?? null),
    setItem: jest.fn((key: string, value: string) => { store[key] = value; }),
    removeItem: jest.fn((key: string) => { delete store[key]; }),
    clear: jest.fn(() => { store = {}; }),
  };
})();

Object.defineProperty(global, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

describe('LoopStore', () => {
  let store: LoopStore;

  beforeEach(() => {
    store = new LoopStore();
    localStorageMock.getItem.mockClear();
    localStorageMock.setItem.mockClear();
  });

  describe('初始化', () => {
    it('使用默认状态初始化', () => {
      const state = store.getState();
      expect(state.consciousnessLevel).toBe(0.3);
      expect(state.circleStatus).toBe('normal');
      expect(state.activeLoops).toBe(0);
      expect(state.isPaused).toBe(false);
      expect(state.systemStatus).toBe('healthy');
      expect(state.version).toBe('1.0.0');
    });

    it('接受部分初始状态', () => {
      const s = new LoopStore({ consciousnessLevel: 0.7, version: '2.0.0' });
      expect(s.getState().consciousnessLevel).toBe(0.7);
      expect(s.getState().version).toBe('2.0.0');
      expect(s.getState().circleStatus).toBe('normal'); // 仍为默认值
    });

    it('getState 返回只读引用', () => {
      const state = store.getState();
      expect(state.selfStatement).toBe(DEFAULT_STATE.selfStatement);
    });
  });

  describe('setState', () => {
    it('更新部分状态并自动设置 lastUpdate', () => {
      store.setState({ consciousnessLevel: 0.5 });
      expect(store.getState().consciousnessLevel).toBe(0.5);
      expect(store.getState().lastUpdate).toBeGreaterThan(0);
    });

    it('保留未指定的字段', () => {
      store.setState({ consciousnessLevel: 0.8 });
      expect(store.getState().circleStatus).toBe('normal');
    });
  });

  describe('便捷方法', () => {
    it('updateConsciousness 钳制到 [0, 1] 并更新 circleStatus', () => {
      store.updateConsciousness(0.8);
      expect(store.getState().consciousnessLevel).toBe(0.8);
      expect(store.getState().circleStatus).toBe('evolving');

      store.updateConsciousness(0.5);
      expect(store.getState().circleStatus).toBe('normal');

      store.updateConsciousness(-0.3);
      expect(store.getState().consciousnessLevel).toBe(0);

      store.updateConsciousness(1.5);
      expect(store.getState().consciousnessLevel).toBe(1);
    });

    it('updateSelfStatement 更新陈述和置信度', () => {
      store.updateSelfStatement('I help teams', 0.9);
      expect(store.getState().selfStatement).toBe('I help teams');
      expect(store.getState().selfConfidence).toBe(0.9);
    });

    it('triggerReflection 设置反思状态', () => {
      store.triggerReflection('Who am I?', 'self', 'deep');
      expect(store.getState().currentQuestion).toBe('Who am I?');
      expect(store.getState().questionCategory).toBe('self');
      expect(store.getState().questionDepth).toBe('deep');
      expect(store.getState().isReflecting).toBe(true);
      expect(store.getState().circleStatus).toBe('reflecting');
    });

    it('clearReflection 清除反思状态', () => {
      store.triggerReflection('What is this?', 'value', 'surface');
      store.clearReflection();
      expect(store.getState().currentQuestion).toBeNull();
      expect(store.getState().isReflecting).toBe(false);
      expect(store.getState().circleStatus).toBe('normal');
    });

    it('updatePain 计算聚合强度和主导类型', () => {
      store.updatePain([
        { type: 'frustration', intensity: 0.8, active: true },
        { type: 'burnout', intensity: 0.4, active: true },
        { type: 'conflict', intensity: 0.2, active: false },
      ]);
      const s = store.getState();
      expect(s.dominantPainType).toBe('frustration');
      expect(s.aggregatePainIntensity).toBeCloseTo(0.6); // (0.8 + 0.4) / 2
      expect(s.circleStatus).toBe('pulsing');
    });

    it('updatePain 无激活痛点时清除主导类型', () => {
      store.updatePain([
        { type: 'frustration', intensity: 0.5, active: false },
        { type: 'burnout', intensity: 0.3, active: false },
      ]);
      expect(store.getState().dominantPainType).toBeNull();
      expect(store.getState().aggregatePainIntensity).toBe(0); // no active pains → 0 / 1 = 0
    });

    it('setPaused 切换暂停状态', () => {
      store.setPaused(true);
      expect(store.getState().isPaused).toBe(true);
      store.setPaused(false);
      expect(store.getState().isPaused).toBe(false);
    });

    it('markDegraded / markHealthy 切换系统状态', () => {
      store.markDegraded();
      expect(store.getState().systemStatus).toBe('degraded');
      store.markHealthy();
      expect(store.getState().systemStatus).toBe('healthy');
    });
  });

  describe('订阅', () => {
    it('notifies listeners on state change', () => {
      const fn = jest.fn();
      store.subscribe(fn);
      store.setState({ consciousnessLevel: 0.6 });
      expect(fn).toHaveBeenCalledTimes(1);
      expect(fn).toHaveBeenCalledWith(
        expect.objectContaining({ consciousnessLevel: 0.6 }),
        expect.objectContaining({ consciousnessLevel: 0.3 }),
      );
    });

    it('returns unsubscribe function', () => {
      const fn = jest.fn();
      const unsub = store.subscribe(fn);
      unsub();
      store.setState({ consciousnessLevel: 0.6 });
      expect(fn).not.toHaveBeenCalled();
    });

    it('handles listener errors gracefully', () => {
      const failing = jest.fn(() => { throw new Error('boom'); });
      const working = jest.fn();
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      store.subscribe(failing);
      store.subscribe(working);
      store.setState({ consciousnessLevel: 0.5 });
      expect(working).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalled();
      consoleSpy.mockRestore();
    });

    it('supports multiple listeners', () => {
      const a = jest.fn();
      const b = jest.fn();
      store.subscribe(a);
      store.subscribe(b);
      store.setState({ isPaused: true });
      expect(a).toHaveBeenCalledTimes(1);
      expect(b).toHaveBeenCalledTimes(1);
    });
  });

  describe('历史', () => {
    it('记录状态变更历史', () => {
      store.setState({ consciousnessLevel: 0.4 });
      store.setState({ consciousnessLevel: 0.5 });
      const history = store.getHistory();
      expect(history.length).toBeGreaterThanOrEqual(2);
    });

    it('undo 回退到上一个状态', () => {
      store.setState({ consciousnessLevel: 0.5 });
      store.setState({ consciousnessLevel: 0.7 });
      expect(store.getState().consciousnessLevel).toBe(0.7);
      const result = store.undo();
      expect(result).toBe(true);
      expect(store.getState().consciousnessLevel).toBe(0.5);
    });

    it('undo 无历史时返回 false', () => {
      const result = store.undo();
      expect(result).toBe(false);
    });

    it('历史上限 maxHistory = 50', () => {
      for (let i = 0; i < 60; i++) {
        store.setState({ activeLoops: i });
      }
      expect(store.getHistory().length).toBeLessThanOrEqual(50);
    });
  });

  describe('持久化', () => {
    it('persist 返回 JSON 快照', () => {
      const snap = store.persist();
      expect(() => JSON.parse(snap)).not.toThrow();
      const parsed = JSON.parse(snap);
      expect(parsed.state).toBeDefined();
      expect(parsed.timestamp).toBeGreaterThan(0);
    });

    it('hydrate 从 JSON 恢复状态', () => {
      store.setState({ consciousnessLevel: 0.99, version: 'x' });
      const snap = store.persist();
      localStorageMock.getItem.mockReturnValue(snap);
      const store2 = new LoopStore();
      expect(store2.getState().consciousnessLevel).toBe(0.3);
      const result = store2.hydrate();
      expect(result).toBe(true);
      expect(store2.getState().consciousnessLevel).toBe(0.99);
    });

    it('hydrate 在无存储数据时返回 false', () => {
      localStorageMock.getItem.mockReturnValue(null);
      expect(store.hydrate()).toBe(false);
    });

    it('persist 写入 localStorage', () => {
      store.persist();
      expect(localStorageMock.setItem).toHaveBeenCalledWith('loop_store', expect.any(String));
    });
  });

  describe('getSnapshot', () => {
    it('返回包含状态和时间戳的 JSON', () => {
      const snap = store.getSnapshot();
      const parsed = JSON.parse(snap);
      expect(parsed.state.consciousnessLevel).toBe(0.3);
      expect(parsed.timestamp).toBeGreaterThan(0);
    });
  });

  describe('reset', () => {
    it('重置为默认状态', () => {
      store.setState({ consciousnessLevel: 0.9, isPaused: true });
      store.reset();
      expect(store.getState().consciousnessLevel).toBe(DEFAULT_STATE.consciousnessLevel);
      expect(store.getState().isPaused).toBe(false);
      expect(store.getHistory().length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('单例', () => {
    it('getLoopStore 返回同一实例', () => {
      const a = getLoopStore();
      const b = getLoopStore();
      expect(a).toBe(b);
    });

    it('createLoopStore 替换单例', () => {
      const a = getLoopStore();
      const b = createLoopStore({ version: 'custom' });
      expect(b.getState().version).toBe('custom');
      const c = getLoopStore();
      expect(c).toBe(b);
    });
  });
});
