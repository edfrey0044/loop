/**
 * Integration Types · 外部系统集成公共类型
 *
 * 所有集成的统一数据模型，将外部系统数据标准化为 Loop 内部的
 * Observation / TeamBehavior 格式。
 */

// ============================================================
// 集成配置
// ============================================================

export interface IntegrationConfig {
  enabled: boolean;
  pollIntervalMs: number; // 轮询间隔（0 = 仅 webhook）
  timeout: number;
  retryCount: number;
}

export interface SlackConfig extends IntegrationConfig {
  botToken: string;
  signingSecret: string;
  channels: string[];
}

export interface GitHubConfig extends IntegrationConfig {
  accessToken: string;
  webhookSecret: string;
  repositories: string[];
  orgName?: string;
}

export interface JiraConfig extends IntegrationConfig {
  host: string; // https://your-domain.atlassian.net
  email: string;
  apiToken: string;
  projects: string[];
}

export interface CICDConfig extends IntegrationConfig {
  provider: 'github_actions' | 'gitlab_ci' | 'jenkins' | 'circleci' | 'generic';
  webhookSecret?: string;
  apiToken?: string;
  endpoint?: string; // generic webhook endpoint
}

// ============================================================
// 标准化事件
// ============================================================

export type IntegrationSource = 'slack' | 'github' | 'jira' | 'cicd';

export interface StandardEvent {
  id: string;
  source: IntegrationSource;
  type: string;
  content: string;
  url: string;
  author: string;
  authorRole: string;
  timestamp: number;
  metadata: Record<string, unknown>;
}

// ============================================================
// Slack
// ============================================================

export interface SlackMessage {
  ts: string;
  channel: string;
  user: string;
  username?: string;
  text: string;
  threadTs?: string;
  replyCount?: number;
  reactionCount?: number;
  timestamp: number;
}

export interface SlackChannel {
  id: string;
  name: string;
  isPrivate: boolean;
  memberCount: number;
  topic: string;
}

// ============================================================
// GitHub
// ============================================================

export interface GitHubCommit {
  sha: string;
  message: string;
  author: string;
  authorEmail: string;
  repository: string;
  branch: string;
  filesChanged: number;
  additions: number;
  deletions: number;
  timestamp: number;
  url: string;
}

export interface GitHubPullRequest {
  number: number;
  title: string;
  author: string;
  repository: string;
  state: 'open' | 'closed' | 'merged';
  createdAt: number;
  mergedAt: number | null;
  closedAt: number | null;
  reviewCount: number;
  commentCount: number;
  additions: number;
  deletions: number;
  url: string;
}

// ============================================================
// Jira
// ============================================================

export interface JiraIssue {
  key: string;
  summary: string;
  type: string; // Bug, Story, Task, Epic
  status: string;
  priority: string;
  assignee: string | null;
  reporter: string;
  project: string;
  sprint: string | null;
  storyPoints: number | null;
  createdAt: number;
  updatedAt: number;
  resolvedAt: number | null;
  cycleTimeDays: number | null;
  url: string;
}

export interface JiraSprint {
  id: number;
  name: string;
  state: 'active' | 'closed' | 'future';
  startDate: number;
  endDate: number;
  completedIssues: number;
  totalIssues: number;
}

// ============================================================
// CI/CD
// ============================================================

export interface CICDEvent {
  id: string;
  provider: string;
  type: 'build' | 'deploy' | 'test' | 'release';
  status: 'success' | 'failure' | 'running' | 'cancelled';
  pipeline: string;
  branch: string;
  commit: string;
  author: string;
  duration: number; // seconds
  startedAt: number;
  finishedAt: number | null;
  url: string;
  errorMessage?: string;
}
