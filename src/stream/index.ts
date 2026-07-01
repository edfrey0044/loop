/**
 * Stream Index · 实时数据流入口
 *
 * 将 StreamServer 与 IntegrationManager 对接，
 * 实现"收集 → 推送"的实时管道。
 *
 * Nolan-Joy：数据不是静态的，是流动的。流是系统的脉搏。
 *
 * 使用方式：
 * ```typescript
 * import { createServer } from 'http';
 * import { createStreamPipeline, StreamPipeline } from './stream';
 * import { IntegrationManager } from './integrations';
 *
 * const http = createServer();
 * const integrations = new IntegrationManager({ ... });
 * const pipeline = createStreamPipeline(integrations, http);
 * pipeline.start(); // 开始定时收集+推送
 * ```
 */

import { Server as HTTPServer } from 'http';
import { StreamServer, StreamConfig, StreamChannel } from './socket';
import type { IntegrationManager, StandardEvent } from '../integrations';

// ============================================================
// Pipeline
// ============================================================

export interface PipelineConfig {
  stream?: Partial<StreamConfig>;
  collectIntervalMs?: number; // 定时收集间隔（默认 30s）
}

const DEFAULT_PIPELINE_CONFIG: PipelineConfig = {
  collectIntervalMs: 30000,
};

export class StreamPipeline {
  private stream: StreamServer;
  private integrations: IntegrationManager;
  private collectTimer: ReturnType<typeof setInterval> | null = null;
  private config: PipelineConfig;

  constructor(integrations: IntegrationManager, config: PipelineConfig = {}) {
    this.config = { ...DEFAULT_PIPELINE_CONFIG, ...config };
    this.stream = new StreamServer(config.stream);
    this.integrations = integrations;
  }

  // ---- 启动 ----

  attach(httpServer: HTTPServer): void {
    this.stream.attach(httpServer);
    console.log('[Pipeline] Stream attached to HTTP server');
  }

  listen(port?: number): void {
    this.stream.listen(port);
  }

  start(): void {
    this.integrations.start(); // 启动各集成的时间轮询

    // 统一的收集→推送管道
    this.collectTimer = setInterval(async () => {
      try {
        const events = await this.integrations.collectAll();
        if (events.length > 0) {
          this.stream.pushEvents(events.map(e => ({
            id: e.id,
            source: e.source,
            type: e.type,
            content: e.content,
            timestamp: e.timestamp,
            metadata: e.metadata,
          })));
        }
      } catch (err) {
        // 管道错误不应崩溃
      }
    }, this.config.collectIntervalMs!);

    console.log(`[Pipeline] Started, collecting every ${this.config.collectIntervalMs}ms`);
  }

  stop(): void {
    if (this.collectTimer) {
      clearInterval(this.collectTimer);
      this.collectTimer = null;
    }
    this.integrations.stop();
    this.stream.close();
  }

  // ---- 推送 ----

  /**
   * 手动推送数据到指定频道（用于 webhook 实时事件）
   */
  push(channel: StreamChannel, type: string, payload: unknown): void {
    this.stream.broadcast(channel, type, payload);
  }

  /**
   * 将外部收集的 StandardEvent 直接推送到实时流
   */
  pushEvents(events: StandardEvent[]): void {
    this.stream.pushEvents(events.map(e => ({
      id: e.id,
      source: e.source,
      type: e.type,
      content: e.content,
      timestamp: e.timestamp,
      metadata: e.metadata,
    })));
  }

  /**
   * 推送系统状态快照
   */
  pushSystemStatus(status: Record<string, unknown>): void {
    this.stream.broadcast('system', 'status', {
      ...status,
      timestamp: Date.now(),
    });
  }

  /**
   * 推送自我模型变化
   */
  pushSelfEvolution(oldStatement: string, newStatement: string): void {
    this.stream.broadcast('self', 'evolution', {
      from: oldStatement,
      to: newStatement,
      timestamp: Date.now(),
    });
  }

  /**
   * 推送痛点变化
   */
  pushPainUpdate(painState: unknown): void {
    this.stream.broadcast('pain', 'update', painState);
  }

  // ---- 状态 ----

  getStats(): ReturnType<StreamServer['getStats']> {
    return this.stream.getStats();
  }

  getStream(): StreamServer {
    return this.stream;
  }

  getIntegrations(): IntegrationManager {
    return this.integrations;
  }
}

// ============================================================
// 工厂
// ============================================================

export function createStreamPipeline(
  integrations: IntegrationManager,
  httpServer?: HTTPServer,
  config?: PipelineConfig,
): StreamPipeline {
  const pipeline = new StreamPipeline(integrations, config);
  if (httpServer) {
    pipeline.attach(httpServer);
  }
  return pipeline;
}

// Re-export
export type { StreamConfig, StreamChannel, StreamMessage, ClientInfo } from './socket';
export { StreamServer } from './socket';
