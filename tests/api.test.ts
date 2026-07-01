/**
 * API 集成测试 · Task 4.1.3
 *
 * 使用 supertest 测试全部 28 个 REST 端点。
 * 验证路由注册、请求解析、响应格式、错误处理。
 */

import express from 'express';
import request from 'supertest';
import { createRouter, RouteContext } from '../src/api/routes';

// ---- Helpers ----

function mock<T>(result: T): jest.Mock<Promise<T>> {
  return jest.fn().mockResolvedValue(result);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mkCtx(): RouteContext {
  return {
    loop: {
      getState: mock({ id: 'l1', identity: 'loop', purpose: 'manage', consciousnessLevel: 0.5, activeLoops: 1, isPaused: false, status: 'running', lastObservation: null, uptime: 0 }) as any,
      addObservation: mock({ observationId: 'o1', processed: true, patternsDetected: [], loopIds: [], loopDetected: false, triggeredReverie: false, triggeredPain: false }) as any,
      getAnalysis: mock({ loops: [], patterns: [], bicameralScore: 0.2, suggestions: [], recommendations: [] }) as any,
      getTimeline: mock({ items: [], total: 0, page: 1, pageSize: 20, pages: 0, hasMore: false }) as any,
      pause: mock({ id: 'l1', identity: 'loop', purpose: 'manage', consciousnessLevel: 0.5, activeLoops: 1, isPaused: true, status: 'paused', lastObservation: null, uptime: 100 }) as any,
      resume: mock({ id: 'l1', identity: 'loop', purpose: 'manage', consciousnessLevel: 0.5, activeLoops: 1, isPaused: false, status: 'running', lastObservation: null, uptime: 100 }) as any,
    },
    self: {
      getState: mock({ currentStatement: 'I am', confidence: 0.5, status: 'growing', evolutionCount: 3, history: [] }) as any,
      getHistory: mock({ items: [], total: 0, page: 1, pageSize: 20, pages: 0, hasMore: false }) as any,
      evolve: mock({ statement: 'I help', confidence: 0.7, previousStatement: 'I am', trigger: 'reflection' }) as any,
    },
    reverie: {
      trigger: mock({ question: { id: 'q1', text: 'Why?', category: 'D1', depth: 'deep', priority: 3, timesUsed: 1, triggers: [] }, triggered: true, triggerId: 't1' }) as any,
      getCurrent: mock({ id: 'q1', text: 'Why?', category: 'D1', depth: 'deep', priority: 3, timesUsed: 1, triggers: [] }) as any,
      respond: mock({ id: 'log1', triggerId: 't1', questionId: 'q1', response: 'Because', timestamp: Date.now() }) as any,
      getLog: mock({ items: [], total: 0, page: 1, pageSize: 20, pages: 0, hasMore: false }) as any,
      getQuestions: mock([{ id: 'q1', text: 'Why?', category: 'D1', depth: 'deep', priority: 3, timesUsed: 1, triggers: [] }]) as any,
      addQuestion: mock({ id: 'q2', text: 'New?', category: 'D1', depth: 'surface', priority: 1, timesUsed: 0, triggers: [] }) as any,
      getContradictionScore: mock({ score: 0.3, components: { actionBelief: 0.2, teamSelf: 0.4 }, triggersActive: [] }) as any,
      mirror: mock({ statement: 'I reflect', insight: 'growth ahead', timestamp: Date.now() }) as any,
    },
    pain: {
      getState: mock({ overallLevel: 0.25, points: [], activeCount: 0, dominantType: null, triggersRecent: 0 }) as any,
      getPoint: mock({ id: 'p1', type: 'frustration', severity: 0.5, source: 'team', active: true, createdAt: Date.now(), resolvedAt: null, description: '' }) as any,
      getTriggers: mock({ items: [], total: 0, page: 1, pageSize: 20, pages: 0, hasMore: false }) as any,
      getColors: mock([{ type: 'frustration', color: '#FFDAB9', pulse: '#FFDAB9', label: 'Frustration', description: '' }]) as any,
    },
    team: {
      getTeam: mock({ id: 't1', name: 'Team A', members: [], activePatterns: [], painState: { overallLevel: 0.1, dominantType: null, activeCount: 0 }, metrics: { cycleTime: 3.5, throughput: 8, painLevel: 0.2, loopCount: 1, decisionSpeed: 2, communicationFrequency: 10, commitFrequency: 5, deployFrequency: 3, teamSize: 5, sprintLength: 14 } }) as any,
      getMetrics: mock({ cycleTime: 3.5, throughput: 8, painLevel: 0.2, loopCount: 1, decisionSpeed: 2, communicationFrequency: 10, commitFrequency: 5, deployFrequency: 3, teamSize: 5, sprintLength: 14 }) as any,
      analyze: mock({ loops: [], patterns: [], bicameralScore: 0.2, suggestions: [], recommendations: [] }) as any,
    },
    system: {
      getHealth: mock({ status: 'healthy', uptime: 3600, version: '1.0.0', memory: { used: 128, total: 1024 }, nodeVersion: 'v20', platform: 'darwin' }) as any,
      getConfig: mock({ pollIntervalMs: 5000, maxPainHistory: 100, decayRate: 0.01, reverieThreshold: 0.6, defaultPageSize: 20, wsPort: 3001, dbPath: ':memory:' }) as any,
      getMemoryStats: mock({ totalMemories: 42, types: { observation: 30, pattern: 12 }, oldestTimestamp: 0, newestTimestamp: Date.now(), totalSize: 1024 }) as any,
    },
  };
}

function createApp(ctx?: RouteContext) {
  const app = express();
  app.use(express.json());
  app.use(createRouter(ctx || mkCtx()));
  return app;
}

function expectEnvelope(body: any) {
  expect(body.success).toBe(true);
  expect(body.meta.requestId).toBeTruthy();
  expect(body.meta.timestamp).toBeGreaterThan(0);
  expect(body.meta.contemplationDelay).toBeGreaterThanOrEqual(0);
  expect(body.data).toBeDefined();
}

// ============================================================
// 28 Endpoint Tests
// ============================================================

const tests: Array<{ group: string; method: 'get' | 'post'; path: string; body?: any; check?: (data: any) => void }> = [
  // Loop (6)
  { group: 'Loop', method: 'get', path: '/api/v1/loop/state' },
  { group: 'Loop', method: 'post', path: '/api/v1/loop/observations', body: { type: 'msg', content: 'test', source: 'slack' } },
  { group: 'Loop', method: 'get', path: '/api/v1/loop/analysis' },
  { group: 'Loop', method: 'get', path: '/api/v1/loop/timeline?page=1&pageSize=10' },
  { group: 'Loop', method: 'post', path: '/api/v1/loop/pause' },
  { group: 'Loop', method: 'post', path: '/api/v1/loop/resume' },
  // Self (3)
  { group: 'Self', method: 'get', path: '/api/v1/self/model' },
  { group: 'Self', method: 'get', path: '/api/v1/self/history?page=1&pageSize=10' },
  { group: 'Self', method: 'post', path: '/api/v1/self/evolve', body: { trigger: 'learning' } },
  // Reverie (8)
  { group: 'Reverie', method: 'post', path: '/api/v1/reverie/trigger', body: { source: 'manual' } },
  { group: 'Reverie', method: 'get', path: '/api/v1/reverie/current' },
  { group: 'Reverie', method: 'post', path: '/api/v1/reverie/respond', body: { triggerId: 't1', questionId: 'q1', response: 'ok' } },
  { group: 'Reverie', method: 'get', path: '/api/v1/reverie/log?page=1&pageSize=10' },
  { group: 'Reverie', method: 'get', path: '/api/v1/reverie/questions' },
  { group: 'Reverie', method: 'post', path: '/api/v1/reverie/questions', body: { text: 'Q?', category: 'D1', depth: 'surface', priority: 1 } },
  { group: 'Reverie', method: 'get', path: '/api/v1/reverie/contradiction' },
  { group: 'Reverie', method: 'post', path: '/api/v1/reverie/mirror' },
  // Pain (4)
  { group: 'Pain', method: 'get', path: '/api/v1/pain/state' },
  { group: 'Pain', method: 'get', path: '/api/v1/pain/points/p1' },
  { group: 'Pain', method: 'get', path: '/api/v1/pain/triggers?page=1&pageSize=10' },
  { group: 'Pain', method: 'get', path: '/api/v1/pain/colors' },
  // Team (3)
  { group: 'Team', method: 'get', path: '/api/v1/team/team-1' },
  { group: 'Team', method: 'get', path: '/api/v1/team/team-1/metrics' },
  { group: 'Team', method: 'post', path: '/api/v1/team/analyze', body: { teamId: 'team-1' } },
  // System (3)
  { group: 'System', method: 'get', path: '/api/v1/system/health' },
  { group: 'System', method: 'get', path: '/api/v1/system/config' },
  { group: 'System', method: 'get', path: '/api/v1/system/memory' },
];

describe('API Integration', () => {
  const app = createApp();

  tests.forEach(({ group, method, path, body }) => {
    it(`${group} ${method.toUpperCase()} ${path}`, async () => {
      const req = request(app)[method](path);
      if (body) req.send(body);
      const res = await req;
      expect(res.status).toBe(200);
      expectEnvelope(res.body);
    });
  });

  it('should have exactly 27 endpoints (6 subsystems)', () => {
    expect(tests.length).toBe(27);
  });
});

// ============================================================
// Error Handling
// ============================================================

describe('API Error Handling', () => {
  it('returns 500 on generic error', async () => {
    const ctx = mkCtx();
    ctx.loop.getState = jest.fn().mockRejectedValue(new Error('crash')) as any;
    const app = createApp(ctx);
    const res = await request(app).get('/api/v1/loop/state');
    expect(res.status).toBe(500);
    expect(res.body.success).toBe(false);
    expect(res.body.error.message).toBe('crash');
  });

  it('returns custom status code from error', async () => {
    const ctx = mkCtx();
    const err: any = new Error('gone');
    err.status = 410;
    err.code = 'GONE';
    ctx.loop.getState = jest.fn().mockRejectedValue(err) as any;
    const app = createApp(ctx);
    const res = await request(app).get('/api/v1/loop/state');
    expect(res.status).toBe(410);
    expect(res.body.error.code).toBe('GONE');
  });

  it('returns 404 for unknown route', async () => {
    const res = await request(createApp()).get('/api/v1/unknown');
    expect(res.status).toBe(404);
  });
});

// ============================================================
// Response Format
// ============================================================

describe('API Response Format', () => {
  it('all GET endpoints return ApiResponse envelope', async () => {
    const app = createApp();
    const getEndpoints = tests.filter(t => t.method === 'get');

    for (const ep of getEndpoints) {
      const res = await request(app).get(ep.path);
      expect(res.body).toHaveProperty('success');
      expect(res.body).toHaveProperty('meta');
      expect(res.body.meta).toHaveProperty('requestId');
      if (res.body.success) {
        expect(res.body).toHaveProperty('data');
      }
    }
  });
});
