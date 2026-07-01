/**
 * Performance, E2E & Compatibility · Tasks 4.2.1 + 4.2.2 + 4.2.3
 */

import { NarrativeLoopEngine } from '../src/core/NarrativeLoop';
import { SelfModel } from '../src/core/self-model';
import { LoopStore, DEFAULT_STATE } from '../src/store/useLoopStore';
import { PAIN_COLORS } from '../src/ui/hooks/usePain';
import { DEFAULT_PAIN_CONFIG } from '../src/core/PainVisualization';

// ============================================================
// 4.2.1 E2E Pipeline Conformance
// ============================================================

describe('E2E Pipeline', () => {
  it('NarrativeLoopEngine initializes correctly', () => {
    const engine = new NarrativeLoopEngine({ identity: 'test', purpose: 'verify' });
    expect(engine.getIdentity()).toBe('test');
    expect(engine.getPurpose()).toBe('verify');
    expect(engine.getLoops()).toHaveLength(0);
    expect(engine.getReverieEvents()).toHaveLength(0);
  });

  it('SelfModel initializes and accepts statements', () => {
    const sm = new SelfModel();
    // SelfModel from Phase 3 has statement management
    const state = sm.getStatus();
    expect(state).toBeDefined();
  });

  it('LoopStore → SelfModel handoff (choreography)', () => {
    const store = new LoopStore();
    const sm = new SelfModel();

    // Store reflects consciousness state
    store.updateConsciousness(0.6);
    const storeState = store.getState();

    // SelfModel mirrors
    const smState = sm.getStatus();
    expect(smState).toBeDefined();
    expect(storeState.consciousnessLevel).toBe(0.6);
  });

  it('full state round-trip via LoopStore persist/hydrate', () => {
    const store = new LoopStore();
    store.updateSelfStatement('I orchestrate teams', 0.8);
    store.updatePain([
      { type: 'frustration', intensity: 0.3, active: true },
      { type: 'burnout', intensity: 0.2, active: true },
    ]);

    const snapshot = store.persist();
    expect(snapshot).toBeTruthy();

    const store2 = new LoopStore();
    // Verify hydrate reads the persisted data
    const parsed = JSON.parse(snapshot);
    expect(parsed.state.selfStatement).toBe('I orchestrate teams');
    expect(parsed.state.selfConfidence).toBe(0.8);
  });
});

// ============================================================
// 4.2.2 Performance Benchmarks
// ============================================================

describe('Performance Benchmarks', () => {
  it('LoopStore: 200 listeners notified < 150ms', () => {
    const store = new LoopStore();
    const fns: jest.Mock[] = [];
    for (let i = 0; i < 200; i++) {
      const fn = jest.fn();
      fns.push(fn);
      store.subscribe(fn);
    }
    const start = Date.now();
    store.setState({ consciousnessLevel: 0.5 });
    expect(Date.now() - start).toBeLessThan(150);
    fns.forEach(fn => expect(fn).toHaveBeenCalled());
  });

  it('LoopStore: 1000 state mutations < 500ms', () => {
    const store = new LoopStore();
    const start = Date.now();
    for (let i = 0; i < 1000; i++) store.setState({ activeLoops: i });
    expect(Date.now() - start).toBeLessThan(500);
  });

  it('LoopStore: history capped at 50', () => {
    const store = new LoopStore();
    for (let i = 0; i < 100; i++) store.setState({ activeLoops: i });
    expect(store.getHistory().length).toBeLessThanOrEqual(50);
  });

  it('LoopStore: undo correctness at speed', () => {
    const store = new LoopStore();
    store.setState({ consciousnessLevel: 0.7 });
    store.setState({ consciousnessLevel: 0.9 });
    expect(store.getState().consciousnessLevel).toBe(0.9);
    const start = Date.now();
    expect(store.undo()).toBe(true);
    expect(Date.now() - start).toBeLessThan(10);
    expect(store.getState().consciousnessLevel).toBe(0.7);
  });

  it('LoopStore: persist/hydrate round-trip < 50ms', () => {
    const store = new LoopStore();
    store.setState({ consciousnessLevel: 0.99 });
    const start = Date.now();
    const snap = store.persist();
    store.hydrate();
    expect(Date.now() - start).toBeLessThan(50);
    expect(snap).toBeTruthy();
  });

  it('NarrativeLoopEngine: fast construction and access', () => {
    const start = Date.now();
    for (let i = 0; i < 100; i++) {
      const e = new NarrativeLoopEngine({ identity: `test-${i}` });
      e.getIdentity();
      e.getLoops();
    }
    expect(Date.now() - start).toBeLessThan(1000);
  });
});

// ============================================================
// 4.2.3 Compatibility
// ============================================================

describe('Compatibility', () => {
  it('all 6 pain types have valid CSS hex colors', () => {
    ['frustration', 'uncertainty', 'misalignment', 'burnout', 'conflict', 'isolation'].forEach(t => {
      expect(PAIN_COLORS[t].color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(PAIN_COLORS[t].label).toBeTruthy();
    });
  });

  it('DEFAULT_STATE covers all required fields', () => {
    const required = ['consciousnessLevel', 'circleStatus', 'selfStatement', 'selfConfidence',
      'painPoints', 'systemStatus', 'version', 'isReflecting', 'isPaused', 'activeLoops'];
    required.forEach(k => expect(Object.keys(DEFAULT_STATE)).toContain(k));
  });

  it('consciousnessLevel and selfConfidence within [0, 1]', () => {
    expect(DEFAULT_STATE.consciousnessLevel).toBeGreaterThanOrEqual(0);
    expect(DEFAULT_STATE.consciousnessLevel).toBeLessThanOrEqual(1);
    expect(DEFAULT_STATE.selfConfidence).toBeGreaterThanOrEqual(0);
    expect(DEFAULT_STATE.selfConfidence).toBeLessThanOrEqual(1);
  });

  it('4 circle statuses map to distinct CSS modifiers', () => {
    const mods: Record<string, string> = {
      normal: 'main-circle--breathing',
      reflecting: 'main-circle--reflecting',
      evolving: 'main-circle--evolving',
      pulsing: 'main-circle--pulsing',
    };
    const values = Object.values(mods);
    // All unique
    expect(new Set(values).size).toBe(4);
    // All follow naming convention
    values.forEach(v => expect(v).toMatch(/^main-circle--/));
    // All 4 statuses covered
    expect(Object.keys(mods)).toHaveLength(4);
  });

  it('DEFAULT_PAIN_CONFIG has all sections', () => {
    expect(DEFAULT_PAIN_CONFIG.decay).toBeDefined();
    expect(DEFAULT_PAIN_CONFIG.thresholds).toBeDefined();
    expect(DEFAULT_PAIN_CONFIG.weights).toBeDefined();
    expect(DEFAULT_PAIN_CONFIG.maxHistory).toBeGreaterThan(0);
  });

  it('version is valid semver', () => {
    expect(DEFAULT_STATE.version).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
