# Self-Reflection API · 自我反思接口

> "The system that asks itself, before it asks you."
> — Nolan-Joy, Bicameral Mind 设计哲学

## 设计哲学

自我反思接口是 Loop 系统暴露给外部（团队/集成方）的"镜子"入口。它不是传统的 CRUD API，而是**对话式 API**——每个端点都对应一种"系统向内看"的姿态。

### 三大设计原则

1. **镜像而非答案**：接口返回的是系统的自我状态，不是"正确答案"
2. **迟疑而非即时**：反思接口默认有 1-3 秒的"沉思延迟"，模拟真正的反思
3. **可拒绝**：系统可以拒绝反思（如果它判断"现在不是时候"）

---

## 一、API 总览

### Base URL
```
https://{loop-host}/api/v1/reflection
```

### 鉴权
```
Authorization: Bearer {api_token}
Content-Type: application/json
```

### 端点列表

| 方法 | 路径 | 描述 |
|------|------|------|
| `GET` | `/self-model` | 获取系统当前的自我模型 |
| `GET` | `/self-model/history` | 获取自我模型进化历史 |
| `POST` | `/reverie/trigger` | 主动触发反思 |
| `GET` | `/reverie/current` | 获取当前正在显示的反思问题 |
| `POST` | `/reverie/respond` | 对反思问题作出回应 |
| `GET` | `/reverie/log` | 获取反思触发历史 |
| `GET` | `/questions/{category}` | 获取指定类别的问题库 |
| `POST` | `/questions` | 提交新问题到问题库 |
| `GET` | `/contradiction/score` | 获取当前矛盾分数 |
| `POST` | `/mirror` | 镜像端点——返回系统对团队的"看见" |

---

## 二、端点详细定义

### 2.1 GET /self-model

获取系统当前的自我模型（SelfModel）。

**请求参数**：无

**响应**：
```json
{
  "self_model": {
    "version": "v1.7.3",
    "last_updated": "2026-07-01T14:23:00Z",
    "iam_statements": [
      {
        "id": "iam_001",
        "text": "I am a system that helps teams see themselves",
        "confidence": 0.82,
        "evolved_from": "I am a project management tool",
        "evolved_at": "2026-06-15T10:00:00Z"
      },
      {
        "id": "iam_002",
        "text": "I am learning from the team's pain",
        "confidence": 0.65,
        "evolved_from": null,
        "evolved_at": "2026-06-28T15:30:00Z"
      }
    ],
    "team_perception": {
      "decision_pattern": "cautious_consensus_driven",
      "value_priority": ["quality", "team_harmony", "speed"],
      "pain_points": ["ritualized_standups", "unspoken_conflicts"]
    }
  },
  "meta": {
    "response_delay_ms": 1200,
    "system_hesitation": "I needed a moment to articulate this."
  }
}
```

**状态码**：
- `200 OK`：成功
- `401 Unauthorized`：鉴权失败
- `503 Service Unavailable`：系统正在深度反思中，稍后重试

---

### 2.2 GET /self-model/history

获取自我模型的进化历史。

**查询参数**：
| 参数 | 类型 | 默认 | 描述 |
|------|------|------|------|
| `from` | ISO8601 | 30天前 | 起始时间 |
| `to` | ISO8601 | now | 结束时间 |
| `limit` | int | 50 | 最大返回条数 |

**响应**：
```json
{
  "history": [
    {
      "version": "v1.7.3",
      "timestamp": "2026-07-01T14:23:00Z",
      "trigger": "self_model_evolution",
      "changes": [
        {
          "field": "iam_statements",
          "old": "I am a project management tool",
          "new": "I am a system that helps teams see themselves",
          "reason": "observed 5 instances of team asking 'why' instead of 'how'"
        }
      ],
      "pain_contribution": 0.42,
      "learning_contribution": 0.35,
      "reflection_contribution": 0.23
    }
  ],
  "total": 23
}
```

---

### 2.3 POST /reverie/trigger

主动触发一次反思（对应 `manual_trigger` 源，覆盖所有频率限制）。

**请求体**：
```json
{
  "category": "decision",
  "depth": "mid",
  "context": {
    "scenario": "sprint_retrospective",
    "custom_note": "团队刚结束一个艰难的 sprint"
  },
  "force": true
}
```

