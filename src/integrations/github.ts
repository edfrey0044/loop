/**
 * GitHub Integration · 代码协作模式收集
 *
 * 从 GitHub 收集 commits、PRs 和 review 数据，转化为 Loop 标准事件。
 * 支持 REST API 和 webhook 两种模式。
 */

import type {
  GitHubConfig, GitHubCommit, GitHubPullRequest, StandardEvent,
} from './types';

// ============================================================
// 客户端
// ============================================================

export class GitHubClient {
  private config: GitHubConfig;
  private baseUrl: string;

  constructor(config: GitHubConfig) {
    this.config = {
      pollIntervalMs: 300000,
      timeout: 15000,
      retryCount: 3,
      ...config,
    };
    this.baseUrl = config.orgName
      ? `https://api.github.com/orgs/${config.orgName}`
      : 'https://api.github.com';
  }

  private async request<T>(endpoint: string, attempt = 0): Promise<T> {
    const url = endpoint.startsWith('http') ? endpoint : `${this.baseUrl}${endpoint}`;

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.config.timeout);

      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${this.config.accessToken}`,
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
        },
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!response.ok) {
        throw new Error(`GitHub API ${response.status}: ${response.statusText}`);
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

  // ---- Commits ----

  async getCommits(repo: string, since?: Date): Promise<GitHubCommit[]> {
    const endpoint = `/repos/${repo}/commits`;
    const params = new URLSearchParams({ per_page: '100' });
    if (since) params.set('since', since.toISOString());

    const data = await this.request<any[]>(`${endpoint}?${params.toString()}`);

    return data.map((c: any) => ({
      sha: c.sha,
      message: c.commit?.message || '',
      author: c.commit?.author?.name || c.author?.login || 'unknown',
      authorEmail: c.commit?.author?.email || '',
      repository: repo,
      branch: '', // GitHub commits API doesn't return branch
      filesChanged: c.files?.length || 0,
      additions: c.stats?.additions || 0,
      deletions: c.stats?.deletions || 0,
      timestamp: new Date(c.commit?.author?.date || Date.now()).getTime(),
      url: c.html_url || '',
    }));
  }

  // ---- Pull Requests ----

  async getPullRequests(repo: string, state: 'open' | 'closed' | 'all' = 'all'): Promise<GitHubPullRequest[]> {
    const endpoint = `/repos/${repo}/pulls`;
    const params = new URLSearchParams({ state, per_page: '50', sort: 'updated', direction: 'desc' });

    const data = await this.request<any[]>(`${endpoint}?${params.toString()}`);

    return data.map((pr: any) => ({
      number: pr.number,
      title: pr.title,
      author: pr.user?.login || 'unknown',
      repository: repo,
      state: pr.merged_at ? 'merged' : (pr.state === 'closed' ? 'closed' : 'open'),
      createdAt: new Date(pr.created_at).getTime(),
      mergedAt: pr.merged_at ? new Date(pr.merged_at).getTime() : null,
      closedAt: pr.closed_at ? new Date(pr.closed_at).getTime() : null,
      reviewCount: pr.review_comments || 0,
      commentCount: pr.comments || 0,
      additions: pr.additions || 0,
      deletions: pr.deletions || 0,
      url: pr.html_url || '',
    }));
  }

  // ---- 收集（所有仓库） ----

  async collect(since?: Date): Promise<StandardEvent[]> {
    if (!this.config.enabled) return [];

    const repos = this.config.repositories;
    if (repos.length === 0) return [];

    const events: StandardEvent[] = [];
    const sinceDate = since || new Date(Date.now() - 3600000); // 默认 1 小时

    for (const repo of repos) {
      try {
        const [commits, prs] = await Promise.all([
          this.getCommits(repo, sinceDate),
          this.getPullRequests(repo, 'all'),
        ]);

        // Commits → StandardEvent
        for (const c of commits) {
          if (c.timestamp < sinceDate.getTime()) continue;
          events.push({
            id: `gh_commit_${c.sha}`,
            source: 'github',
            type: 'commit',
            content: c.message.split('\n')[0],
            url: c.url,
            author: c.author,
            authorRole: 'developer',
            timestamp: c.timestamp,
            metadata: {
              repository: c.repository,
              sha: c.sha,
              filesChanged: c.filesChanged,
              additions: c.additions,
              deletions: c.deletions,
            },
          });
        }

        // PRs → StandardEvent
        for (const pr of prs) {
          if (pr.createdAt < sinceDate.getTime() && pr.mergedAt && pr.mergedAt < sinceDate.getTime()) continue;
          const isMerged = pr.state === 'merged';
          events.push({
            id: `gh_pr_${repo}_${pr.number}`,
            source: 'github',
            type: isMerged ? 'pr_merged' : (pr.state === 'closed' ? 'pr_closed' : 'pr_open'),
            content: pr.title,
            url: pr.url,
            author: pr.author,
            authorRole: 'developer',
            timestamp: pr.mergedAt || pr.closedAt || pr.createdAt,
            metadata: {
              repository: pr.repository,
              number: pr.number,
              state: pr.state,
              reviewCount: pr.reviewCount,
              commentCount: pr.commentCount,
              additions: pr.additions,
              deletions: pr.deletions,
            },
          });
        }
      } catch (err) {
        // 单个仓库失败不阻塞其他仓库
        console.warn(`[GitHub] Failed to collect from ${repo}:`, (err as Error).message);
      }
    }

    return events;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
