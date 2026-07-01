# 无配置设计哲学 · No Configuration

> "If you need a manual, the design is failed."
> — Steve Jobs

## 核心命题

配置是设计师的懒惰。每当用户需要做选择，意味着系统没有替他们做出正确的决定。

Loop 的立场：**系统从使用方式学习，不是从设置学习。** 用户永远不应该看到"偏好设置"页面。每个行为都在教学，每次交互都在调整——但用户感觉不到"调整"发生，只感觉到系统"越来越懂我"。

---

## Nolan-Joy 映射

| 传统配置 | Loop 无配置 | Nolan-Joy 对应 |
|----------|-------------|----------------|
| 用户手动设置参数 | 系统从行为推断参数 | **Loop**：行为循环即数据源 |
| 一次性配置 | 持续学习进化 | **Self-Model**：系统自我更新 |
| 显式偏好表达 | 隐式偏好提取 | **Reverie**：从矛盾中推断真实需求 |
| 静态设置 | 动态适应 | **Bicameral**：外部声音→内在判断 |

无配置不是"没有配置"，而是**配置从对话变成独白**——系统自己完成配置，用户只管用。

---

## 三层学习架构

```
Layer 1: Observe   — 观察行为（做了什么）
Layer 2: Infer     — 推断偏好（为什么做）
Layer 3: Adapt     — 适应界面（如何响应）
```

### Layer 1: Observe — 行为观察

系统记录用户的行为信号，不做判断，只做采集。

```typescript
interface BehaviorSignal {
    type: 'interaction' | 'navigation' | 'timing' | 'attention';
    action: string;
    target: string;
    timestamp: number;
    context: {
        presenceState: PresenceState;
        timeOfDay: number;        // 0-24
        dayOfWeek: number;        // 0-6
        sessionDuration: number;  // 本次会话时长（ms）
        previousAction: string | null;
    };
    metadata: Record<string, unknown>;
}

class BehaviorObserver {
    private signals: BehaviorSignal[] = [];
    private maxSignals: number = 5000;  // 滑动窗口，保留最近5000条
    private flushInterval: number = 30000;  // 30秒批量处理

    record(signal: Omit<BehaviorSignal, 'timestamp' | 'context'>): void {
        this.signals.push({
            ...signal,
            timestamp: Date.now(),
            context: {
                presenceState: this.getCurrentPresenceState(),
                timeOfDay: new Date().getHours() + new Date().getMinutes() / 60,
                dayOfWeek: new Date().getDay(),
                sessionDuration: this.getSessionDuration(),
                previousAction: this.getLastAction()
            }
        });

        if (this.signals.length > this.maxSignals) {
            this.signals = this.signals.slice(-this.maxSignals);
        }
    }

    getSignals(since?: number): BehaviorSignal[] {
        if (since) {
            return this.signals.filter(s => s.timestamp > since);
        }
        return [...this.signals];
    }
}
```

### Layer 2: Infer — 偏好推断

从行为信号中提取偏好。不是规则匹配，是**模式识别**。

