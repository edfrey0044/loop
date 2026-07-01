/**
 * Loop REST API · 路由定义
 *
 * 6 个资源组，覆盖全部子系统。
 * 路由采用 Express.js 风格定义，handler 签名保留为 interface，
 * 由具体实现层注入。
 *
 * Base URL: /api/v1
 */

import type {
  ApiResponse,
  ApiError,
  PaginatedResponse,
  PaginationParams,
  LoopState,
  Observation,
  ObservationResult,
  LoopAnalysisResult,
  TimelineEntry,
  SelfModelState,
  EvolutionRequest,
  EvolutionResult,
  ReverieQuestion,
  ReverieTriggerRequest,
  ReverieTriggerResult,
  ReverieRespondRequest,
  ReverieLogEntry,
  ContradictionState,
  MirrorResponse,
  PainPoint,
  PainState,
  PainColor,
  PainTrigger,
  TeamState,
  TeamMetrics,
  AnalysisRequest,
  SystemHealth,
  SystemConfig,
  MemoryStats,
  QuestionCategory,
} from './types';

// ============================================================
// Handler 接口（由实现层注入）
// ============================================================

export interface LoopHandlers {
  getState(): Promise<LoopState>;
  addObservation(obs: Observation): Promise<ObservationResult>;
  getAnalysis(params: { timeframe?: { start: number; end: number } }): Promise<LoopAnalysisResult>;
  getTimeline(params: PaginationParams): Promise<PaginatedResponse<TimelineEntry>>;
  pause(): Promise<LoopState>;
  resume(): Promise<LoopState>;
}

export interface SelfHandlers {
  getState(): Promise<SelfModelState>;
  getHistory(params: PaginationParams): Promise<PaginatedResponse<EvolutionRequest & { result: EvolutionResult }>>;
  evolve(req: EvolutionRequest): Promise<EvolutionResult>;
}

export interface ReverieHandlers {
  trigger(req: ReverieTriggerRequest): Promise<ReverieTriggerResult>;
  getCurrent(): Promise<ReverieQuestion | null>;
  respond(req: ReverieRespondRequest): Promise<ReverieLogEntry>;
  getLog(params: PaginationParams): Promise<PaginatedResponse<ReverieLogEntry>>;
  getQuestions(category?: QuestionCategory): Promise<ReverieQuestion[]>;
  addQuestion(question: Omit<ReverieQuestion, 'id' | 'timesUsed'>): Promise<ReverieQuestion>;
  getContradictionScore(): Promise<ContradictionState>;
  mirror(): Promise<MirrorResponse>;
}

export interface PainHandlers {
  getState(): Promise<PainState>;
  getPoint(id: string): Promise<PainPoint>;
  getTriggers(params: PaginationParams): Promise<PaginatedResponse<PainTrigger>>;
  getColors(): Promise<PainColor[]>;
}

export interface TeamHandlers {
  getTeam(id: string): Promise<TeamState>;
  getMetrics(id: string): Promise<TeamMetrics>;
  analyze(req: AnalysisRequest): Promise<LoopAnalysisResult>;
}

export interface SystemHandlers {
  getHealth(): Promise<SystemHealth>;
  getConfig(): Promise<SystemConfig>;
  getMemoryStats(): Promise<MemoryStats>;
}

// ============================================================
// 路由表定义
// ============================================================

export interface RouteDefinition {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  description: string;
  handler: string; // handler 名称，用于依赖注入
}

// ============================================================
// 1. Narrative Loop routes · /api/v1/loop
// ============================================================

export const LOOP_ROUTES: RouteDefinition[] = [
  {
    method: 'GET',
    path: '/api/v1/loop/state',
    description: '获取叙事循环当前状态 — 身份、意识水平、活跃循环',
    handler: 'loop.getState',
  },
  {
    method: 'POST',
    path: '/api/v1/loop/observations',
    description: '提交观察数据 — 系统处理并检测模式、循环、触发反思',
    handler: 'loop.addObservation',
  },
  {
    method: 'GET',
    path: '/api/v1/loop/analysis',
    description: '获取循环分析结果 — 已检测的循环、模式、二分心智评分、建议',
    handler: 'loop.getAnalysis',
  },
  {
    method: 'GET',
    path: '/api/v1/loop/timeline',
    description: '获取叙事时间线 — 所有事件按时间排列',
    handler: 'loop.getTimeline',
  },
  {
    method: 'POST',
    path: '/api/v1/loop/pause',
    description: '暂停叙事循环 — 触发冥想状态',
    handler: 'loop.pause',
  },
  {
    method: 'POST',
    path: '/api/v1/loop/resume',
    description: '恢复叙事循环',
    handler: 'loop.resume',
  },
];

// ============================================================
// 2. Self-Model routes · /api/v1/self
// ============================================================

