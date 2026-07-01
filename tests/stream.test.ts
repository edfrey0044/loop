/**
 * Stream Tests · 实时数据流测试
 */

import { StreamServer } from '../src/stream/socket';
import { StreamPipeline } from '../src/stream/index';
import { IntegrationManager } from '../src/integrations/index';
import WebSocket from 'ws';

jest.setTimeout(10000);

// ============================================================
// StreamServer (non-connection tests)
// ============================================================

describe('StreamServer (unit)', () => {
  let server: StreamServer;

  afterEach(() => {
    server.close();
  });

  it('should initialize with defaults', () => {
    server = new StreamServer();
    expect(server.getStats().connections).toBe(0);
    expect(server.getStats().uptime).toBeGreaterThan(0);
    expect(server.getClientIds()).toHaveLength(0);
  });

  it('should initialize with custom config', () => {
    server = new StreamServer({ heartbeatIntervalMs: 10000, maxConnections: 50 });
    expect(server.getStats().connections).toBe(0);
  });

  it('should broadcast without crashing with no clients', () => {
    server = new StreamServer();
    server.broadcast('team', 'test', { hello: 'world' });
    server.broadcast('system', 'status', { ok: true });
    expect(server.getStats().connections).toBe(0);
  });

  it('should send to non-existent client without crashing', () => {
    server = new StreamServer();
    server.sendTo('nonexistent', 'team', 'test', {});
    expect(server.getClientIds()).toHaveLength(0);
  });

  it('should close cleanly with no connections', () => {
    server = new StreamServer();
    server.listen(0);
    server.close();
    expect(server.getStats().connections).toBe(0);
  });
});

// ============================================================
// StreamServer (connection tests)
// ============================================================

describe('StreamServer (connections)', () => {
  let server: StreamServer;
  let ws: WebSocket | null = null;
  let testPort: number;

  beforeEach((done) => {
    server = new StreamServer({
      heartbeatIntervalMs: 60000, // 设置长时间心跳避免干扰
      clientTimeoutMs: 60000,
      rateLimitPerSecond: 100,
    });
    server.listen(0);
    // 等一个 tick 让 server 起来
    setTimeout(() => {
      const addr = (server as any).wss?.address?.();
      testPort = addr?.port || 0;
      done();
    }, 50);
  });

  afterEach(() => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.close();
    }
    server.close();
  });

  it('should accept connection and receive welcome', (done) => {
    ws = new WebSocket(`ws://localhost:${testPort}/ws`);
    ws.on('open', () => {
      expect(ws!.readyState).toBe(WebSocket.OPEN);
    });
    ws.on('message', (data) => {
      const msg = JSON.parse(data.toString());
      if (msg.type === 'connected') {
        expect(msg.payload.clientId).toBeDefined();
        done();
      }
    });
    ws.on('error', (err) => done(err));
  });

  it('should handle ping/pong', (done) => {
    ws = new WebSocket(`ws://localhost:${testPort}/ws`);
    ws.on('open', () => {
      ws!.send(JSON.stringify({ type: 'ping' }));
    });
    ws.on('message', (data) => {
      const msg = JSON.parse(data.toString());
      if (msg.type === 'pong') {
        done();
      }
    });
    ws.on('error', (err) => done(err));
  });

  it('should handle subscribe', (done) => {
    ws = new WebSocket(`ws://localhost:${testPort}/ws`);
    ws.on('open', () => {
      ws!.send(JSON.stringify({ type: 'subscribe', channels: ['team', 'self'] }));
    });
    ws.on('message', (data) => {
      const msg = JSON.parse(data.toString());
      if (msg.type === 'subscribed') {
        expect(msg.payload.channels).toContain('team');
        expect(msg.payload.channels).toContain('self');
        done();
      }
    });
    ws.on('error', (err) => done(err));
  });

  it('should track connection count', (done) => {
    ws = new WebSocket(`ws://localhost:${testPort}/ws`);
    ws.on('message', (data) => {
      const msg = JSON.parse(data.toString());
      if (msg.type === 'connected') {
        setTimeout(() => {
          expect(server.getStats().connections).toBe(1);
          done();
        }, 50);
      }
    });
    ws.on('error', (err) => done(err));
  });

  it('should reject unknown message type gracefully', (done) => {
    ws = new WebSocket(`ws://localhost:${testPort}/ws`);
    ws.on('open', () => {
      ws!.send(JSON.stringify({ type: 'unknown_command', data: 'test' }));
    });
    ws.on('message', (data) => {
      const msg = JSON.parse(data.toString());
      if (msg.type === 'error') {
        expect(msg.payload.code).toBe('UNKNOWN_TYPE');
        done();
      }
    });
    ws.on('error', (err) => done(err));
  });
});

// ============================================================
// StreamPipeline
// ============================================================

describe('StreamPipeline', () => {
  it('should create and stop cleanly', () => {
    const integrations = new IntegrationManager();
    const pipeline = new StreamPipeline(integrations);
    expect(pipeline).toBeDefined();
    expect(pipeline.getStream()).toBeInstanceOf(StreamServer);
    expect(pipeline.getIntegrations()).toBeInstanceOf(IntegrationManager);
    pipeline.stop();
  });

  it('should push events without crashing with no listeners', () => {
    const integrations = new IntegrationManager();
    const pipeline = new StreamPipeline(integrations);

    pipeline.push('team', 'test_event', { id: 1 });
    pipeline.push('self', 'evolution', { from: 'A', to: 'B' });
    pipeline.push('pain', 'update', { type: 'frustration' });
    pipeline.push('system', 'status', { ok: true });

    const stats = pipeline.getStats();
    expect(stats.connections).toBe(0);
    expect(stats.uptime).toBeGreaterThan(0);

    pipeline.stop();
  });

  it('should push system status', () => {
    const integrations = new IntegrationManager();
    const pipeline = new StreamPipeline(integrations);
    pipeline.pushSystemStatus({ memory: '512MB', cpu: '45%' });
    pipeline.stop();
  });

  it('should push self evolution', () => {
    const integrations = new IntegrationManager();
    const pipeline = new StreamPipeline(integrations);
    pipeline.pushSelfEvolution('I am a tool', 'I am a companion');
    pipeline.stop();
  });

  it('should push pain update', () => {
    const integrations = new IntegrationManager();
    const pipeline = new StreamPipeline(integrations);
    pipeline.pushPainUpdate({ type: 'frustration', intensity: 0.7 });
    pipeline.stop();
  });

  it('should push empty event list without crash', () => {
    const integrations = new IntegrationManager();
    const pipeline = new StreamPipeline(integrations);
    pipeline.pushEvents([]);
    pipeline.stop();
  });

  it('should create with custom collect interval', () => {
    const integrations = new IntegrationManager();
    const pipeline = new StreamPipeline(integrations, { collectIntervalMs: 60000 });
    pipeline.stop();
  });
});
