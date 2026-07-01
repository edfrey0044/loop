/**
 * Integration Tests · 外部系统集成测试
 *
 * 测试 IntegrationManager 的配置合并、错误隔离、收集路由、
 * webhook 验证和轮询启停，不依赖真实外部 API。
 */

import { IntegrationManager, IntegrationManagerConfig } from '../src/integrations/index';
import type { GenericWebhookPayload } from '../src/integrations/cicd';

// ============================================================
// IntegrationManager
// ============================================================

describe('IntegrationManager', () => {
  let manager: IntegrationManager;

  afterEach(() => {
    if (manager) manager.stop();
  });

  describe('config merging', () => {
    it('should use defaults when no config provided', () => {
      manager = new IntegrationManager();
      const times = manager.getAllLastCollections();
      expect(times.slack).toBeUndefined();
      expect(times.github).toBeUndefined();
      expect(times.jira).toBeUndefined();
    });

    it('should merge partial config with defaults', () => {
      const config: IntegrationManagerConfig = {
        slack: { enabled: true, botToken: 'xoxb-test', channels: ['general'] },
      };
      manager = new IntegrationManager(config);
      // Should not throw — merged successfully
      expect(manager).toBeDefined();
    });

    it('should accept full config for all integrations', () => {
      const config: IntegrationManagerConfig = {
        slack: { enabled: true, botToken: 'xoxb-test', signingSecret: 'abc', channels: ['general'] },
        github: { enabled: true, accessToken: 'ghp_test', webhookSecret: 'def', repositories: ['org/repo'] },
        jira: { enabled: true, host: 'https://test.atlassian.net', email: 'a@b.com', apiToken: 'tok', projects: ['TEST'] },
        cicd: { enabled: true, provider: 'generic', apiToken: 'ci-token' },
      };
      manager = new IntegrationManager(config);
      expect(manager).toBeDefined();
    });
  });

  describe('error isolation', () => {
    it('should survive collectAll with no enabled integrations', async () => {
      manager = new IntegrationManager();
      const events = await manager.collectAll();
      expect(Array.isArray(events)).toBe(true);
      expect(events.length).toBe(0);
    });

    it('should update lastCollection timestamps after collectAll', async () => {
      manager = new IntegrationManager();
      await manager.collectAll();
      const times = manager.getAllLastCollections();
      expect(times.slack).toBeGreaterThan(0);
      expect(times.github).toBeGreaterThan(0);
      expect(times.jira).toBeGreaterThan(0);
      expect(times.cicd).toBeGreaterThan(0);
    });

    it('should return empty array for collectFrom disabled source', async () => {
      manager = new IntegrationManager();
      const events = await manager.collectFrom('slack');
      expect(Array.isArray(events)).toBe(true);
      expect(events.length).toBe(0);
    });
  });

  describe('webhook handling', () => {
    it('should receive CICD webhook in generic mode', () => {
      const config: IntegrationManagerConfig = {
        cicd: { enabled: true, provider: 'generic' },
      };
      manager = new IntegrationManager(config);

      const payload: GenericWebhookPayload = {
        id: 'build_123',
        provider: 'jenkins',
        type: 'build',
        status: 'success',
        pipeline: 'main-build',
        branch: 'main',
        commit: 'abc1234',
        author: 'dev1',
        duration: 120,
        startedAt: Date.now() - 120000,
        finishedAt: Date.now(),
        url: 'https://jenkins.example.com/job/123',
      };

      const event = manager.receiveCICDWebhook(payload);
      expect(event.id).toBe('build_123');
      expect(event.status).toBe('success');
      expect(event.pipeline).toBe('main-build');
    });

    it('should reject webhook in non-generic mode', () => {
      const config: IntegrationManagerConfig = {
        cicd: { enabled: true, provider: 'github_actions', apiToken: 'tok' },
        github: { repositories: ['org/repo'] },
      };
      manager = new IntegrationManager(config);

      expect(() => manager.receiveCICDWebhook({ id: 'test' })).toThrow();
    });
  });

  describe('start/stop', () => {
    it('should start and stop without error', () => {
      manager = new IntegrationManager();
      manager.start();
      manager.stop();
      // 不应抛异常
    });

    it('should stop cleanly when nothing was started', () => {
      manager = new IntegrationManager();
      manager.stop();
      // 不应抛异常
    });

    it('should replace intervals on multiple starts', () => {
      const config: IntegrationManagerConfig = {
        slack: { enabled: true, botToken: 'tok', channels: ['gen'], pollIntervalMs: 300000 },
      };
      manager = new IntegrationManager(config);
      manager.start();
      manager.start(); // 不应重复
      manager.stop();
    });
  });
});

// ============================================================
// Slack signature verification
// ============================================================

describe('Slack signature verification', () => {
  let manager: IntegrationManager;

  afterEach(() => {
    if (manager) manager.stop();
  });

  it('should reject when signing secret not configured', () => {
    manager = new IntegrationManager();
    const result = manager.verifySlackSignature('body', {
      'x-slack-request-timestamp': String(Math.floor(Date.now() / 1000)),
      'x-slack-signature': 'v0=abc',
    });
    expect(result).toBe(false);
  });

  it('should reject stale timestamps', () => {
    const config: IntegrationManagerConfig = {
      slack: { enabled: true, botToken: 'xoxb-test', signingSecret: 'secret123', channels: [] },
    };
    manager = new IntegrationManager(config);

    const oldTimestamp = String(Math.floor(Date.now() / 1000) - 600); // 10 min ago
    const result = manager.verifySlackSignature('body', {
      'x-slack-request-timestamp': oldTimestamp,
      'x-slack-signature': 'v0=abc',
    });
    expect(result).toBe(false);
  });
});