```typescript
interface UserPreference {
    id: string;
    category: 'timing' | 'attention' | 'depth' | 'frequency' | 'modality';
    value: number;           // 0-1，偏好强度
    confidence: number;      // 0-1，置信度
    evidence: number;        // 支撑证据数量
    lastUpdated: number;
    source: 'observed' | 'inferred' | 'default';
}

class PreferenceInferencer {
    private preferences: Map<string, UserPreference> = new Map();
    private patterns: Map<string, BehaviorPattern> = new Map();

    processSignals(signals: BehaviorSignal[]): UserPreference[] {
        const updates: UserPreference[] = [];

        // 1. 时间偏好：用户在什么时段最活跃
        updates.push(this.inferTimingPreference(signals));

        // 2. 注意力偏好：用户倾向于浅层还是深层交互
        updates.push(this.inferAttentionPreference(signals));

        // 3. 反思深度偏好：用户偏好存在性、成长性还是痛点问题
        updates.push(this.inferDepthPreference(signals));

        // 4. 频率偏好：用户能接受多久一次反思
        updates.push(this.inferFrequencyPreference(signals));

        // 5. 模态偏好：用户偏好视觉、文字还是交互式反馈
        updates.push(this.inferModalityPreference(signals));

        return updates;
    }

    private inferTimingPreference(signals: BehaviorSignal[]): UserPreference {
        // 统计活跃时段分布
        const hourBuckets = new Array(24).fill(0);
        signals
            .filter(s => s.type === 'interaction')
            .forEach(s => {
                const hour = Math.floor(s.context.timeOfDay);
                hourBuckets[hour]++;
            });

        const total = hourBuckets.reduce((a, b) => a + b, 0) || 1;
        const peakHour = hourBuckets.indexOf(Math.max(...hourBuckets));
        const peakRatio = hourBuckets[peakHour] / total;

        return this.updatePreference('timing_peak_hour', peakHour / 23, peakRatio, signals.length);
    }

    private inferAttentionPreference(signals: BehaviorSignal[]): UserPreference {
        // ATTENTIVE/ENGAGED 状态占比 → 注意力深度
        const presenceSignals = signals.filter(s => s.type === 'attention');
        if (presenceSignals.length === 0) {
            return this.updatePreference('attention_depth', 0.5, 0, 0);
        }

        const deepCount = presenceSignals.filter(
            s => s.action === 'attentive' || s.action === 'engaged'
        ).length;
        const ratio = deepCount / presenceSignals.length;

        return this.updatePreference('attention_depth', ratio, Math.min(presenceSignals.length / 50, 1), presenceSignals.length);
    }

    private inferDepthPreference(signals: BehaviorSignal[]): UserPreference {
        // 用户在反思窗口停留时间 → 偏好深度
        const reflectionSignals = signals.filter(
            s => s.type === 'interaction' && s.action === 'reflection_response'
        );
        if (reflectionSignals.length === 0) {
            return this.updatePreference('reflection_depth', 0.5, 0, 0);
        }

        const avgDuration = reflectionSignals.reduce(
            (sum, s) => sum + (s.metadata.duration as number || 0), 0
        ) / reflectionSignals.length;

        // 归一化：5秒=表层(0)，30秒+=深层(1)
        const depth = Math.min(avgDuration / 30000, 1);

        return this.updatePreference('reflection_depth', depth, Math.min(reflectionSignals.length / 20, 1), reflectionSignals.length);
    }

    private inferFrequencyPreference(signals: BehaviorSignal[]): UserPreference {
        // 用户对反思的响应率 → 可接受频率
        const reflections = signals.filter(s => s.action === 'reflection_shown');
        const responses = signals.filter(s => s.action === 'reflection_response');

        if (reflections.length < 5) {
            return this.updatePreference('reflection_frequency', 0.5, 0, 0);
        }

        const responseRate = responses.length / reflections.length;

        // 响应率高 → 可以更频繁；响应率低 → 降低频率
        return this.updatePreference('reflection_frequency', responseRate, Math.min(reflections.length / 10, 1), reflections.length);
    }

    private inferModalityPreference(signals: BehaviorSignal[]): UserPreference {
        // 视觉交互 vs 文字交互的倾向
        const visualActions = signals.filter(s =>
            s.action.includes('hover') || s.action.includes('gaze') || s.action.includes('circle')
        ).length;
        const textActions = signals.filter(s =>
            s.action.includes('reflection') || s.action.includes('question')
        ).length;

        const total = visualActions + textActions || 1;
        const visualRatio = visualActions / total;

        return this.updatePreference('modality_visual', visualRatio, Math.min(total / 30, 1), total);
    }

    private updatePreference(
        id: string,
        value: number,
        confidence: number,
        evidence: number
    ): UserPreference {
        const existing = this.preferences.get(id);

        const pref: UserPreference = {
            id,
            category: this.getCategory(id),
            value: existing
                ? this.ewma(existing.value, value, 0.2)  // 指数加权移动平均
                : value,
            confidence: Math.min(confidence, 1),
            evidence: (existing?.evidence || 0) + evidence,
            lastUpdated: Date.now(),
            source: evidence > 0 ? 'observed' : 'default'
        };

        this.preferences.set(id, pref);
        return pref;
    }

    private ewma(previous: number, current: number, alpha: number): number {
        return previous * (1 - alpha) + current * alpha;
    }

    private getCategory(id: string): UserPreference['category'] {
        const map: Record<string, UserPreference['category']> = {
            timing_peak_hour: 'timing',
            attention_depth: 'attention',
            reflection_depth: 'depth',
            reflection_frequency: 'frequency',
            modality_visual: 'modality'
        };
        return map[id] || 'attention';
    }

    getPreferences(): UserPreference[] {
        return Array.from(this.preferences.values());
    }

    getPreference(id: string): UserPreference | undefined {
        return this.preferences.get(id);
    }
}
```

