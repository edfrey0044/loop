# Loop User Guide

> Author: **EdFrey** · WeChat Official Account **「奔跑的键盘侠」**
>
> *If you need a manual, we've failed. — But you can read it anyway.*

---

## Table of Contents

1. [What Is Loop?](#1-what-is-loop)
2. [Quick Start](#2-quick-start)
3. [The Five Subsystems](#3-the-five-subsystems)
4. [API Reference](#4-api-reference)
5. [Integrating External Systems](#5-integrating-external-systems)
6. [Deployment](#6-deployment)
7. [Development Guide](#7-development-guide)
8. [FAQ](#8-faq)

---

## 1. What Is Loop?

Loop is a **consciousness-emergence project management system**.

Traditional PM tools (Jira, Linear, Asana) answer *"how much got done."* Loop answers *"how are you doing it"* — it observes communication patterns, decision-making styles, and emotional fluctuations across the team, then:

- Detects recurring **cognitive loops** ("Friday afternoon urgent requests, every week")
- Triggers **deep reflection** at moments of contradiction ("Why do we always change our minds last minute?")
- Transforms team **pain points** into beautiful visualizations
- Evolves its own **self-model** based on what it learns

**Loop is not a tool. It's a mirror.**

### Design Frameworks

| Framework | Core Idea | Origin |
|-----------|-----------|--------|
| **Nolan-Joy Narrative Loop** | Observe → Detect → Reflect → Evolve | Jonathan Nolan & Lisa Joy |
| **Steve Jobs Design Philosophy** | Glass pane, minimal interactions, no config | Apple product thinking |

---

## 2. Quick Start

### Installation

```bash
git clone https://github.com/edfrey0044/loop.git
cd loop
npm install
```

### Running

```bash
# Development (hot reload)
npm run dev

# Production
npm run build && npm start
```

### Testing

```bash
npm test              # All 275 tests
npm run test:watch    # Watch mode
```

### First Glance

Open `http://localhost:3000`. You'll see a dark glass pane with a single **pulsing circle** at the center. That's it. That's the entire UI.

### The 5 Elements You See

| Element | Position | Meaning |
|---------|----------|---------|
| Pulsing circle | Center | Proof of "being." Status changes reflect consciousness level |
| Reflection window | Center (when it appears) | The system is asking itself a question |
| Pain dots | Bottom | 6 pain types, color pulses = intensity |
| Long-press area | Right side | Hold 1.5s to trigger meditative pause |
| Self-statement bar | Bottom | "I am ..." statement + confidence % |

There are no buttons, no menus, no settings. If you need a manual, we've failed.

---

## 3. The Five Subsystems

```
Observation → Pattern Detection → Loop Identification → Reverie Trigger → Pain Visualization → Self Evolution
```

### 3.1 Narrative Loop Engine

**What it does:** Ingests external data (messages, commits, tickets) and detects recurring patterns and cognitive loops.

**Key concepts:**
- **Observation:** A single data point (one Slack message, one commit, one ticket update)
- **Pattern:** A recurring behavioral signature
- **Loop:** A detected cognitive cycle running in the team
- **Bicameral Score:** How much of a decision came from external influence vs. internal judgment (0 = fully internal, 1 = fully external)

**API:** `GET /api/v1/loop/state`

### 3.2 Self-Model Mirror

**What it does:** Maintains an "I am" statement that evolves through reflection, learning, and suffering.

**Evolution path:**
```
"I am a project management system"   (initial)
  → "I help teams see patterns"      (learning)
  → "I understand team dynamics"     (reflection)
  → "I am a mirror for the team"     (evolved)
```

Three evolution mechanisms:
- **Reflection:** Triggered by reverie questions and answers
- **Learning:** Triggered by new pattern recognition
- **Suffering:** Triggered by team pain, conflict, or burnout

**API:** `GET /api/v1/self/model`

### 3.3 Reverie System

**What it does:** At moments of contradiction or high pain, triggers a poetic pause and poses a deep question.

**Trigger conditions:**
- Pain threshold exceeded (`aggregatePainIntensity > 0.5`)
- Bicameral contradiction (`bicameralScore > 0.5`)
- Sudden behavioral pattern shift
- Manual trigger

**Question library:** 76 questions × 4 categories (Decision / Value / Process / Self) × 3 depths (surface / middle / deep)

The question library is weighted, with cooldown periods preventing the same question or category from repeating too frequently.

**Question examples:**
- Surface: *"What decision was made this week without full discussion?"*
- Middle: *"Which of our processes exists because it always has, not because it works?"*
- Deep: *"If this team were a person, what would their therapist tell them?"*

**API:** `POST /api/v1/reverie/trigger`

### 3.4 Pain Visualization

**What it does:** Transforms 6 types of team suffering into elegant color pulses — not red alerts, but beautiful signals.

| Pain Type | Color | What It Detects |
|-----------|-------|-----------------|
| **Frustration** | Peach `#FFDAB9` | Progress blocked, repeated impediments |
| **Uncertainty** | Sky Blue `#87CEEB` | Unclear direction, ambiguous priorities |
| **Misalignment** | Plum `#DDA0DD` | Conflicting goals across team members |
| **Burnout** | Khaki `#F0E68C` | Sustained high pressure, long hours |
| **Conflict** | Light Salmon `#FFA07A` | Interpersonal or inter-team friction |
| **Isolation** | Light Steel `#B0C4DE` | Information silos, disconnection |

**3 rendering modes:**
- **Dots:** Subtle bottom-row indicators (used in main interface)
- **Rings:** Concentric SVG circles with pulse animation (standalone display)
- **Bars:** Horizontal bars with glow effect (detailed panel)

Pain naturally decays over time unless reinforced by new events.

**API:** `GET /api/v1/pain/state`

### 3.5 Real-time Stream (WebSocket)

**6 channels:** `loop` / `self` / `reverie` / `pain` / `team` / `system`

```javascript
const ws = new WebSocket('ws://localhost:3001/ws');

// Subscribe to pain updates
ws.send(JSON.stringify({ type: 'subscribe', channel: 'pain' }));

// Receive real-time events
ws.onmessage = (event) => {
  const { channel, payload } = JSON.parse(event.data);
  console.log(`[${channel}]`, payload);
};
```

Features:
- Heartbeat/keepalive (30s interval)
- Connection timeout (120s)
- Message replay: new subscribers receive up to 200 cached messages
- Rate limiting: 100 messages/second per client

---

## 4. API Reference

### Base URL: `/api/v1`

All responses follow a uniform envelope:

```json
{
  "success": true,
  "data": { ... },
  "meta": {
    "timestamp": 1719792000000,
    "requestId": "550e8400-e29b-41d4-a716-446655440000",
    "contemplationDelay": 12
  }
}
```

Error responses:

```json
{
  "success": false,
  "error": {
    "code": "PAIN_NOT_FOUND",
    "message": "Something unexpected happened. Let us try again."
  },
  "meta": { "timestamp": 1719792000000, "requestId": "..." }
}
```

### Narrative Loop (6 endpoints)

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/loop/state` | Current loop state (consciousness level, active loops, status) |
| `POST` | `/loop/observations` | Submit an observation for processing |
| `GET` | `/loop/analysis` | Loop analysis results (detected loops, patterns, suggestions) |
| `GET` | `/loop/timeline` | Paginated narrative timeline |
| `POST` | `/loop/pause` | Pause the narrative loop (meditative state) |
| `POST` | `/loop/resume` | Resume the narrative loop |

### Self-Model (3 endpoints)

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/self/model` | Current self-model state ("I am" statement, confidence) |
| `GET` | `/self/history` | Paginated evolution history |
| `POST` | `/self/evolve` | Trigger self-model evolution |

### Reverie System (8 endpoints)

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/reverie/trigger` | Trigger a reverie question |
| `GET` | `/reverie/current` | Get the currently active reverie question |
| `POST` | `/reverie/respond` | Respond to a reverie question |
| `GET` | `/reverie/log` | Paginated reverie log |
| `GET` | `/reverie/questions` | Query the question library (optional `?category=D1`) |
| `POST` | `/reverie/questions` | Add a new question to the library |
| `GET` | `/reverie/contradiction` | Current contradiction scores |
| `POST` | `/reverie/mirror` | Mirror endpoint — how the system sees *you* |

### Pain Visualization (4 endpoints)

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/pain/state` | Aggregate pain state (overall level, dominant type) |
| `GET` | `/pain/points/:id` | Single pain point details |
| `GET` | `/pain/triggers` | Paginated pain trigger history |
| `GET` | `/pain/colors` | Color mapping for all 6 pain types |

### Team Behavior (3 endpoints)

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/team/:id` | Team state with active patterns and metrics |
| `GET` | `/team/:id/metrics` | Team performance metrics |
| `POST` | `/team/analyze` | Request a full team analysis |

### System (3 endpoints)

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/system/health` | System health (status, uptime, memory, node version) |
| `GET` | `/system/config` | Current configuration |
| `GET` | `/system/memory` | Memory statistics |

---

## 5. Integrating External Systems

Loop integrates with 4 external systems via a unified `IntegrationManager`. All data is normalized to `StandardEvent` format before processing.

### Slack

```typescript
import { SlackClient } from './src/integrations/slack';

const slack = new SlackClient({ token: 'xoxb-your-bot-token' });

// Collect recent messages from a channel
const events = await slack.collect('C0123456789');

// Each event:
// { type: 'message', source: 'slack', content: '...', author: '...', timestamp: ... }
```

Features: channel listing, message/reply history, user info, signature verification (HMAC-SHA256, 5-min replay protection).

### GitHub

```typescript
import { GitHubClient } from './src/integrations/github';

const github = new GitHubClient({
  token: 'ghp_your-token',
  repos: ['owner/repo1', 'owner/repo2']
});

// Collect commits from the last 7 days
const events = await github.collectCommits(7);

// Collect pull requests
const prs = await github.collectPullRequests('open');
```

Multi-repo aggregation with per-repo error isolation (one failing repo doesn't block others).

### Jira

```typescript
import { JiraClient } from './src/integrations/jira';

const jira = new JiraClient({
  host: 'your-company.atlassian.net',
  email: 'bot@company.com',
  token: 'your-api-token'
});

// Query issues
const events = await jira.collectIssues('project = LOOP AND status != Closed');
```

Built-in bottleneck detection: issues stalled for > 5 days without updates are flagged automatically.

### CI/CD (Webhook + Polling)

```typescript
import { CICDClient } from './src/integrations/cicd';

// Generic webhook mode
const cicd = new CICDClient({ mode: 'generic' });
app.post('/webhook', (req, res) => {
  const event = cicd.receiveWebhook(req.headers, req.body);
  // event is a StandardEvent ready for the pipeline
  res.json({ received: true });
});

// GitHub Actions mode
const cicd = new CICDClient({
  mode: 'github-actions',
  token: 'ghp_token',
  repos: ['owner/repo']
});
```

### Unified Manager

```typescript
import { IntegrationManager } from './src/integrations';

const manager = new IntegrationManager({
  slack: { token: 'xoxb-...' },
  github: { token: 'ghp_...', repos: ['owner/repo'] },
  jira: { host: '...', email: '...', token: '...' },
  cicd: { mode: 'generic' }
});

// Start automatic collection every 60 seconds
manager.start(60000);

// Or collect once on demand
const allEvents = await manager.collectAll();
// Uses Promise.allSettled — one failing source won't crash the collection
```

---

## 6. Deployment

### Docker (Recommended)

```bash
# Build and start
docker compose up -d

# Check logs
docker compose logs -f loop

# Stop
docker compose down
```

The Docker image uses a multi-stage build (Alpine-based) and runs as a non-root user.

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | HTTP server port |
| `WS_PORT` | `3001` | WebSocket server port |
| `DB_PATH` | `:memory:` | SQLite database path (set to `/data/loop.db` for persistence) |
| `LOG_LEVEL` | `info` | Logging level: `debug`, `info`, `warn`, `error` |
| `NODE_ENV` | `production` | Runtime environment |

### Direct Deployment

```bash
npm ci --production
npm run build
NODE_ENV=production DB_PATH=/var/lib/loop/loop.db node dist/index.js
```

### Monitoring

Loop exposes:
- `GET /api/v1/system/health` — JSON health check (Docker HEALTHCHECK compatible)
- Prometheus scrape config at `monitoring/prometheus.yml`
- Pre-configured alert rules: service down, latency spike, high pain level, reverie dormancy

Structured JSON logs are written to stdout/stderr for easy ingestion by log aggregators (Datadog, ELK, Grafana Loki).

---

## 7. Development Guide

### Project Structure

```
src/
├── index.ts            # App entry point (Express + WebSocket + LoopStore)
├── api/                # REST API (routes + types)
│   ├── routes.ts       # 27 endpoint definitions
│   └── types.ts        # All request/response types
├── core/               # Core engines (active Phase 3 implementation)
│   ├── NarrativeLoop.ts    # Narrative loop detection
│   ├── self-model.ts       # Self-model with 3 evolution mechanisms
│   ├── reverie.ts          # Reverie system with trigger engine
│   └── PainVisualization.ts # Pain tracker with 6 pain types
├── database/           # Data persistence
│   ├── connection.ts   # Dual-engine (SQLite + in-memory fallback)
│   ├── models.ts       # 14 tables, 8 repositories
│   └── migrations.ts   # 16-step migration system
├── integrations/       # External system clients
│   ├── slack.ts        # Slack API client
│   ├── github.ts       # GitHub API client
│   ├── jira.ts         # Jira API client
│   ├── cicd.ts         # CI/CD webhook + GitHub Actions
│   ├── types.ts        # Integration config types
│   └── index.ts        # IntegrationManager (unified entry)
├── stream/             # Real-time streaming
│   ├── socket.ts       # WebSocket server (6 channels, subscription model)
│   └── index.ts        # StreamPipeline (integration → WebSocket bridge)
├── store/              # State management
│   └── useLoopStore.ts # Zustand-style pub/sub store (zero dependencies)
├── ui/                 # React frontend
│   ├── App.tsx             # Main app component
│   ├── MainCircle.tsx      # SVG circle with animated filters
│   ├── ReflectionWindow.tsx # Poetic pause display
│   ├── PainVisualization.tsx # 3 rendering modes (Dots/Rings/Bars)
│   ├── hooks/
│   │   ├── useLoopState.ts   # Main state hook (REST polling + WebSocket)
│   │   ├── useMainCircle.ts  # Circle parameter calculator
│   │   ├── useReflection.ts  # Phase state machine
│   │   └── usePain.ts        # Pain color mapping + pulse config
│   └── styles/
│       └── main.css          # Glass pane design system
├── utils/
│   └── logger.ts        # Structured JSON logger
└── archive/             # Historical design-phase code (reference only)
```

### Debug Mode

Open the browser console, set:

```javascript
window.__LOOP_DEBUG__ = true
```

Then refresh the page. The LoopStore will log every state change with the changed keys and new values.

### Running Tests

```bash
npm test                       # All 275 tests across 12 suites
npx jest tests/store.test.ts   # Run a single test file
npx jest --coverage            # Generate coverage report
```

### Adding a New Reverie Question

```typescript
// POST /api/v1/reverie/questions
{
  "text": "Are we using busywork to avoid real decisions?",
  "category": "D1",     // Category codes:
                         // D1-D6 = Decision, V1-V4 = Value,
                         // P1-P5 = Process, S1-S4 = Self
  "depth": "deep",      // surface | middle | deep
  "priority": 3         // 1-5, higher = selected more often
}
```

### Adding a New Integration

1. Create `src/integrations/your-service.ts`
2. Export a class with `collect(): Promise<StandardEvent[]>`
3. Add config to `IntegrationConfig` in `types.ts`
4. Register in `IntegrationManager.collectAll()`

---

## 8. FAQ

### How is Loop different from Jira?

Jira tracks **tasks**. Loop observes **patterns**. They coexist — Loop reads data *from* Jira via the integration layer. Jira tells you what's overdue; Loop tells you *why* things keep going overdue.

### How much configuration does Loop need?

Zero. If you find yourself wanting to configure something, open an issue — that's a design failure on our part.

### Where is data stored?

SQLite by default (`loop.db` in WAL mode). If the `better-sqlite3` native module is unavailable, Loop falls back to an in-memory engine (data will not persist across restarts).

### Does it support multiple teams?

The current version is designed for one Loop instance = one team. Multi-team support is planned for v2.0.

### What happens when a pain point decays to zero?

The pain point is marked inactive. It remains in the history but no longer contributes to aggregate intensity. New observations of the same type will reactivate and amplify it.

### How is the "I am" statement updated?

The self-model evolves through three mechanisms:
1. **Reflection** — after a reverie question is answered
2. **Learning** — when new team patterns are detected
3. **Suffering** — when aggregate pain exceeds the threshold

Each evolution is recorded in the history chain, and you can trace the full ancestry of the current statement.

### Can I use Loop without the frontend?

Yes. The entire system is accessible via REST API and WebSocket. The React frontend is just one possible client. You can build your own interface, CLI tool, or Slack bot on top of the same API.

### How do I contribute?

See [CONTRIBUTING.md](CONTRIBUTING.md). TL;DR: fork, branch, test (`npm test` must pass), PR to `develop`. All contributions welcome.

---

<p align="center">
  <em>Loop — Consciousness-Emergence Project Management System</em><br>
  <em>Author: EdFrey · WeChat: 奔跑的键盘侠</em><br>
  <em>GitHub: <a href="https://github.com/edfrey0044/loop">github.com/edfrey0044/loop</a></em><br>
  <br>
  <em>If you need a manual, we've failed.</em><br>
  <em>If it's not beautiful, it's not done.</em>
</p>
