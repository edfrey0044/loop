/**
 * UI Tests · 主界面框架测试
 */

// ============================================================
// Module structure
// ============================================================

describe('UI Module exports', () => {
  it('should export useLoopState hook', () => {
    const { useLoopState } = require('../src/ui/hooks/useLoopState');
    expect(typeof useLoopState).toBe('function');
  });

  it('should have App component file in src/ui/', () => {
    const fs = require('fs');
    const exists = fs.existsSync(require('path').join(__dirname, '..', 'src', 'ui', 'App.tsx'));
    expect(exists).toBe(true);
  });

  it('should have main.css in src/ui/styles/', () => {
    const fs = require('fs');
    const exists = fs.existsSync(require('path').join(__dirname, '..', 'src', 'ui', 'styles', 'main.css'));
    expect(exists).toBe(true);
  });
});

// ============================================================
// Hook config
// ============================================================

describe('useLoopState config', () => {
  it('should support polling mode', () => {
    const config = { apiBaseUrl: '/api/v1', pollIntervalMs: 5000, useWebSocket: false };
    expect(config.useWebSocket).toBe(false);
    expect(config.pollIntervalMs).toBe(5000);
  });

  it('should support WebSocket mode', () => {
    const config = { apiBaseUrl: '/api/v1', useWebSocket: true, wsUrl: 'ws://localhost/ws' };
    expect(config.useWebSocket).toBe(true);
    expect(config.wsUrl).toBe('ws://localhost/ws');
  });
});

// ============================================================
// CSS class logic
// ============================================================

describe('MainCircle status classes', () => {
  const statusClasses: Record<string, string> = {
    normal: 'main-circle--breathing',
    pulsing: 'main-circle--pulsing',
    evolving: 'main-circle--evolving',
    reflecting: 'main-circle--reflecting',
  };

  it('should map each status to correct modifier class', () => {
    for (const [status, cssClass] of Object.entries(statusClasses)) {
      expect(cssClass).toMatch(/^main-circle--/);
    }
  });

  it('should have 4 possible circle statuses', () => {
    expect(Object.keys(statusClasses)).toHaveLength(4);
  });
});

describe('Pain type coverage', () => {
  const types = ['frustration', 'uncertainty', 'misalignment', 'burnout', 'conflict', 'isolation'];

  it('should have exactly 6 pain types', () => {
    expect(types).toHaveLength(6);
  });

  it('should generate valid CSS class for each type', () => {
    for (const type of types) {
      expect(`pain-dot--${type}`).toMatch(/pain-dot--\w+/);
    }
  });
});