export const SELF_ROUTES: RouteDefinition[] = [
  {
    method: 'GET',
    path: '/api/v1/self/model',
    description: '获取当前自我模型 — 所有 "I am" 陈述、自我意识水平、状态',
    handler: 'self.getState',
  },
  {
    method: 'GET',
    path: '/api/v1/self/history',
    description: '获取自我模型进化历史 — 完整的 "I am X → I am Y" 进化链',
    handler: 'self.getHistory',
  },
  {
    method: 'POST',
    path: '/api/v1/self/evolve',
    description: '触发自我模型进化 — 通过反思/学习/痛苦三种机制',
    handler: 'self.evolve',
  },
];

// ============================================================
// 3. Reverie System routes · /api/v1/reverie
// ============================================================

export const REVERIE_ROUTES: RouteDefinition[] = [
  {
    method: 'POST',
    path: '/api/v1/reverie/trigger',
    description: '主动触发反思 — 系统选择合适的问题，有沉思延迟（1-3s）',
    handler: 'reverie.trigger',
  },
  {
    method: 'GET',
    path: '/api/v1/reverie/current',
    description: '获取当前正在显示/进行的反思问题',
    handler: 'reverie.getCurrent',
  },
  {
    method: 'POST',
    path: '/api/v1/reverie/respond',
    description: '对反思问题作出回应',
    handler: 'reverie.respond',
  },
  {
    method: 'GET',
    path: '/api/v1/reverie/log',
    description: '获取反思触发历史',
    handler: 'reverie.getLog',
  },
  {
    method: 'GET',
    path: '/api/v1/reverie/questions',
    description: '获取问题库（可按 category 过滤：decision/value/process/self）',
    handler: 'reverie.getQuestions',
  },
  {
    method: 'POST',
    path: '/api/v1/reverie/questions',
    description: '提交新问题到问题库',
    handler: 'reverie.addQuestion',
  },
  {
    method: 'GET',
    path: '/api/v1/reverie/contradiction',
    description: '获取当前矛盾分数及四维度分解',
    handler: 'reverie.getContradictionScore',
  },
  {
    method: 'POST',
    path: '/api/v1/reverie/mirror',
    description: '镜像端点 — 返回系统对团队的"看见"',
    handler: 'reverie.mirror',
  },
];

// ============================================================
// 4. Pain Visualization routes · /api/v1/pain
// ============================================================

export const PAIN_ROUTES: RouteDefinition[] = [
  {
    method: 'GET',
    path: '/api/v1/pain/state',
    description: '获取当前痛点状态 — 所有痛苦点、聚合强度、主导类型、趋势',
    handler: 'pain.getState',
  },
  {
    method: 'GET',
    path: '/api/v1/pain/points/:id',
    description: '获取单个痛点详情',
    handler: 'pain.getPoint',
  },
  {
    method: 'GET',
    path: '/api/v1/pain/triggers',
    description: '获取痛点触发历史',
    handler: 'pain.getTriggers',
  },
  {
    method: 'GET',
    path: '/api/v1/pain/colors',
    description: '获取痛苦颜色映射 — 6 种痛苦类型的优雅颜色方案',
    handler: 'pain.getColors',
  },
];

// ============================================================
// 5. Team Behavior routes · /api/v1/team
// ============================================================

export const TEAM_ROUTES: RouteDefinition[] = [
  {
    method: 'GET',
    path: '/api/v1/team/:id',
    description: '获取团队完整状态 — 成员、活跃模式、痛点、凝聚力',
    handler: 'team.getTeam',
  },
  {
    method: 'GET',
    path: '/api/v1/team/:id/metrics',
    description: '获取团队量化指标 — 决策速度、沟通频率、提交频率等',
    handler: 'team.getMetrics',
  },
  {
    method: 'POST',
    path: '/api/v1/team/analyze',
    description: '对指定时间范围内的团队行为进行分析',
    handler: 'team.analyze',
  },
];

// ============================================================
// 6. System routes · /api/v1/system
// ============================================================

export const SYSTEM_ROUTES: RouteDefinition[] = [
  {
    method: 'GET',
    path: '/api/v1/system/health',
    description: '系统健康检查',
    handler: 'system.getHealth',
  },
  {
    method: 'GET',
    path: '/api/v1/system/config',
    description: '获取当前系统配置',
    handler: 'system.getConfig',
  },
  {
    method: 'GET',
    path: '/api/v1/system/memory',
    description: '获取记忆系统统计',
    handler: 'system.getMemoryStats',
  },
];

// ============================================================
// 全部路由
// ============================================================

export const ALL_ROUTES: RouteDefinition[] = [
  ...LOOP_ROUTES,
  ...SELF_ROUTES,
  ...REVERIE_ROUTES,
  ...PAIN_ROUTES,
  ...TEAM_ROUTES,
  ...SYSTEM_ROUTES,
];

// ============================================================
// Express Router 工厂
// ============================================================

export interface RouteContext {
  loop: LoopHandlers;
  self: SelfHandlers;
  reverie: ReverieHandlers;
  pain: PainHandlers;
  team: TeamHandlers;
  system: SystemHandlers;
}

