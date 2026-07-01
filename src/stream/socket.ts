/**
 * WebSocket Server · 实时数据流
 *
 * 基于 ws 库的 WebSocket 服务器，提供：
 *   - 连接生命周期管理（心跳、超时、限流）
 *   - 频道订阅机制（按事件源订阅）
 *   - 广播与定向推送
 *   - 断线重连支持
 *
 * Nolan-Joy：实时流是系统的"脉搏"，不是数据管道，是意识的血液流动。
 */

import { Server as HTTPServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { v4 as uuidv4 } from 'uuid';

// ============================================================
// 类型
// ============================================================

export type StreamChannel = 'loop' | 'self' | 'reverie' | 'pain' | 'team' | 'system' | 'all';

export interface StreamMessage {
  id: string;
  channel: StreamChannel;
  type: string;
  payload: unknown;
  timestamp: number;
}

export interface ClientInfo {
  id: string;
  ws: WebSocket;
  subscribedChannels: Set<StreamChannel>;
  connectedAt: number;
  lastHeartbeat: number;
  ip: string;
}

// ============================================================
// 配置
// ============================================================

export interface StreamConfig {
  port?: number; // 独立端口（若不传入 httpserver）
  path?: string; // WebSocket 路径
  heartbeatIntervalMs: number; // 心跳间隔
  clientTimeoutMs: number; // 客户端超时（无心跳则断开）
  maxConnections: number;
  maxMessageSize: number; // bytes
  rateLimitPerSecond: number; // 每客户端每秒最大消息数
}

const DEFAULT_CONFIG: StreamConfig = {
  path: '/ws',
  heartbeatIntervalMs: 30000,
  clientTimeoutMs: 120000,
  maxConnections: 1000,
  maxMessageSize: 65536, // 64KB
  rateLimitPerSecond: 50,
};

// ============================================================
// WebSocket 服务器
// ============================================================

export class StreamServer {
  private wss: WebSocketServer | null = null;
  private clients: Map<string, ClientInfo> = new Map();
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private config: StreamConfig;
  private messageCache: Map<StreamChannel, StreamMessage[]> = new Map();
  private cacheMaxSize = 200;

  constructor(config: Partial<StreamConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  // ---- 启动 ----

  attach(server: HTTPServer): void {
    this.wss = new WebSocketServer({
      server,
      path: this.config.path,
      maxPayload: this.config.maxMessageSize,
    });

    this.wss.on('connection', (ws, req) => this.handleConnection(ws, req));
    this.startHeartbeat();

    console.log(`[Stream] WebSocket server attached at ${this.config.path}`);
  }

  listen(port?: number): void {
    const p = port || this.config.port || 0;
    this.wss = new WebSocketServer({ port: p, path: this.config.path });
    this.wss.on('connection', (ws, req) => this.handleConnection(ws, req));
    this.startHeartbeat();
    console.log(`[Stream] WebSocket server listening on port ${p}`);
  }

  // ---- 连接管理 ----

  private handleConnection(ws: WebSocket, req: any): void {
    // 连接数限制
    if (this.clients.size >= this.config.maxConnections) {
      ws.close(1013, 'Server at capacity');
      return;
    }

    const clientId = uuidv4();
    const ip = req.socket?.remoteAddress || req.headers?.['x-forwarded-for'] || 'unknown';
    const now = Date.now();

    const client: ClientInfo = {
      id: clientId,
      ws,
      subscribedChannels: new Set(['all']),
      connectedAt: now,
      lastHeartbeat: now,
      ip,
    };

    this.clients.set(clientId, client);

    // 限流计数器
    const msgCounts: number[] = [];

    ws.on('message', (raw) => {
      client.lastHeartbeat = Date.now();

      // 限流检查
      const now = Date.now();
      msgCounts.push(now);
      const recentMsgs = msgCounts.filter(t => now - t < 1000);
      if (recentMsgs.length > this.config.rateLimitPerSecond) {
        ws.send(JSON.stringify({ type: 'error', payload: { code: 'RATE_LIMITED', message: 'Too many messages' } }));
        return;
      }
      // 清理旧计数
      if (msgCounts.length > 100) msgCounts.splice(0, msgCounts.length - 100);

      try {
        const msg = JSON.parse(raw.toString());
        this.handleClientMessage(clientId, msg);
      } catch {
        ws.send(JSON.stringify({ type: 'error', payload: { code: 'INVALID_JSON', message: 'Invalid message format' } }));
      }
    });

    ws.on('close', () => {
      this.clients.delete(clientId);
    });

    ws.on('error', () => {
      this.clients.delete(clientId);
    });

    // 发送欢迎消息（含历史缓存）
    ws.send(JSON.stringify({
      type: 'connected',
      payload: {
        clientId,
        config: {
          heartbeatIntervalMs: this.config.heartbeatIntervalMs,
        },
        recentEvents: this.getRecentForChannel('all'),
      },
      timestamp: Date.now(),
    }));
  }

  private handleClientMessage(clientId: string, msg: Record<string, unknown>): void {
    const client = this.clients.get(clientId);
    if (!client) return;

    switch (msg.type) {
      case 'subscribe': {
        const channels = (msg.channels as string[]) || ['all'];
        client.subscribedChannels = new Set(channels as StreamChannel[]);
        client.ws.send(JSON.stringify({
          type: 'subscribed',
          payload: { channels: [...client.subscribedChannels] },
          timestamp: Date.now(),
        }));
        break;
      }
      case 'unsubscribe': {
        const channels = (msg.channels as string[]) || [];
        for (const ch of channels) {
          client.subscribedChannels.delete(ch as StreamChannel);
        }
        client.ws.send(JSON.stringify({
          type: 'unsubscribed',
          payload: { channels },
          timestamp: Date.now(),
        }));
        break;
      }
      case 'ping': {
        client.ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
        break;
      }
      default:
        client.ws.send(JSON.stringify({
          type: 'error',
          payload: { code: 'UNKNOWN_TYPE', message: `Unknown message type: ${msg.type}` },
          timestamp: Date.now(),
        }));
    }
  }

  // ---- 发送 ----

  broadcast(channel: StreamChannel, type: string, payload: unknown): void {
    const message: StreamMessage = {
      id: uuidv4(),
      channel,
      type,
      payload,
      timestamp: Date.now(),
    };

    // 缓存
    this.cacheMessage(channel, message);

    // 广播
    const data = JSON.stringify(message);
    for (const client of this.clients.values()) {
      if (this.clientSubscribesTo(client, channel)) {
        if (client.ws.readyState === WebSocket.OPEN) {
          client.ws.send(data);
        }
      }
    }
  }

  sendTo(clientId: string, channel: StreamChannel, type: string, payload: unknown): void {
    const client = this.clients.get(clientId);
    if (!client || client.ws.readyState !== WebSocket.OPEN) return;

    const message: StreamMessage = {
      id: uuidv4(),
      channel,
      type,
      payload,
      timestamp: Date.now(),
    };

    client.ws.send(JSON.stringify(message));
    this.cacheMessage(channel, message);
  }

  // 将 StandardEvent 批量推送到对应频道
  pushEvents(events: Array<{ id: string; source: string; type: string; content: string; timestamp: number; metadata: Record<string, unknown> }>): void {
    // 按 source 分组，推送到对应频道
    const bySource: Record<string, typeof events> = {};
    for (const e of events) {
      const ch = e.source; // 'slack' | 'github' | 'jira' | 'cicd' → 'team' 频道
      const channel = (ch === 'slack' || ch === 'github' || ch === 'jira' || ch === 'cicd') ? 'team' : 'system';
      if (!bySource[channel]) bySource[channel] = [];
      bySource[channel].push(e);
    }

    for (const [channel, evts] of Object.entries(bySource)) {
      for (const e of evts) {
        this.broadcast(channel as StreamChannel, `event_${e.source}`, e);
      }
      // 也发送汇总
      this.broadcast(channel as StreamChannel, 'batch', {
        count: evts.length,
        sources: [...new Set(evts.map(e => e.source))],
        latestTimestamp: Math.max(...evts.map(e => e.timestamp)),
      });
    }
  }

  // ---- 心跳 ----

  private startHeartbeat(): void {
    this.heartbeatTimer = setInterval(() => {
      const now = Date.now();
      for (const [id, client] of this.clients) {
        // 超时断开
        if (now - client.lastHeartbeat > this.config.clientTimeoutMs) {
          client.ws.terminate();
          this.clients.delete(id);
          continue;
        }
        // 发送心跳
        if (client.ws.readyState === WebSocket.OPEN) {
          client.ws.send(JSON.stringify({ type: 'heartbeat', timestamp: now }));
        }
      }
    }, this.config.heartbeatIntervalMs);
  }

  // ---- 缓存 ----

  private cacheMessage(channel: StreamChannel, msg: StreamMessage): void {
    if (!this.messageCache.has(channel)) {
      this.messageCache.set(channel, []);
    }
    const cache = this.messageCache.get(channel)!;
    cache.push(msg);
    if (cache.length > this.cacheMaxSize) {
      cache.splice(0, cache.length - this.cacheMaxSize);
    }
  }

  private getRecentForChannel(channel: StreamChannel): StreamMessage[] {
    if (channel === 'all') {
      const all: StreamMessage[] = [];
      for (const cache of this.messageCache.values()) {
        all.push(...cache.slice(-50));
      }
      return all.sort((a, b) => b.timestamp - a.timestamp).slice(0, 100);
    }
    return (this.messageCache.get(channel) || []).slice(-100);
  }

  private clientSubscribesTo(client: ClientInfo, channel: StreamChannel): boolean {
    return client.subscribedChannels.has('all') || client.subscribedChannels.has(channel);
  }

  // ---- 状态 ----

  getStats(): { connections: number; channels: Record<string, number>; uptime: number } {
    const channelCounts: Record<string, number> = {};
    for (const client of this.clients.values()) {
      for (const ch of client.subscribedChannels) {
        channelCounts[ch] = (channelCounts[ch] || 0) + 1;
      }
    }

    return {
      connections: this.clients.size,
      channels: channelCounts,
      uptime: process.uptime(),
    };
  }

  getClientIds(): string[] {
    return [...this.clients.keys()];
  }

  // ---- 关闭 ----

  close(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }

    for (const client of this.clients.values()) {
      client.ws.close(1001, 'Server shutting down');
    }
    this.clients.clear();

    if (this.wss) {
      this.wss.close();
      this.wss = null;
    }
  }
}