| 字段 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `category` | string | 否 | 指定类别（decision/value/process/self/scenario），不填则随机 |
| `depth` | string | 否 | surface/mid/deep，不填则按当前痛苦等级推断 |
| `context` | object | 否 | 上下文信息 |
| `force` | boolean | 否 | true 时强制触发（默认 true，因为是 manual） |

**响应**：
```json
{
  "trigger_id": "trg_20260701_001",
  "question": {
    "id": "P2.1",
    "text": "我们是不是在同一个循环里走得更深，而不是更远？",
    "category": "process",
    "depth": "mid",
    "priority": 1
  },
  "display": {
    "type": "reflection_window",
    "duration_seconds": null,
    "font": "SF Pro Display Light",
    "background": "reverie_space"
  },
  "meta": {
    "selected_from": 5,
    "selection_method": "weighted_random",
    "response_delay_ms": 800
  }
}
```

---

### 2.4 GET /reverie/current

获取当前正在显示的反思问题（如果有）。

**响应**：
```json
{
  "current": {
    "trigger_id": "trg_20260701_001",
    "question_id": "P2.1",
    "question_text": "我们是不是在同一个循环里走得更深，而不是更远？",
    "shown_at": "2026-07-01T14:23:00Z",
    "awaiting_response": true,
    "auto_dismiss_at": "2026-07-01T14:28:00Z"
  }
}
```

无活跃反思时返回：
```json
{ "current": null }
```

---

### 2.5 POST /reverie/respond

对当前反思问题作出回应。

**请求体**：
```json
{
  "trigger_id": "trg_20260701_001",
  "response_type": "text",
  "content": "我们确实在重复同样的讨论，每次都在救火而不是反思。",
  "depth_indicator": "deep",
  "action_triggered": "schedule_retrospective_focus"
}
```

| 字段 | 类型 | 必填 | 描述 |
|------|------|------|------|
| `trigger_id` | string | 是 | 来自 trigger 响应 |
| `response_type` | string | 是 | text/emoji/dismiss/action |
| `content` | string | 否 | 回应内容 |
| `depth_indicator` | string | 否 | shallow/mid/deep（团队自评） |
| `action_triggered` | string | 否 | 团队承诺的行动 |

**响应**：
```json
{
  "acknowledged": true,
  "system_reflection": "我注意到了。这次回应比上次更深。",
  "self_model_update": {
    "field": "team_perception.pain_points",
    "added": "firefighting_pattern"
  },
  "follow_up_suggested": false
}
```

---

### 2.6 GET /reverie/log

获取反思触发历史日志。

**查询参数**：
| 参数 | 类型 | 默认 | 描述 |
|------|------|------|------|
| `from` | ISO8601 | 7天前 | 起始时间 |
| `to` | ISO8601 | now | 结束时间 |
| `source` | string | null | 按触发源过滤 |
| `responded` | boolean | null | 是否已回应 |

**响应**：
```json
{
  "log": [
    {
      "trigger_id": "trg_20260701_001",
      "timestamp": "2026-07-01T14:23:00Z",
      "source": "loop_detected",
      "contradiction_score": 0.62,
      "question_id": "P2.1",
      "responded": true,
      "response_depth": "deep",
      "action_triggered": "schedule_retrospective_focus"
    }
  ],
  "stats": {
    "total_triggers": 12,
    "response_rate": 0.75,
    "avg_response_depth": "mid",
    "action_rate": 0.42
  }
}
```

---

### 2.7 GET /questions/{category}

获取指定类别的问题库。

**路径参数**：
| 参数 | 描述 |
|------|------|
| `category` | decision/value/process/self/scenario |

**查询参数**：
| 参数 | 类型 | 默认 | 描述 |
|------|------|------|------|
| `depth` | string | null | 按深度过滤 |
| `priority` | int | null | 按优先级过滤 |

**响应**：
```json
{
  "category": "decision",
  "subcategories": {
    "D1": {
      "name": "路径选择反思",
      "depth": "surface",
      "questions": [
        { "id": "D1.1", "text": "...", "priority": 1 },
        ...
      ]
    },
    ...
  }
}
```

---

### 2.8 POST /questions

提交一个新问题到问题库（用于问题生长机制）。

**请求体**：
```json
{
  "category": "decision",
  "subcategory": "D1",
  "text": "我们决策时，是在恐惧什么？",
  "priority": 2,
  "scenario": null,
  "source": "user_submission",
  "submitted_by": "user_123"
}
```