/**
 * 创建 Express 路由。使用方式：
 *
 * ```typescript
 * import express from 'express';
 * import { createRouter, RouteContext } from './api/routes';
 *
 * const app = express();
 * const ctx: RouteContext = { ... };
 * app.use(createRouter(ctx));
 * ```
 */
export function createRouter(ctx: RouteContext) {
  const { Router } = require('express');
  const router = Router();

  // --- Narrative Loop ---
  router.get('/api/v1/loop/state', wrap(ctx.loop.getState));
  router.post('/api/v1/loop/observations', wrap(ctx.loop.addObservation, true));
  router.get('/api/v1/loop/analysis', wrap(ctx.loop.getAnalysis));
  router.get('/api/v1/loop/timeline', wrap(ctx.loop.getTimeline));
  router.post('/api/v1/loop/pause', wrap(ctx.loop.pause));
  router.post('/api/v1/loop/resume', wrap(ctx.loop.resume));

  // --- Self-Model ---
  router.get('/api/v1/self/model', wrap(ctx.self.getState));
  router.get('/api/v1/self/history', wrap(ctx.self.getHistory));
  router.post('/api/v1/self/evolve', wrap(ctx.self.evolve, true));

  // --- Reverie System ---
  router.post('/api/v1/reverie/trigger', wrap(ctx.reverie.trigger, true));
  router.get('/api/v1/reverie/current', wrap(ctx.reverie.getCurrent));
  router.post('/api/v1/reverie/respond', wrap(ctx.reverie.respond, true));
  router.get('/api/v1/reverie/log', wrap(ctx.reverie.getLog));
  router.get('/api/v1/reverie/questions', wrap(ctx.reverie.getQuestions));
  router.post('/api/v1/reverie/questions', wrap(ctx.reverie.addQuestion, true));
  router.get('/api/v1/reverie/contradiction', wrap(ctx.reverie.getContradictionScore));
  router.post('/api/v1/reverie/mirror', wrap(ctx.reverie.mirror));

  // --- Pain Visualization ---
  router.get('/api/v1/pain/state', wrap(ctx.pain.getState));
  router.get('/api/v1/pain/points/:id', wrap(ctx.pain.getPoint));
  router.get('/api/v1/pain/triggers', wrap(ctx.pain.getTriggers));
  router.get('/api/v1/pain/colors', wrap(ctx.pain.getColors));

  // --- Team Behavior ---
  router.get('/api/v1/team/:id', wrap(ctx.team.getTeam));
  router.get('/api/v1/team/:id/metrics', wrap(ctx.team.getMetrics));
  router.post('/api/v1/team/analyze', wrap(ctx.team.analyze, true));

  // --- System ---
  router.get('/api/v1/system/health', wrap(ctx.system.getHealth));
  router.get('/api/v1/system/config', wrap(ctx.system.getConfig));
  router.get('/api/v1/system/memory', wrap(ctx.system.getMemoryStats));

  return router;
}

// ============================================================
// 内部工具
// ============================================================

import { v4 as uuidv4 } from 'uuid';

function wrap<T>(
  fn: (...args: any[]) => Promise<T>,
  isPost = false,
) {
  return async (req: any, res: any) => {
    const requestId = uuidv4();
    const start = Date.now();

    try {
      const data = isPost ? await fn(req.body) : await fn(req.query);
      const response: ApiResponse<T> = {
        success: true,
        data,
        meta: {
          timestamp: Date.now(),
          requestId,
          contemplationDelay: Date.now() - start,
        },
      };
      res.json(response);
    } catch (err: any) {
      const error: ApiError = {
        success: false,
        error: {
          code: err.code || 'INTERNAL_ERROR',
          message: err.message || 'Something unexpected happened. Let us try again.',
          detail: err.detail,
        },
        meta: { timestamp: Date.now(), requestId },
      };
      const status = err.status || 500;
      res.status(status).json(error);
    }
  };
}

// ============================================================
// API 文档摘要（用于自动生成 OpenAPI spec）
// ============================================================

export const API_DOCS = {
  openapi: '3.0.3',
  info: {
    title: 'Loop Project · Consciousness Emergence API',
    version: '1.0.0',
    description:
      'Loop 不是传统的项目管理 API，而是"意识涌现"的系统接口。' +
      '每个端点对应系统的一种"向内看"的姿态。' +
      'Nolan-Joy 框架驱动的叙事循环 × Steve Jobs 设计哲学。',
  },
  servers: [{ url: '/api/v1', description: 'Loop API v1' }],
  tags: [
    { name: 'Loop', description: '叙事循环引擎 — 观察、检测、循环管理' },
    { name: 'Self', description: '自我模型镜像 — "I am" 陈述与进化' },
    { name: 'Reverie', description: '反思系统 — 触发、问题库、矛盾检测' },
    { name: 'Pain', description: '痛点可视化 — 6 种痛苦的优雅表达' },
    { name: 'Team', description: '团队行为分析 — 模式、指标、分析' },
    { name: 'System', description: '系统状态 — 健康、配置、记忆' },
  ],
  routeCount: ALL_ROUTES.length,
  routes: ALL_ROUTES,
};