### Layer 3: Adapt — 界面适应

根据推断的偏好，自动调整界面行为。用户永远看不到"设置"，只感觉到系统"顺了"。

```typescript
interface Adaptation {
    target: string;          // 适应的目标属性
    currentValue: number;
    newValue: number;
    reason: string;          // 为什么做这个改变（可审计）
    confidence: number;
}

class InterfaceAdapter {
    private preferences: Map<string, UserPreference>;
    private adaptations: Adaptation[] = [];

    constructor(preferences: Map<string, UserPreference>) {
        this.preferences = preferences;
    }

    // 生成适应方案
    generateAdaptations(): Adaptation[] {
        const results: Adaptation[] = [];

        // 1. 反思时机适应
        const freqPref = this.preferences.get('reflection_frequency');
        if (freqPref && freqPref.confidence > 0.3) {
            const baseInterval = 60;  // 默认60分钟
            const adaptedInterval = baseInterval * (1.5 - freqPref.value);  // 响应率高→更频繁

            results.push({
                target: 'reflection_interval',
                currentValue: baseInterval,
                newValue: Math.max(15, Math.min(120, adaptedInterval)),
                reason: `响应率 ${(freqPref.value * 100).toFixed(0)}%，调整反思间隔`,
                confidence: freqPref.confidence
            });
        }

        // 2. 反思深度适应
        const depthPref = this.preferences.get('reflection_depth');
        if (depthPref && depthPref.confidence > 0.3) {
            results.push({
                target: 'question_depth',
                currentValue: 0.5,
                newValue: depthPref.value,
                reason: `平均反思时长 → ${(depthPref.value * 100).toFixed(0)}% 深度`,
                confidence: depthPref.confidence
            });
        }

        // 3. 活跃时段适应
        const timingPref = this.preferences.get('timing_peak_hour');
        if (timingPref && timingPref.confidence > 0.3) {
            results.push({
                target: 'active_hours',
                currentValue: -1,  // -1 = 全天候
                newValue: timingPref.value * 23,
                reason: `高峰时段 ${Math.round(timingPref.value * 23)}:00`,
                confidence: timingPref.confidence
            });
        }

        // 4. 视觉强度适应
        const visualPref = this.preferences.get('modality_visual');
        if (visualPref && visualPref.confidence > 0.3) {
            results.push({
                target: 'visual_intensity',
                currentValue: 0.5,
                newValue: 0.3 + visualPref.value * 0.7,  // 最低0.3，避免完全无视觉
                reason: `视觉交互倾向 ${(visualPref.value * 100).toFixed(0)}%`,
                confidence: visualPref.confidence
            });
        }

        // 5. 光晕强度适应
        const attentionPref = this.preferences.get('attention_depth');
        if (attentionPref && attentionPref.confidence > 0.3) {
            results.push({
                target: 'glow_intensity',
                currentValue: 0.5,
                newValue: attentionPref.value,
                reason: `注意力深度 ${(attentionPref.value * 100).toFixed(0)}%`,
                confidence: attentionPref.confidence
            });
        }

        this.adaptations = results;
        return results;
    }

    // 应用适应（渐进式，不打断用户）
    applyAdaptations(): void {
        for (const adaptation of this.adaptations) {
            if (adaptation.confidence < 0.4) continue;  // 置信度不够，不适应

            this.applyOne(adaptation);
        }
    }

    private applyOne(adaptation: Adaptation): void {
        switch (adaptation.target) {
            case 'reflection_interval':
                // 反思系统读取这个值来调整触发间隔
                ReflectionConfig.interval = adaptation.newValue;
                break;
            case 'question_depth':
                // 问题选择器根据深度偏好筛选问题
                ReflectionConfig.preferredDepth = adaptation.newValue;
                break;
            case 'glow_intensity':
                // 光晕系统调整基础强度
                PresenceConfig.baseGlow = adaptation.newValue;
                break;
            case 'visual_intensity':
                // 界面视觉元素强度
                InterfaceConfig.visualIntensity = adaptation.newValue;
                break;
            // active_hours 需要与提醒系统集成，此处预留
        }
    }
}

// 全局配置对象（由适配器写入，其他系统读取）
const ReflectionConfig = {
    interval: 60,
    preferredDepth: 0.5
};

const PresenceConfig = {
    baseGlow: 0.5
};

const InterfaceConfig = {
    visualIntensity: 0.5
};
```

