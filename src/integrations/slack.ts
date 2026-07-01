/**
 * Slack Integration · 团队沟通模式收集
 *
 * 从 Slack 收集消息和频道数据，转化为 Loop 的标准事件格式。
 * 支持轮询模式（REST API）和 webhook 事件接收。
 */

import type {
  SlackConfig, SlackMessage, SlackChannel, StandardEvent,
} from './types';

// ============================================================
// 客户端
// ============================================================

export class SlackClient {
  private config: SlackConfig;
  private baseUrl = 'https://slack.com/api';

  constructor(config: SlackConfig) {
    this.config = {
      pollIntervalMs: 300000, // 5 min
      timeout: 10000,
      retryCount: 3,
      ...config,
    };
  }

  private async request<T>(
    endpoint: string,
    params: Record<string, string> = {},
    attempt = 0,
  ): Promise<T> {
    const url = new URL(`${this.baseUrl}/${endpoint}`);
    Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.config.timeout);

      const response = await fetch(url.toString(), {
        headers: {
          Authorization: `Bearer ${this.config.botToken}`,
          'Content-Type': 'application/json',
        },
        signal: controller.signal,
      });
      clearTimeout(timer);

      const data = await response.json() as any;
      if (!data.ok) {
        throw new Error(`Slack API error: ${data.error}`);
      }
      return data as T;
    } catch (err: any) {
      if (attempt < this.config.retryCount) {
        await this.delay(1000 * (attempt + 1));
        return this.request<T>(endpoint, params, attempt + 1);
      }
      throw err;
    }
  }

  // ---- 频道 ----

  async getChannels(): Promise<SlackChannel[]> {
    const data = await this.request<{ channels: any[] }>('conversations.list', {
      types: 'public_channel,private_channel',
      limit: '200',
    });

    return (data.channels || [])
      .filter((ch: any) => this.config.channels.length === 0 || this.config.channels.includes(ch.name))
      .map((ch: any) => ({
        id: ch.id,
        name: ch.name,
        isPrivate: ch.is_private || false,
        memberCount: ch.num_members || 0,
        topic: ch.topic?.value || '',
      }));
  }

  // ---- 消息 ----

  async getMessages(channel: string, since?: number): Promise<SlackMessage[]> {
    const params: Record<string, string> = {
      channel,
      limit: '100',
    };
    if (since) {
      params.oldest = String(Math.floor(since / 1000));
    }

    const data = await this.request<{ messages: any[] }>('conversations.history', params);

    return (data.messages || []).map((msg: any) => ({
      ts: msg.ts,
      channel,
      user: msg.user || msg.bot_id || 'unknown',
      username: msg.username,
      text: msg.text || '',
      threadTs: msg.thread_ts,
      replyCount: msg.reply_count || 0,
      reactionCount: (msg.reactions || []).reduce((sum: number, r: any) => sum + (r.count || 0), 0),
      timestamp: Math.floor(parseFloat(msg.ts) * 1000),
    }));
  }

  async getThreadReplies(channel: string, threadTs: string): Promise<SlackMessage[]> {
    const data = await this.request<{ messages: any[] }>('conversations.replies', {
      channel,
      ts: threadTs,
      limit: '50',
    });

    return (data.messages || []).slice(1).map((msg: any) => ({
      ts: msg.ts,
      channel,
      user: msg.user || 'unknown',
      text: msg.text || '',
      threadTs: msg.thread_ts,
      timestamp: Math.floor(parseFloat(msg.ts) * 1000),
    }));
  }

  // ---- 用户 ----

  async getUserInfo(userId: string): Promise<{ name: string; realName: string; title: string }> {
    const data = await this.request<{ user: any }>('users.info', { user: userId });
    return {
      name: data.user?.name || userId,
      realName: data.user?.real_name || userId,
      title: data.user?.profile?.title || '',
    };
  }

  // ---- 转换为标准事件 ----

  async collect(since?: number): Promise<StandardEvent[]> {
    if (!this.config.enabled) return [];

    const channels = await this.getChannels();
    const events: StandardEvent[] = [];

    for (const channel of channels) {
      const messages = await this.getMessages(channel.id, since);

      for (const msg of messages) {
        events.push({
          id: `slack_${channel.id}_${msg.ts}`,
          source: 'slack',
          type: msg.threadTs ? 'thread_reply' : 'message',
          content: msg.text,
          url: `https://slack.com/archives/${channel.id}/p${msg.ts.replace('.', '')}`,
          author: msg.username || msg.user,
          authorRole: 'team_member',
          timestamp: msg.timestamp,
          metadata: {
            channel: channel.name,
            channelId: channel.id,
            replyCount: msg.replyCount,
            reactionCount: msg.reactionCount,
            isThread: !!msg.threadTs,
          },
        });
      }
    }

    return events;
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
