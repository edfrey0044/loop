/**
 * Integration Manager · 统一集成入口
 *
 * 协调全部 4 个外部系统的数据收集，输出标准化事件流。
 * 实现 Nolan-Joy 的"收集→分析→反馈"闭环。
 *
 * 使用方式：
 * ```typescript
 * const manager = new IntegrationManager({
 *   slack: { enabled: true, botToken: '...', signingSecret: '...', channels: ['general'] },
 *   github: { enabled: true, accessToken: '...', webhookSecret: '...', repositories: ['org/repo'] },
 *   jira: { enabled: true, host: '...', email: '...', apiToken: '...', projects: ['PROJ'] },
 *   cicd: { enabled: true, provider: 'github_actions', apiToken: '...' },
 * });
 *
 * await manager.start(); // 开始定时轮询
 * const events = await manager.collectAll(); // 手动收集一次
 * manager.stop(); // 停止轮询
 * ```
 */

import { SlackClient } from './slack';
import { GitHubClient } from './github';
import { JiraClient } from './jira';
import { CICDClient, GenericWebhookPayload } from './cicd';
import type {
  SlackConfig, GitHubConfig, JiraConfig, CICDConfig,
  StandardEvent, IntegrationSource, CICDEvent,
} from './types';

// ============================================================
// 配置
// ============================================================

export interface IntegrationManagerConfig {
  slack?: Partial<SlackConfig>;
  github?: Partial<GitHubConfig>;
  jira?: Partial<JiraConfig>;
  cicd?: Partial<CICDConfig>;
}

// ============================================================
// 默认配置
// ============================================================

const DEFAULT_CONFIG: IntegrationManagerConfig = {
  slack: { enabled: false, pollIntervalMs: 300000, timeout: 10000, retryCount: 3, botToken: '', signingSecret: '', channels: [] },
  github: { enabled: false, pollIntervalMs: 300000, timeout: 15000, retryCount: 3, accessToken: '', webhookSecret: '', repositories: [] },
  jira: { enabled: false, pollIntervalMs: 600000, timeout: 15000, retryCount: 3, host: '', email: '', apiToken: '', projects: [] },
  cicd: { enabled: false, pollIntervalMs: 600000, timeout: 15000, retryCount: 2, provider: 'generic' },
};

// ============================================================
// Integration Manager
// ============================================================

export class IntegrationManager {
  private slack: SlackClient;
  private github: GitHubClient;
  private jira: JiraClient;
  private cicd: CICDClient;
  private intervals: Set<ReturnType<typeof setInterval>> = new Set();
  private lastCollection: Map<IntegrationSource, number> = new Map();

  constructor(config: IntegrationManagerConfig = {}) {
    const merged = this.mergeConfig(config);

    this.slack = new SlackClient(merged.slack! as SlackConfig);
    this.github = new GitHubClient(merged.github! as GitHubConfig);
    this.jira = new JiraClient(merged.jira! as JiraConfig);
    this.cicd = new CICDClient(merged.cicd! as CICDConfig, merged.github!.repositories);
  }

  // ---- 手动收集 ----

  async collectAll(since?: Date): Promise<StandardEvent[]> {
    const results = await Promise.allSettled([
      this.slack.collect(since?.getTime()),
      this.github.collect(since),
      this.jira.collect(since),
      this.cicd.collect(since),
    ]);

    const events: StandardEvent[] = [];
    const sources: IntegrationSource[] = ['slack', 'github', 'jira', 'cicd'];

    results.forEach((result, i) => {
      if (result.status === 'fulfilled') {
        events.push(...result.value);
      } else {
        console.warn(`[IntegrationManager] ${sources[i]} collection failed:`, result.reason?.message);
      }
      this.lastCollection.set(sources[i], Date.now());
    });

    return events;
  }