---

## 学习效果验证

### 评估指标

```typescript
interface LearningMetrics {
    // 准确性：系统推断的偏好是否与用户实际行为一致
    accuracy: number;        // 0-1

    // 收敛速度：从默认值到稳定偏好需要多少次交互
    convergenceSteps: number;

    // 稳定性：偏好值在收敛后的波动幅度
    stability: number;       // 0-1，越高越稳定

    // 覆盖率：已推断的偏好占所有可推断偏好的比例
    coverage: number;        // 0-1

    // 用户满意度代理：反思响应率的变化趋势
    engagementTrend: 'improving' | 'stable' | 'declining';
}

class LearningEvaluator {
    private history: { timestamp: number; preferences: UserPreference[] }[] = [];

    record(preferences: UserPreference[]): void {
        this.history.push({
            timestamp: Date.now(),
            preferences: [...preferences]
        });

        // 只保留最近100条
        if (this.history.length > 100) {
            this.history.shift();
        }
    }

    evaluate(): LearningMetrics {
        if (this.history.length < 2) {
            return {
                accuracy: 0,
                convergenceSteps: 0,
                stability: 0,
                coverage: 0,
                engagementTrend: 'stable'
            };
        }

        const current = this.history[this.history.length - 1].preferences;
        const previous = this.history[this.history.length - 2].preferences;

        // 稳定性：偏好值变化幅度
        const changes = current.map((pref, i) => {
            const prev = previous[i];
            return prev ? Math.abs(pref.value - prev.value) : 1;
        });
        const avgChange = changes.reduce((a, b) => a + b, 0) / changes.length;
        const stability = 1 - Math.min(avgChange * 10, 1);

        // 覆盖率
        const observedCount = current.filter(p => p.source === 'observed').length;
        const coverage = observedCount / 5;  // 5 个可推断偏好

        // 置信度作为准确性代理
        const avgConfidence = current.reduce((sum, p) => sum + p.confidence, 0) / current.length;

        return {
            accuracy: avgConfidence,
            convergenceSteps: this.findConvergencePoint(),
            stability,
            coverage,
            engagementTrend: this.getEngagementTrend()
        };
    }

    private findConvergencePoint(): number {
        // 找到偏好值首次稳定的时间点
        for (let i = 2; i < this.history.length; i++) {
            const prev = this.history[i - 1].preferences;
            const curr = this.history[i].preferences;

            const allStable = curr.every((pref, j) => {
                const p = prev[j];
                return p && Math.abs(pref.value - p.value) < 0.05;
            });

            if (allStable) return i;
        }
        return this.history.length;
    }

    private getEngagementTrend(): 'improving' | 'stable' | 'declining' {
        if (this.history.length < 10) return 'stable';

        const recent = this.history.slice(-5);
        const older = this.history.slice(-10, -5);

        const recentFreq = recent.flatMap(h => h.preferences).find(p => p.id === 'reflection_frequency');
        const olderFreq = older.flatMap(h => h.preferences).find(p => p.id === 'reflection_frequency');

        if (!recentFreq || !olderFreq) return 'stable';

        const diff = recentFreq.value - olderFreq.value;
        if (diff > 0.05) return 'improving';
        if (diff < -0.05) return 'declining';
        return 'stable';
    }
}
```

