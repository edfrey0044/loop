/**
 * Loop — Consciousness Emergence Project Management System
 *
 * "Your team doesn't need another dashboard. It needs a mirror."
 *
 * Author: EdFrey (公众号: 奔跑的键盘侠)
 * License: MIT
 */

import express from 'express';
import http from 'http';
import { createRouter, RouteContext } from './api/routes';
import { getDatabase } from './database/connection';
import { createRepositories } from './database/models';
import { migrate } from './database/migrations';
import { createStreamPipeline } from './stream';
import { getLoopStore } from './store/useLoopStore';

// ---- Config ----

const PORT = parseInt(process.env.PORT || '3000', 10);
const WS_PORT = parseInt(process.env.WS_PORT || '3001', 10);

// ---- Database ----

const db = getDatabase(process.env.DB_PATH || ':memory:');
migrate(db);

// ---- Repositories ----

const repos = createRepositories(db);

// ---- State Store ----

const store = getLoopStore();
store.hydrate();

// ---- Route Handlers ----

const ctx: RouteContext = {
  loop: {
    getState: async () => store.getState() as any,
    addObservation: async () => ({ observationId: '', processed: true, patternsDetected: [], loopIds: [], loopDetected: false, triggeredReverie: false, triggeredPain: false }),
    getAnalysis: async () => ({ loops: [], patterns: [], bicameralScore: 0, suggestions: [], recommendations: [] }),
    getTimeline: async () => ({ items: [], total: 0, page: 1, pageSize: 20, pages: 0, hasMore: false }),
    pause: async () => { store.setPaused(true); return store.getState() as any; },
    resume: async () => { store.setPaused(false); return store.getState() as any; },
  },
  self: {
    getState: async () => ({ currentStatement: store.getState().selfStatement, confidence: store.getState().selfConfidence, status: store.getState().selfStatus, evolutionCount: 0, history: [] }),
    getHistory: async () => ({ items: [], total: 0, page: 1, pageSize: 20, pages: 0, hasMore: false }),
    evolve: async () => ({ statement: store.getState().selfStatement, confidence: store.getState().selfConfidence, previousStatement: '', trigger: 'manual' }),
  },
  reverie: {
    trigger: async () => ({ question: { id: '', text: 'What do you see?', category: 'S1', depth: 'deep', priority: 3, timesUsed: 0 }, triggered: true, triggerId: '' }),
    getCurrent: async () => store.getState().currentQuestion ? { id: '', text: store.getState().currentQuestion, category: store.getState().questionCategory || 'S1', depth: (store.getState().questionDepth || 'middle') as any, priority: 3, timesUsed: 0 } : null,
    respond: async () => ({ id: '', triggerId: '', questionId: '', response: '', timestamp: Date.now() }),
    getLog: async () => ({ items: [], total: 0, page: 1, pageSize: 20, pages: 0, hasMore: false }),
    getQuestions: async () => [],
    addQuestion: async () => ({ id: '', text: '', category: 'S1', depth: 'surface', priority: 1, timesUsed: 0 }),
    getContradictionScore: async () => ({ score: 0, components: {}, triggersActive: [] }),
    mirror: async () => ({ statement: store.getState().selfStatement, insight: '', timestamp: Date.now() }),
  },
  pain: {
    getState: async () => ({ overallLevel: store.getState().aggregatePainIntensity, points: store.getState().painPoints, activeCount: store.getState().painPoints.filter(p => p.active).length, dominantType: store.getState().dominantPainType, triggersRecent: 0 }),
    getPoint: async () => ({ id: '', type: 'frustration' as any, severity: 0, source: '', active: false, createdAt: Date.now(), resolvedAt: null, description: '' }),
    getTriggers: async () => ({ items: [], total: 0, page: 1, pageSize: 20, pages: 0, hasMore: false }),
    getColors: async () => [{ type: 'frustration' as any, color: '#FFDAB9', pulse: '#FFDAB9', label: 'Frustration', description: '' }],
  },
  team: {
    getTeam: async () => ({ id: '', name: '', members: [], activePatterns: [], painState: { overallLevel: 0, dominantType: null, activeCount: 0 }, metrics: { cycleTime: 0, throughput: 0, painLevel: 0, loopCount: 0, decisionSpeed: 0, communicationFrequency: 0, commitFrequency: 0, deployFrequency: 0, teamSize: 0, sprintLength: 14 } }),
    getMetrics: async () => ({ cycleTime: 0, throughput: 0, painLevel: 0, loopCount: 0, decisionSpeed: 0, communicationFrequency: 0, commitFrequency: 0, deployFrequency: 0, teamSize: 0, sprintLength: 14 }),
    analyze: async () => ({ loops: [], patterns: [], bicameralScore: 0, suggestions: [], recommendations: [] }),
  },
  system: {
    getHealth: async () => ({ status: store.getState().systemStatus, uptime: process.uptime(), version: '1.0.0', memory: process.memoryUsage(), nodeVersion: process.version, platform: process.platform }),
    getConfig: async () => ({ pollIntervalMs: 5000, maxPainHistory: 100, decayRate: 0.01, reverieThreshold: 0.6, defaultPageSize: 20, wsPort: WS_PORT, dbPath: process.env.DB_PATH || ':memory:' }),
    getMemoryStats: async () => ({ totalMemories: 0, types: {}, oldestTimestamp: 0, newestTimestamp: Date.now(), totalSize: 0 }),
  },
};

// ---- Express App ----

const app = express();
app.use(express.json());

// CORS
app.use((_req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  if (_req.method === 'OPTIONS') { res.sendStatus(200); return; }
  next();
});

app.use(createRouter(ctx));

// ---- HTTP Server ----

const server = http.createServer(app);

// ---- WebSocket ----

const pipeline = createStreamPipeline(server, { port: WS_PORT });

// ---- Start ----

server.listen(PORT, () => {
  console.log(`[Loop] HTTP server listening on port ${PORT}`);
  console.log(`[Loop] WebSocket server listening on port ${WS_PORT}`);
  console.log(`[Loop] Health: http://localhost:${PORT}/api/v1/system/health`);

  // Periodic pain decay
  setInterval(() => {
    const s = store.getState();
    if (s.painPoints.some(p => p.active)) {
      const decayed = s.painPoints.map(p => ({
        ...p,
        intensity: p.active ? Math.max(0, p.intensity - 0.01) : p.intensity,
        active: p.active && p.intensity > 0.02,
      }));
      store.updatePain(decayed);
      pipeline.pushPainUpdate(decayed.filter(p => p.active).map(p => ({ type: p.type, intensity: p.intensity })));
    }
  }, 10000);

  pipeline.pushSystemStatus('healthy', store.getState().consciousnessLevel);
});

// ---- Graceful Shutdown ----

process.on('SIGINT', () => {
  console.log('\n[Loop] Shutting down...');
  store.persist();
  pipeline.stop();
  server.close(() => process.exit(0));
});

process.on('SIGTERM', () => {
  store.persist();
  pipeline.stop();
  server.close(() => process.exit(0));
});