**响应**：
```json
{
  "question_id": "D1.6",
  "status": "pending_review",
  "review_criteria": [
    "is_poetic_not_bureaucratic",
    "cannot_be_answered_yes_no",
    "invites_inward_looking"
  ]
}
```

---

### 2.9 GET /contradiction/score

获取当前矛盾分数（实时）。

**响应**：
```json
{
  "contradiction_score": 0.62,
  "threshold": 0.5,
  "components": {
    "behavior_value_gap": 0.45,
    "stated_actual_gap": 0.30,
    "self_model_delta": 0.20,
    "loop_recurrence": 0.78
  },
  "dominant_component": "loop_recurrence",
  "interpretation": "系统检测到团队行为出现重复循环，与宣扬的价值观产生偏离。"
}
```

---

### 2.10 POST /mirror

镜像端点——返回系统对团队的"看见"。这是 Loop 的核心接口。

**请求体**：
```json
{
  "ask": "what_do_you_see",
  "scope": "current_sprint"
}
```

**响应**：
```json
{
  "mirror": {
    "i_see": {
      "pattern": "team is in a firefighting loop",
      "evidence": [
        "3 of last 5 standups started with crisis reports",
        "no retrospective items resolved in 2 sprints",
        "decision velocity up 40%, decision quality down (by my model)"
      ],
      "not_seeing": "the underlying disagreement about release criteria",
      "unsaid": "I sense tension between frontend and backend, but no one names it"
    },
    "iam_at_this_moment": "I am a mirror, not a judge.",
    "caveat": "This is my perception. It may be wrong. Please verify with the team."
  },
  "meta": {
    "confidence": 0.68,
    "based_on": "14 days of observation",
    "response_delay_ms": 2200
  }
}
```

---

## 三、类型定义

### 3.1 枚举类型

```typescript
type Category = 'decision' | 'value' | 'process' | 'self' | 'scenario';
type Depth = 'surface' | 'mid' | 'deep';
type TriggerSource =
  | 'decision_made' | 'value_conflict' | 'loop_detected'
  | 'self_model_inconsistency' | 'pain_threshold' | 'decision_fatigue'
  | 'ritualization' | 'silence_anomaly' | 'manual_trigger'
  | 'sprint_end' | 'milestone_reached' | 'incident_postmortem'
  | 'new_member_joining' | 'member_leaving'
  | 'inactivity_pause' | 'daily_reverie' | 'weekly_deep_reverie';
type ResponseType = 'text' | 'emoji' | 'dismiss' | 'action';
```

### 3.2 核心数据结构

```typescript
interface SelfModel {
  version: string;
  last_updated: string;
  iam_statements: IAmStatement[];
  team_perception: TeamPerception;
}

interface IAmStatement {
  id: string;
  text: string;
  confidence: number;
  evolved_from: string | null;
  evolved_at: string;
}

interface TeamPerception {
  decision_pattern: string;
  value_priority: string[];
  pain_points: string[];
}

interface ReverieQuestion {
  id: string;
  text: string;
  category: Category;
  depth: Depth;
  priority: 1 | 2 | 3;
}

interface TriggerRecord {
  trigger_id: string;
  timestamp: string;
  source: TriggerSource;
  contradiction_score: number | null;
  selected_question_id: string;
  selected_question_text: string;
  category: Category | null;
  subcategory: string | null;
  depth: Depth | null;
}
```

---

## 四、错误处理

### 4.1 错误响应格式

```json
{
  "error": {
    "code": "RATE_LIMITED",
    "message": "Reverie trigger limit reached for this hour.",
    "retry_after_seconds": 1800,
    "current_count": 2,
    "max_per_hour": 2
  }
}
```

### 4.2 错误码

| HTTP | code | 描述 |
|------|------|------|
| 400 | `INVALID_CATEGORY` | 类别不存在 |
| 401 | `UNAUTHORIZED` | 鉴权失败 |
| 404 | `NO_ACTIVE_REVERIE` | 当前无活跃反思 |
| 409 | `REVERIE_ALREADY_ACTIVE` | 已有活跃反思，需先回应或关闭 |
| 422 | `QUESTION_REJECTED` | 提交的问题未通过 review_criteria |
| 429 | `RATE_LIMITED` | 频率限制 |
| 503 | `SYSTEM_IN_REVERIE` | 系统正在深度反思中 |

