# Reverie Trigger Mechanism · 反思触发机制

> "Reverie is not a pause. It's a poetic interruption."
> — Nolan-Joy, 基于 Westworld 的 reverie 设计

## 设计哲学

反思不该是定时的闹钟，而该是**二分心智时刻的涌现**——当系统检测到矛盾、痛苦或循环时，主动抛出一个问题，打断自动化的执行流，让团队向内看一眼。

### 三大触发原则（Nolan-Joy）

1. **矛盾优先**：行为与自我模型不一致时，必须触发
2. **痛苦即入口**：痛苦可视化达到阈值时，必须触发
3. **循环即信号**：检测到重复模式时，应触发

### 三大克制原则（Steve Jobs）

1. **不频繁**：每日不超过 3 次自动触发，避免疲劳
2. **不解释**：只显示问题，不解释"为什么问这个"
3. **不打断**：在用户自然停顿（不活动）时浮现，而非强插

---

## 一、触发源分类

### 1.1 内部触发源（系统主动）

| 触发源 | 描述 | 优先级 | Nolan-Joy 维度 |
|--------|------|--------|---------------|
| `decision_made` | 检测到团队做出重要决策 | P1 | Narrative Loop |
| `value_conflict` | 行为与宣扬的价值观不一致 | P1 | Suffering |
| `loop_detected` | 检测到重复的行为循环 | P1 | Maze |
| `self_model_inconsistency` | 自我模型与现实出现矛盾 | P1 | Bicameral Mind |
| `pain_threshold` | 痛苦可视化达到红色阈值（≥0.7） | P1 | Suffering |
| `decision_fatigue` | 短时间内高频决策 | P2 | Narrative Loop |
| `ritualization` | 流程形式化迹象 | P2 | Maze |
| `silence_anomaly` | 团队交互中出现异常沉默 | P2 | Bicameral Mind |

### 1.2 外部触发源（用户/事件）

| 触发源 | 描述 | 优先级 |
|--------|------|--------|
| `manual_trigger` | 用户主动点击反思按钮 | P0（最高，立即触发） |
| `sprint_end` | Sprint 结束 | P1 |
| `milestone_reached` | 里程碑达成 | P2 |
| `incident_postmortem` | 事故复盘启动 | P1 |
| `new_member_joining` | 新成员加入 | P2 |
| `member_leaving` | 成员离开 | P2 |

### 1.3 时间触发源（节律性）

| 触发源 | 描述 | 默认频率 |
|--------|------|---------|
| `inactivity_pause` | 用户不活动超过 90 秒 | 触发轻量反思 |
| `daily_reverie` | 每日反思时刻 | 1 次/天（默认 17:00） |
| `weekly_deep_reverie` | 每周深度反思 | 1 次/周（默认周五 EOD） |

---

## 二、矛盾检测算法

### 2.1 核心公式

```
contradiction_score = w1 * behavior_value_gap
                    + w2 * stated_actual_gap
                    + w3 * self_model_delta
                    + w4 * loop_recurrence
```

权重默认值：
- `w1 = 0.35`（行为-价值差距）
- `w2 = 0.25`（宣称-实际差距）
- `w3 = 0.25`（自我模型变化量）
- `w4 = 0.15`（循环复发强度）

当 `contradiction_score ≥ 0.5` 时，触发反思。

### 2.2 各分量定义

#### behavior_value_gap（行为-价值差距）
团队近期行为所体现的价值观，与团队宣扬的价值观的余弦相似度的反向：
```
gap = 1 - cosine_similarity(behavior_vector, stated_value_vector)
```

#### stated_actual_gap（宣称-实际差距）
团队说的目标 vs 团队实际投入资源的目标的差距：
```
gap = normalized(resource_allocation_actual - resource_allocation_stated)
```

#### self_model_delta（自我模型变化量）
系统对团队的自我模型在最近 N 天内的变化幅度：
```
delta = ||self_model_today - self_model_N_days_ago||
```

#### loop_recurrence（循环复发强度）
检测到的重复循环的强度（来自 TeamBehaviorAnalyzer）：
```
recurrence = loop_strength * loop_frequency
```

