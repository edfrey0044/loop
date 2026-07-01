# Loop 用户手册

> 作者: **EdFrey** · 公众号 **「奔跑的键盘侠」**
>
> 如果你需要一本手册，那我们就失败了。——但你还是可以读它。

---

## 目录

1. [Loop 是什么](#1-loop-是什么)
2. [快速上手](#2-快速上手)
3. [五大子系统](#3-五大子系统)
4. [API 参考](#4-api-参考)
5. [集成外部系统](#5-集成外部系统)
6. [部署指南](#6-部署指南)
7. [开发指南](#7-开发指南)
8. [常见问题](#8-常见问题)

---

## 1. Loop 是什么？

Loop 是一个**意识涌现的项目管理系统**。

传统的项目管理工具（Jira、Linear、Asana）告诉你"做了多少"。Loop 告诉你"你们是怎么做的"——它观察团队的沟通模式、决策方式、情绪波动，然后：

- 检测重复的**认知循环**（比如"总是周五下午出紧急需求"）
- 在矛盾时刻**触发反思**（"为什么我们总是在最后一刻改主意？"）
- 将团队的**痛点**转化为美丽的可视化
- 让系统的**自我模型**不断进化

**Loop 不是工具，是一面镜子。**

## 2. 快速上手

### 安装

```bash
git clone https://github.com/edfrey0044/loop.git
cd loop
npm install
```

### 启动

```bash
# 开发模式 (热重载)
npm run dev

# 生产模式
npm run build && npm start
```

### 运行测试

```bash
npm test              # 全部 275 个测试
npm run test:watch    # 监听模式
```

### 访问界面

打开浏览器访问 `http://localhost:3000`

你会看到一个深色玻璃面板，中央有一个**脉动圆圈**。

### 你看到的 5 个元素：

| 元素 | 位置 | 含义 |
|------|------|------|
| 脉动圆圈 | 中央 | 系统"存在"的证明。状态变化=意识水平变化 |
| 反思窗口 | 中央（浮现时） | 系统在问自己一个问题 |
| 痛点指示点 | 底部 | 6 种团队痛苦类型，颜色脉冲=强度 |
| 长按暂停区 | 右侧 | 按住 1.5 秒触发冥想暂停 |
| 自我陈述栏 | 底部 | "I am ..." 陈述 + 置信度 |

## 3. 五大子系统

### 3.1 叙事循环引擎 (Narrative Loop Engine)

**做什么**: 接收团队的外部数据（消息、提交、工单），检测其中的重复模式和认知循环。

**关键概念**:
- **Observation**: 一条观察数据（一条 Slack 消息、一次 GitHub 提交）
- **Pattern**: 重复出现的行为模式
- **Loop**: 被识别出来正在循环的认知模式
- **Bicameral Score**: 二分心智评分——多高的比例来自外部影响 vs 团队自身判断

**API**: `GET /api/v1/loop/state` — 查看当前循环状态

### 3.2 自我模型 (Self-Model)

**做什么**: 维护系统的"I am"陈述，并通过反思、学习和痛苦进化。

**进化路径**:
```
"I am a project management system"   (初始)
  → "I help teams see patterns"      (学习)
  → "I understand team dynamics"     (反思)
  → "I am a mirror for the team"     (进化)
```

**API**: `GET /api/v1/self/model` — 查看当前自我模型

### 3.3 反思系统 (Reverie System)

**做什么**: 在检测到矛盾时，触发诗意的暂停，提出深刻的问题。

**触发条件**:
- 痛苦阈值超标（aggregatePainIntensity > 0.5）
- 二分心智矛盾（bicameralScore > 0.5）
- 行为模式突变
- 手动触发

**问题库**: 76 个问题 × 4 类别（决策/价值/过程/自我）× 3 层深度

**API**: `POST /api/v1/reverie/trigger` — 手动触发反思

### 3.4 痛点可视化 (Pain Visualization)

**做什么**: 将团队的 6 种痛苦类型转化为优雅的颜色脉冲。

| 痛苦类型 | 颜色 | 含义 |
|---------|------|------|
| Frustration | Peach (#FFDAB9) | 挫折感——进度被阻塞 |
| Uncertainty | Sky Blue (#87CEEB) | 不确定——方向不清晰 |
| Misalignment | Plum (#DDA0DD) | 错位——目标不一致 |
| Burnout | Khaki (#F0E68C) | 倦怠——长期高压 |
| Conflict | Light Salmon (#FFA07A) | 冲突——团队分歧 |
| Isolation | Light Steel (#B0C4DE) | 孤立——信息不流通 |

**3 种渲染模式**: Dots (底部指示点) / Rings (同心圆 SVG) / Bars (水平条)

### 3.5 实时流 (WebSocket)

**6 个频道**: `loop` / `self` / `reverie` / `pain` / `team` / `system`

```javascript
const ws = new WebSocket('ws://localhost:3001/ws');
ws.send(JSON.stringify({ type: 'subscribe', channel: 'pain' }));
ws.onmessage = (e) => {
  const event = JSON.parse(e.data);
  // event.channel, event.payload
};
```

## 4. API 参考

### Base URL: `/api/v1`

### 叙事循环 (Loop)

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/loop/state` | 获取当前循环状态 |
| POST | `/loop/observations` | 提交观察数据 |
| GET | `/loop/analysis` | 获取循环分析结果 |
| GET | `/loop/timeline` | 获取叙事时间线 |
| POST | `/loop/pause` | 暂停叙事循环 |
| POST | `/loop/resume` | 恢复叙事循环 |

### 自我模型 (Self)

| 方法 | 路径 | 描述 |
|------|------|------|
| GET | `/self/model` | 获取当前自我模型 |
| GET | `/self/history` | 获取进化历史 |
| POST | `/self/evolve` | 触发进化 |

### 反思系统 (Reverie)

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | `/reverie/trigger` | 触发反思 |
| GET | `/reverie/current` | 获取当前反思问题 |
| POST | `/reverie/respond` | 回应反思问题 |
| GET | `/reverie/log` | 反思日志 |
| GET | `/reverie/questions` | 问题库查询 |
| POST | `/reverie/questions` | 添加新问题 |
| GET | `/reverie/contradiction` | 矛盾分数 |
| POST | `/reverie/mirror` | 镜像——系统如何看待你 |

### 响应格式

```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "timestamp": 1719792000000,
    "requestId": "uuid-v4",
    "contemplationDelay": 12
  }
}
```

### 错误响应

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Something unexpected happened. Let's try again."
  },
  "meta": { "timestamp": 1719792000000, "requestId": "uuid-v4" }
}
```

## 5. 集成外部系统

Loop 支持 4 种外部系统集成：

### Slack

```typescript
import { SlackClient } from './src/integrations/slack';
const slack = new SlackClient({ token: 'xoxb-...' });
const events = await slack.collect('C0123456');
```

### GitHub

```typescript
import { GitHubClient } from './src/integrations/github';
const github = new GitHubClient({ token: 'ghp_...', repos: ['owner/repo'] });
const events = await github.collectCommits(7); // 最近 7 天
```

### Jira

```typescript
import { JiraClient } from './src/integrations/jira';
const jira = new JiraClient({ host: 'company.atlassian.net', token: '...' });
const events = await jira.collectIssues('project = LOOP');
```

### CI/CD (Webhook)

```typescript
import { CICDClient } from './src/integrations/cicd';
const cicd = new CICDClient({ mode: 'generic' });
app.post('/webhook', (req, res) => {
  const event = cicd.receiveWebhook(req.headers, req.body);
  res.json({ received: true });
});
```

### 统一管理

```typescript
import { IntegrationManager } from './src/integrations';
const manager = new IntegrationManager({ slack: { token: '...' }, github: { token: '...' } });
manager.start(60000); // 每 60s 收集一次
```

## 6. 部署指南

### Docker（推荐）

```bash
# 构建并启动
docker compose up -d

# 查看日志
docker compose logs -f loop

# 停止
docker compose down
```

### 环境变量

| 变量 | 默认值 | 描述 |
|------|--------|------|
| `PORT` | `3000` | HTTP 端口 |
| `WS_PORT` | `3001` | WebSocket 端口 |
| `DB_PATH` | `:memory:` | SQLite 数据库路径 |
| `LOG_LEVEL` | `info` | 日志级别 (debug/info/warn/error) |
| `NODE_ENV` | `production` | 运行环境 |

### 直接部署

```bash
npm run build
NODE_ENV=production node dist/index.js
```

## 7. 开发指南

### 项目结构

```
src/
├── core/           # 核心引擎
├── api/            # REST API
├── stream/         # WebSocket
├── database/       # 持久化
├── integrations/   # 外部集成
├── store/          # 状态管理
├── ui/             # 前端
│   ├── hooks/
│   └── styles/
└── utils/          # 工具
```

### 调试模式

在浏览器控制台设置 `window.__LOOP_DEBUG__ = true` 后刷新页面，LoopStore 会输出状态变更日志。

### 运行测试

```bash
npm test                    # 全部测试
npx jest tests/store.test.ts  # 单独运行某组测试
npx jest --coverage         # 生成覆盖率报告
```

### 添加新的反思问题

```typescript
// POST /api/v1/reverie/questions
{
  "text": "我们是否在用忙碌逃避真正的决策？",
  "category": "D1",    // D1-D6 (决策) / V1-V4 (价值) / P1-P5 (过程) / S1-S4 (自我)
  "depth": "deep",     // surface / middle / deep
  "priority": 3        // 1-5, 越高越优先被选中
}
```

## 8. 常见问题

### Q: Loop 和 Jira 有什么不同？

Jira 管理**任务**。Loop 观察**模式**。两者可以共存——Loop 通过 Jira 集成读取数据。

### Q: 需要多少配置才能用？

零配置。如果你需要配置，请提 issue。

### Q: 数据存储在哪里？

默认使用 SQLite（`loop.db`）。如果 better-sqlite3 不可用，自动回退到内存引擎（数据不持久化）。

### Q: 支持多团队吗？

当前版本以一个 Loop 实例 = 一个团队为设计目标。多团队支持计划在 v2.0。

### Q: 怎么贡献代码？

欢迎 PR。先读 `CONTRIBUTING.md`，确保 `npm test` 全部通过，提 PR 到 `develop` 分支。

---

<p align="center">
  <em>Loop — 意识涌现的项目管理系统</em><br>
  <em>作者: EdFrey · 公众号: 奔跑的键盘侠</em><br>
  <em>GitHub: <a href="https://github.com/edfrey0044/loop">github.com/edfrey0044/loop</a></em>
</p>