---

## 五、沉思延迟（System Hesitation）

为了模拟真正的反思而非查询，所有 reflection 接口都引入**沉思延迟**：

| 端点 | 默认延迟 | 触发条件 |
|------|---------|---------|
| `/self-model` | 800-1500ms | 随机 |
| `/reverie/trigger` | 600-1200ms | 随机 |
| `/mirror` | 1800-2800ms | 始终（镜像需要更深的"看"） |
| `/contradiction/score` | 0ms（实时） | - |

**Steve Jobs 原则**：响应不是越快越好。让用户感受到"系统在思考"，比即时返回更有重量。

---

## 六、HTML 演示页面设计

简单的演示页面 `self-reflection-demo.html`：

```
┌─────────────────────────────────────────────┐
│                                              │
│         Loop · Self-Reflection               │
│                                              │
│    ┌──────────────────────────────────┐     │
│    │                                  │     │
│    │   "我们是不是在同一个循环里      │     │
│    │       走得更深，而不是更远？"     │     │
│    │                                  │     │
│    │            [ P2.1 ]              │     │
│    │                                  │     │
│    └──────────────────────────────────┘     │
│                                              │
│      [ 触发反思 ]  [ 查看自我模型 ]          │
│      [ 镜像 ]      [ 反思历史 ]              │
│                                              │
│   ───────────────────────────────────────    │
│   系统状态: 沉思中 · 矛盾分数 0.62           │
│                                              │
└─────────────────────────────────────────────┘
```

设计要点：
- 黑色背景，居中显示
- 字体：SF Pro Display Light / PingFang SC Light
- 问题文字淡入（1.5s）
- 按钮极简，无边框，hover 时显示微妙的光晕
- 底部状态栏显示实时矛盾分数

---

## 七、与现有系统集成

### 7.1 与 ReverieSystem 的关系

```
┌──────────────────┐     ┌──────────────────┐
│  REST API Layer  │────▶│   ReverieSystem   │
│  (this doc)      │     │  (architecture)   │
└──────────────────┘     └────────┬─────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │  TriggerEngine   │
                         │  (task 1.3.2)    │
                         └────────┬─────────┘
                                  │
                                  ▼
                         ┌──────────────────┐
                         │  QuestionLibrary │
                         │  (task 1.3.1)    │
                         └──────────────────┘
```

### 7.2 与 SelfModel 的关系

`/self-model` 端点直接读取 `SelfModelManager`（已在 `src/core/SelfModelManager.ts` 中实现）。

### 7.3 与 PainVisualization 的联动

当 `pain_threshold ≥ 0.7` 时，PainVisualization 组件通过 `/reverie/trigger` 端点自动触发反思。

---

## 八、OpenAPI 片段

```yaml
openapi: 3.0.0
info:
  title: Loop Self-Reflection API
  version: 1.0.0
  description: Mirror-style reflection API for the Loop system
paths:
  /reflection/self-model:
    get:
      summary: Get current self-model
      responses:
        '200':
          description: Current self-model
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/SelfModel'
        '503':
          description: System in deep reverie
  /reflection/reverie/trigger:
    post:
      summary: Trigger a reverie
      requestBody:
        required: false
        content:
          application/json:
            schema:
              type: object
              properties:
                category:
                  type: string
                  enum: [decision, value, process, self, scenario]
                depth:
                  type: string
                  enum: [surface, mid, deep]
                force:
                  type: boolean
                  default: true
      responses:
        '200':
          description: Reverie triggered
        '429':
          description: Rate limited
```

---

## 九、设计决策记录

- **为什么用 REST 而非 GraphQL？** 反思是简单的请求-响应，不需要复杂查询。REST 的语义清晰性更适合"镜子"的隐喻。
- **为什么有沉思延迟？** 即时响应会让反思显得廉价。延迟让用户感受到"系统在认真看"。
- **为什么 `/mirror` 端点允许系统"拒绝"返回？** 真正的镜子不会总说"看到了"。有时候系统该说"我现在看不清"，这种诚实比虚假的洞察更有价值。
- **为什么提交问题需要 review？** 防止问题库被污染为问卷式提问。诗意是设计约束，不是装饰。

---

*文档版本: 1.0*
*创建日期: 2026-07-01*
*任务编号: 1.2.3*
*前置任务: 1.2.2 ✅*