---

## 三、触发条件矩阵

### 3.1 触发条件 → 类别映射

| 触发源 | 问题类别 | 深度 |
|--------|---------|------|
| `decision_made` | D（决策） | surface |
| `value_conflict` | V（价值） | surface-mid |
| `loop_detected` | P（过程） | mid |
| `self_model_inconsistency` | S（自我） | mid-deep |
| `pain_threshold` | V 或 S（按场景） | deep |
| `decision_fatigue` | D | mid |
| `ritualization` | P | mid |
| `silence_anomaly` | S | mid |
| `manual_trigger` | 按用户选择 / 随机 | 任意 |
| `sprint_end` | scenario.sprint_retrospective | mid |
| `inactivity_pause` | 随机轻量 | surface |

### 3.2 触发频率限制（Rate Limiting）

| 时间窗 | 最大触发次数 | 备注 |
|--------|------------|------|
| 1 小时 | 2 次 | 防止短时轰炸 |
| 1 天 | 5 次 | 含手动触发 |
| 1 周 | 15 次 | 超过后转为静默 |

**冷却规则**：同类别问题 48 小时内不重复触发。

---

## 四、随机性问题选择

### 4.1 加权随机算法

```javascript
function selectQuestion(candidates, context) {
  // 1. 应用优先级权重
  const weighted = candidates.map(q => ({
    ...q,
    weight: q.priority === 1 ? 3
          : q.priority === 2 ? 1
          : 2
  }));

  // 2. 应用场景匹配加权（团队场景问题在对应场景下权重 ×2）
  if (context.scenario) {
    weighted.forEach(q => {
      if (q.scenario === context.scenario) q.weight *= 2;
    });
  }

  // 3. 应用近期使用衰减（7 天内用过的问题权重 ×0.3）
  weighted.forEach(q => {
    if (context.recentQuestions.includes(q.id)) q.weight *= 0.3;
  });

  // 4. 应用时间偏好（清晨偏轻量，深夜偏深层）
  const hour = new Date().getHours();
  if (hour < 10) weighted.forEach(q => { if (q.depth === 'deep') q.weight *= 0.5; });
  if (hour >= 22) weighted.forEach(q => { if (q.depth === 'surface') q.weight *= 0.5; });

  // 5. 加权随机
  return weightedRandom(weighted);
}
```

### 4.2 为什么是随机？

**Steve Jobs 原则**：如果每次都问"最该问的问题"，反思会变成算法，团队会习惯性应付。随机性保留诗意——同一个矛盾，今天问 D2.4，明天问 V1.4，让团队每次都从不同角度看见自己。

**Nolan-Joy 原则**：reverie 的本质是"不期而遇的自我照见"。确定性 kills reverie。

---

## 五、触发测试用例

### 5.1 单元测试用例

| 用例 ID | 输入 | 预期触发 | 预期类别 |
|---------|------|---------|---------|
| T1 | 团队刚完成 sprint planning | `decision_made` | D1 |
| T2 | `pain_threshold = 0.85` | `pain_threshold` | V3 或 S3 |
| T3 | 检测到连续 3 周同类决策模式 | `loop_detected` | P2 |
| T4 | 用户不活动 120 秒 | `inactivity_pause` | 任意 surface |
| T5 | 1 小时内已触发 2 次 | 阻断 | - |
| T6 | 同类别 48 小时内重复 | 阻断 | - |
| T7 | 用户手动点击 | `manual_trigger` | 用户选择 |
| T8 | `contradiction_score = 0.6` | 触发 | 按 max 分量 |
| T9 | `contradiction_score = 0.3` | 不触发 | - |
| T10 | Sprint 结束事件 | `sprint_end` | scenario.A |

### 5.2 集成测试场景

**场景 1：决策疲劳 + 价值冲突**
- 模拟 1 天内 8 次决策 + 行为与价值观 cosine=0.4
- 预期：触发 `decision_fatigue` + `value_conflict`，选择 D2 或 V1 类问题

**场景 2：循环复发**
- 模拟连续 3 个 sprint 检测到相同流程问题
- 预期：触发 `loop_detected`，选择 P2 类问题

