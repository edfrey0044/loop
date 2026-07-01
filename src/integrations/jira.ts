/**
 * Jira Integration · 项目任务管理数据收集
 *
 * 从 Jira 收集 issues、sprints 和任务流转数据，转化为 Loop 标准事件。
 * 重点捕获：瓶颈（长期卡住的 issue）、任务模式、Sprint 健康度。
 */

import type {
  JiraConfig, JiraIssue, JiraSprint, StandardEvent,
} from './types';

// ============================================================
// 客户端
// ============================================================

export class JiraClient {
  private config: JiraConfig;

  constructor(config: JiraConfig) {
    this.config = {
      pollIntervalMs: 600000, // 10 min
      timeout: 15000,
      retryCount: 3,
      ...config,
    };
  }

  private async request<T>(endpoint: string, attempt = 0): Promise<T> {
    const url = `${this.config.host}/rest/api/3/${endpoint}`;

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.config.timeout);

      const auth = Buffer.from(`${this.config.email}:${this.config.apiToken}`).toString('base64');
      const response = await fetch(url, {
        headers: {
          Authorization: `Basic ${auth}`,
          Accept: 'application/json',
        },
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!response.ok) {
        throw new Error(`Jira API ${response.status}: ${response.statusText}`);
      }
      return (await response.json()) as T;
    } catch (err: any) {
      if (attempt < this.config.retryCount) {
        await this.delay(1000 * (attempt + 1));
        return this.request<T>(endpoint, attempt + 1);
      }
      throw err;
    }
  }

  // ---- Issues ----

  async getIssues(project: string, updatedSince?: string): Promise<JiraIssue[]> {
    let jql = `project = "${project}"`;
    if (updatedSince) {
      jql += ` AND updated >= "${updatedSince}"`;
    }
    jql += ' ORDER BY updated DESC';

    const params = new URLSearchParams({
      jql,
      maxResults: '100',
      fields: 'summary,issuetype,status,priority,assignee,reporter,created,updated,resolutiondate,customfield_10016', // customfield_10016 = story points (common)
    });

    const data = await this.request<any>(`search?${params.toString()}`);

    return (data.issues || []).map((issue: any) => {
      const created = new Date(issue.fields.created).getTime();
      const resolved = issue.fields.resolutiondate ? new Date(issue.fields.resolutiondate).getTime() : null;
      const updated = new Date(issue.fields.updated).getTime();
      const cycleTime = resolved ? (resolved - created) / (1000 * 3600 * 24) : null;

      return {
        key: issue.key,
        summary: issue.fields.summary || '',
        type: issue.fields.issuetype?.name || 'Unknown',
        status: issue.fields.status?.name || 'Unknown',
        priority: issue.fields.priority?.name || 'Medium',
        assignee: issue.fields.assignee?.displayName || null,
        reporter: issue.fields.reporter?.displayName || 'Unknown',
        project,
        sprint: null, // 需要额外 API 获取 sprint 信息
        storyPoints: issue.fields.customfield_10016 || null,
        createdAt: created,
        updatedAt: updated,
        resolvedAt: resolved,
        cycleTimeDays: cycleTime ? Math.round(cycleTime * 10) / 10 : null,
        url: `${this.config.host}/browse/${issue.key}`,
      };
    });
  }

  // ---- Sprints ----

  async getSprints(boardId: number): Promise<JiraSprint[]> {
    const data = await this.request<any>(`board/${boardId}/sprint?state=active,future`);

    return (data.values || []).map((s: any) => ({
      id: s.id,
      name: s.name,
      state: s.state,
      startDate: s.startDate ? new Date(s.startDate).getTime() : 0,
      endDate: s.endDate ? new Date(s.endDate).getTime() : 0,
      completedIssues: 0,
      totalIssues: 0,
    }));
  }

  async getSprintIssues(sprintId: number): Promise<string[]> {
    const data = await this.request<any>(`sprint/${sprintId}/issue?maxResults=200`);
    return (data.issues || []).map((i: any) => i.key);
  }

  // ---- 收集 ----

  async collect(since?: Date): Promise<StandardEvent[]> {
    if (!this.config.enabled) return [];

    const events: StandardEvent[] = [];
    const sinceStr = since ? since.toISOString().split('T')[0] : undefined;

    for (const project of this.config.projects) {
      try {
        const issues = await this.getIssues(project, sinceStr);

        for (const issue of issues) {
          // 判断事件类型
          let eventType = 'issue_updated';
          if (issue.resolvedAt && issue.resolvedAt > (since?.getTime() || 0)) {
            eventType = 'issue_resolved';
          } else if (issue.updatedAt > (since?.getTime() || 0)) {
            eventType = 'issue_updated';
          }

          // 瓶颈检测：超过 5 天未更新且未解决
          const stuckDays = issue.resolvedAt ? null
            : Math.round((Date.now() - issue.updatedAt) / (1000 * 3600 * 24));

          events.push({
            id: `jira_${issue.key}`,
            source: 'jira',
            type: eventType,
            content: issue.summary,
            url: issue.url,
            author: issue.assignee || issue.reporter,
            authorRole: issue.assignee ? 'assignee' : 'reporter',
            timestamp: issue.updatedAt,
            metadata: {
              key: issue.key,
              issueType: issue.type,
              status: issue.status,
              priority: issue.priority,
              project: issue.project,
              storyPoints: issue.storyPoints,
              cycleTimeDays: issue.cycleTimeDays,
              stuckDays,
              isBottleneck: stuckDays !== null && stuckDays > 5,
            },
          });
        }
      } catch (err) {
        console.warn(`[Jira] Failed to collect from project ${project}:`, (err as Error).message);
      }
    }

    return events;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
