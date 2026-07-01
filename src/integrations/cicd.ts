/**
 * CI/CD Integration · 构建与部署状态收集
 *
 * 支持多种 CI/CD 提供者（GitHub Actions / GitLab CI / Jenkins / CircleCI）
 * 通过统一抽象层收集构建事件，转化为 Loop 标准事件。
 */

import type {
  CICDConfig, CICDEvent, StandardEvent,
} from './types';

// ============================================================
// 提供者接口
// ============================================================

interface ProviderAdapter {
  fetchRecentEvents(since: Date): Promise<CICDEvent[]>;
}

// ============================================================
// GitHub Actions 适配器
// ============================================================

class GitHubActionsAdapter implements ProviderAdapter {
  private token: string;
  private repos: string[];

  constructor(token: string, repos: string[]) {
    this.token = token;
    this.repos = repos;
  }

  async fetchRecentEvents(since: Date): Promise<CICDEvent[]> {
    const events: CICDEvent[] = [];

    for (const repo of this.repos) {
      try {
        const url = `https://api.github.com/repos/${repo}/actions/runs?per_page=30&created=>${since.toISOString()}`;
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 10000);

        const response = await fetch(url, {
          headers: {
            Authorization: `Bearer ${this.token}`,
            Accept: 'application/vnd.github+json',
            'X-GitHub-Api-Version': '2022-11-28',
          },
          signal: controller.signal,
        });
        clearTimeout(timer);

        if (!response.ok) continue;
        const data = await response.json() as any;

        for (const run of (data.workflow_runs || [])) {
          const started = new Date(run.created_at).getTime();
          const finished = run.updated_at ? new Date(run.updated_at).getTime() : null;
          const duration = finished ? (finished - started) / 1000 : 0;

          events.push({
            id: `gha_${run.id}`,
            provider: 'github_actions',
            type: run.event === 'deployment' ? 'deploy' : 'build',
            status: this.mapStatus(run.conclusion || run.status),
            pipeline: run.name || run.workflow_id?.toString() || 'unknown',
            branch: run.head_branch || 'unknown',
            commit: run.head_sha?.substring(0, 7) || 'unknown',
            author: run.actor?.login || run.head_commit?.author?.name || 'unknown',
            duration,
            startedAt: started,
            finishedAt: finished,
            url: run.html_url || '',
            errorMessage: run.conclusion === 'failure' ? `Workflow "${run.name}" failed` : undefined,
          });
        }
      } catch {
        // 单个 repo 失败不阻塞
      }
    }

    return events;
  }

  private mapStatus(conclusion: string | null): CICDEvent['status'] {
    switch (conclusion) {
      case 'success': return 'success';
      case 'failure': case 'timed_out': return 'failure';
      case 'cancelled': case 'skipped': return 'cancelled';
      case 'in_progress': case 'queued': case 'pending': return 'running';
      default: return 'running';
    }
  }
}

// ============================================================
// Generic Webhook 适配器（接收任意 CI/CD webhook）
// ============================================================

export interface GenericWebhookPayload {
  id: string;
  provider?: string;
  type?: string;
  status?: string;
  pipeline?: string;
  branch?: string;
  commit?: string;
  author?: string;
  duration?: number;
  startedAt?: number;
  finishedAt?: number;
  url?: string;
  errorMessage?: string;
}

class GenericWebhookAdapter implements ProviderAdapter {
  private receivedEvents: CICDEvent[] = [];

  receive(payload: GenericWebhookPayload): CICDEvent {
    const event: CICDEvent = {
      id: payload.id || `generic_${Date.now()}`,
      provider: payload.provider || 'generic',
      type: (payload.type as CICDEvent['type']) || 'build',
      status: (payload.status as CICDEvent['status']) || 'running',
      pipeline: payload.pipeline || 'unknown',
      branch: payload.branch || 'unknown',
      commit: payload.commit || 'unknown',
      author: payload.author || 'unknown',
      duration: payload.duration || 0,
      startedAt: payload.startedAt || Date.now(),
      finishedAt: payload.finishedAt || null,
      url: payload.url || '',
      errorMessage: payload.errorMessage,
    };
    this.receivedEvents.push(event);
    // 保留最近 1000 个事件
    if (this.receivedEvents.length > 1000) {
      this.receivedEvents = this.receivedEvents.slice(-500);
    }
    return event;
  }

  async fetchRecentEvents(since: Date): Promise<CICDEvent[]> {
    return this.receivedEvents.filter(e => e.startedAt >= since.getTime());
  }
}

// ============================================================
// 客户端
// ============================================================

export class CICDClient {
  private config: CICDConfig;
  private adapter: ProviderAdapter;
  private webhookAdapter?: GenericWebhookAdapter;

  constructor(config: CICDConfig, repos: string[] = []) {
    this.config = {
      pollIntervalMs: 600000,
      timeout: 15000,
      retryCount: 2,
      ...config,
    };

    switch (config.provider) {
      case 'github_actions':
        this.adapter = new GitHubActionsAdapter(config.apiToken || '', repos);
        break;
      case 'generic':
      default: {
        const generic = new GenericWebhookAdapter();
        this.webhookAdapter = generic;
        this.adapter = generic;
        break;
      }
    }
  }

  /**
   * 接收 webhook 事件（generic 模式）。
   * GitHub Actions / GitLab CI / Jenkins 的 webhook 应先转换为 GenericWebhookPayload。
   */
  receiveWebhook(payload: GenericWebhookPayload): CICDEvent {
    if (!this.webhookAdapter) {
      throw new Error('Webhook receive only supported in generic mode');
    }
    return this.webhookAdapter.receive(payload);
  }

  // ---- 收集 ----

  async collect(since?: Date): Promise<StandardEvent[]> {
    if (!this.config.enabled) return [];

    const sinceDate = since || new Date(Date.now() - 3600000);

    const rawEvents = await this.adapter.fetchRecentEvents(sinceDate);

    return rawEvents.map(e => ({
      id: `cicd_${e.id}`,
      source: 'cicd' as const,
      type: e.type === 'deploy' ? 'deploy' : 'build',
      content: `${e.pipeline} ${e.status}${e.errorMessage ? `: ${e.errorMessage}` : ''}`,
      url: e.url,
      author: e.author,
      authorRole: 'developer',
      timestamp: e.finishedAt || e.startedAt,
      metadata: {
        provider: e.provider,
        pipeline: e.pipeline,
        branch: e.branch,
        commit: e.commit,
        status: e.status,
        duration: e.duration,
        isFailure: e.status === 'failure',
        errorMessage: e.errorMessage,
      },
    }));
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