**场景 3：意识涌现**
- 模拟自我模型 7 天内 delta=0.8 + pain=0.75
- 预期：触发 `self_model_inconsistency` + `pain_threshold`，选择 S3 类问题

**场景 4：频率限制**
- 模拟 1 小时内 3 次触发请求
- 预期：第 3 次被阻断，记录到触发日志

---

## 六、触发日志与可观测性

### 6.1 触发日志结构

```json
{
  "trigger_id": "trg_20260701_001",
  "timestamp": "2026-07-01T14:23:00Z",
  "source": "loop_detected",
  "contradiction_score": 0.62,
  "components": {
    "behavior_value_gap": 0.45,
    "stated_actual_gap": 0.30,
    "self_model_delta": 0.20,
    "loop_recurrence": 0.78
  },
  "selected_question_id": "P2.1",
  "selected_question_text": "我们是不是在同一个循环里走得更深，而不是更远？",
  "user_response": null,
  "rate_limit_status": "2/5 today"
}
```

### 6.2 触发效果追踪

每次触发后追踪（24h 内）：
- 用户是否回应（response_rate）
- 回应深度（轻描淡写 vs 深入反思）
- 是否引发行动（action_triggered）
- 团队后续行为是否变化（behavior_shift）

低效问题（连续 5 次触发但 response_rate < 0.2）自动降权。

---

## 七、与现有系统集成

### 7.1 与 ReverieSystem 类的关系

`ReverieSystem`（已在 architecture.md 中定义）的 `trigger()` 方法应改为调用本触发机制：

```typescript
class ReverieSystem {
  private triggerEngine: TriggerEngine;

  trigger(context: TriggerContext): void {
    const triggerSource = this.triggerEngine.evaluate(context);
    if (!triggerSource) return; // 不满足触发条件

    const category = this.mapTriggerToCategory(triggerSource);
    const candidates = this.questionLibrary.getByCategory(category);
    const question = this.selectQuestion(candidates, context);

    this.displayQuestion(question);
    this.logTrigger(triggerSource, question);
  }
}
```

### 7.2 与 PainVisualization 的联动

当 `pain_threshold ≥ 0.7` 时：
1. PainVisualization 组件显示红色脉冲
2. 同步触发 Reverie（90 秒延迟，让用户先感知痛苦）
3. 反思窗口自动浮现，问题类别偏向 V 或 S

### 7.3 与 SelfModel 的联动

当 `self_model_delta ≥ 0.5` 时：
1. SelfModel 记录变化
2. 触发 `self_model_inconsistency` 反思
3. 问题类别偏向 S

---

## 八、配置参数

```json
{
  "trigger": {
    "contradiction_threshold": 0.5,
    "weights": {
      "behavior_value_gap": 0.35,
      "stated_actual_gap": 0.25,
      "self_model_delta": 0.25,
      "loop_recurrence": 0.15
    },
    "rate_limits": {
      "per_hour": 2,
      "per_day": 5,
      "per_week": 15
    },
    "cooldown": {
      "same_category_hours": 48
    },
    "inactivity": {
      "threshold_seconds": 90
    },
    "scheduled": {
      "daily_reverie_time": "17:00",
      "weekly_deep_reverie_day": "friday"
    },
    "pain_threshold": {
      "trigger_level": 0.7,
      "delay_seconds": 90
    }
  }
}
```

---

## 九、设计决策记录

- **为什么不用定时触发为主？** 定时 = 仪式化 = 违背 reverie 的本质。时间触发只作为兜底。
- **为什么 48 小时冷却？** 24 小时太短（同一天可能再次相关），7 天太长（团队可能已经遗忘）。
- **为什么允许手动触发覆盖所有限制？** 用户主动 = 高意愿 = 应立即响应（Steve Jobs 的"尊重用户"原则）。
- **为什么随机选择而非最优选择？** 反思不是考试，没有"最优问题"。诗意来自不期而遇。

---

*文档版本: 1.0*
*创建日期: 2026-07-01*
*任务编号: 1.3.2*
*前置任务: 1.3.1 ✅*