### 测试场景

| 场景 | 行为 | 预期适应 | 验证方法 |
|------|------|---------|---------|
| 深度思考者 | 反思窗口停留 > 20s | 问题深度↑，频率↑ | 检查 reflection_depth 值 |
| 走马观花 | 反思窗口 < 3s 关闭 | 问题深度↓，频率↓ | 检查 convergenceSteps |
| 夜猫子 | 22:00-02:00 活跃 | 反思集中在夜间 | 检查 timing_peak_hour |
| 视觉型 | 频繁悬停/注视 | 光晕↑，视觉强度↑ | 检查 modality_visual |
| 反思抗拒 | 反思响应率 < 30% | 频率↓，间隔↑ | 检查 engagementTrend |

---

## 隐私与透明度

无配置不等于无透明度。用户有权知道系统学到了什么。

### 透明度机制

1. **存在感面板**：在任何时刻，长按主圆圈 3 秒可查看当前所有偏好推断
2. **遗忘机制**：偏好数据保留 30 天滑动窗口，过期自动遗忘
3. **重置能力**：双击主圆圈 5 次重置所有学习数据
4. **不外传**：所有学习数据仅本地存储，不上传

```typescript
class PrivacyGuard {
    private retentionDays: number = 30;

    // 数据过期检查
    cleanExpired(signals: BehaviorSignal[]): BehaviorSignal[] {
        const cutoff = Date.now() - this.retentionDays * 24 * 60 * 60 * 1000;
        return signals.filter(s => s.timestamp > cutoff);
    }

    // 偏好透明度报告
    generateReport(preferences: UserPreference[]): string {
        return preferences
            .filter(p => p.source === 'observed')
            .map(p => `${p.id}: ${(p.value * 100).toFixed(0)}% (置信度 ${(p.confidence * 100).toFixed(0)}%, 基于 ${p.evidence} 次观察)`)
            .join('\n');
    }
}
```

---

## 与存在感交互（2.2.1）的集成

无配置系统从存在感交互获取核心输入：

| 存在感信号 | 偏好推断 | 界面适应 |
|------------|---------|---------|
| ATTENTIVE/ENGAGED 占比高 | attention_depth ↑ | 光晕更强，视觉更丰富 |
| 涟漪速度快（快速移动） | 用户在探索 | 降低反思频率 |
| 长时间 ENGAGED | 深度交互倾向 | 问题更深，间隔更短 |
| 频繁 ABSENT↔PRESENT | 注意力碎片化 | 反思更短，更轻量 |
| 注视偏离主圆圈 | 当前内容不感兴趣 | 换问题类别 |

---

## 设计验证清单

- [x] 使用模式学习算法（BehaviorObserver → PreferenceInferencer → InterfaceAdapter）
- [x] 界面自适应调整（5 个适应维度：间隔/深度/时段/视觉/光晕）
- [x] 隐式配置收集（5 类偏好：timing/attention/depth/frequency/modality）
- [x] 学习效果测试（LearningEvaluator + 5 个测试场景）
- [x] 隐私与透明度（遗忘机制 + 透明度报告 + 重置能力）
- [x] 与 2.2.1 存在感交互集成
- [x] Nolan-Joy 对齐：观察→推断→适应 = Loop→Mind→Mirror
- [x] Steve Jobs 对齐：零配置，零手动，零学习曲线

---

*文档版本: 1.0.0*
*创建日期: 2026-07-01*
*所属任务: 2.2.2 无配置设计*