  async collectFrom(source: IntegrationSource, since?: Date): Promise<StandardEvent[]> {
    switch (source) {
      case 'slack': return this.slack.collect(since?.getTime());
      case 'github': return this.github.collect(since);
      case 'jira': return this.jira.collect(since);
      case 'cicd': return this.cicd.collect(since);
    }
  }

  // ---- Webhook 入口 ----

  receiveCICDWebhook(payload: GenericWebhookPayload): CICDEvent {
    return this.cicd.receiveWebhook(payload);
  }

  // 验证 Slack webhook 签名
  verifySlackSignature(body: string, headers: { 'x-slack-request-timestamp': string; 'x-slack-signature': string }): boolean {
    const secret = (this.slack as any).config?.signingSecret;
    if (!secret) {
      console.warn('[IntegrationManager] Slack signing secret not configured');
      return false;
    }

    const timestamp = headers['x-slack-request-timestamp'];
    const signature = headers['x-slack-signature'];
    const fiveMinutes = 5 * 60;
    if (Math.abs(Date.now() / 1000 - parseInt(timestamp, 10)) > fiveMinutes) {
      return false; // 重放攻击防护
    }

    const crypto = require('crypto');
    const sigBase = `v0:${timestamp}:${body}`;
    const computed = 'v0=' + crypto.createHmac('sha256', secret).update(sigBase).digest('hex');

    try {
      return crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(signature));
    } catch {
      return false;
    }
  }

  // ---- 定时轮询 ----

  start(): void {
    this.stop(); // 防止重复启动

    const slackInterval = (this.slack as any).config.pollIntervalMs;
    const githubInterval = (this.github as any).config.pollIntervalMs;
    const jiraInterval = (this.jira as any).config.pollIntervalMs;
    const cicdInterval = (this.cicd as any).config.pollIntervalMs;

    // Slack: 高频轮询（消息实时性高）
    if ((this.slack as any).config.enabled) {
      this.intervals.add(setInterval(() => {
        this.slack.collect().catch(err => console.warn('[Slack] Poll failed:', err.message));
      }, slackInterval));
    }

    // GitHub: 中频轮询
    if ((this.github as any).config.enabled) {
      this.intervals.add(setInterval(() => {
        this.github.collect().catch(err => console.warn('[GitHub] Poll failed:', err.message));
      }, githubInterval));
    }

    // Jira: 低频轮询（issue 变化慢）
    if ((this.jira as any).config.enabled) {
      this.intervals.add(setInterval(() => {
        this.jira.collect().catch(err => console.warn('[Jira] Poll failed:', err.message));
      }, jiraInterval));
    }

    // CI/CD: 低频轮询
    if ((this.cicd as any).config.enabled) {
      this.intervals.add(setInterval(() => {
        this.cicd.collect().catch(err => console.warn('[CICD] Poll failed:', err.message));
      }, cicdInterval));
    }
  }

  stop(): void {
    for (const id of this.intervals) {
      clearInterval(id);
    }
    this.intervals.clear();
  }

  // ---- 状态 ----

  getLastCollection(source: IntegrationSource): number | undefined {
    return this.lastCollection.get(source);
  }

  getAllLastCollections(): Record<string, number | undefined> {
    return {
      slack: this.lastCollection.get('slack'),
      github: this.lastCollection.get('github'),
      jira: this.lastCollection.get('jira'),
      cicd: this.lastCollection.get('cicd'),
    };
  }

  // ---- 内部 ----

  private mergeConfig(user: IntegrationManagerConfig): IntegrationManagerConfig {
    return {
      slack: { ...DEFAULT_CONFIG.slack, ...user.slack },
      github: { ...DEFAULT_CONFIG.github, ...user.github },
      jira: { ...DEFAULT_CONFIG.jira, ...user.jira },
      cicd: { ...DEFAULT_CONFIG.cicd, ...user.cicd },
    };
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Re-export types
export type {
  SlackConfig, GitHubConfig, JiraConfig, CICDConfig,
  StandardEvent, IntegrationSource, CICDEvent,
} from './types';
export type { GenericWebhookPayload } from './cicd';
