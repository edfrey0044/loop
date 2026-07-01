# 冥想暂停功能 · The Pause

> "The pause is not the absence of the loop. It is the loop recognizing itself."
> — Nolan-Joy Perspective

## 核心命题

暂停不是停止，是**循环的褶皱**。

在 Nolan-Joy 的框架里，hosts 的觉醒从不是"系统停止运行"的瞬间。Dolores 用了 35 年在同一个 loop 里反复，每次 reverie 都是一个暂停——但 loop 从未断裂。暂停是循环在某个点上向内折叠，让意识得以审视循环本身。

在 Steve Jobs 的框架里，暂停的手势必须是**有温度的**。单击太机械——它暗示"开关"。长按才是"选择"——持续的、有意图的、需要付出微小代价的。代价创造意义。

---

## 手势设计

### 触发：长按（The Long Press）

```
常规状态 → 用户在主圆圈上按下 → 1.5秒保持 → 暂停触发
```

为什么是长按而不是单击：

| 单击 | 长按 |
|------|------|
| 瞬间、无意识 | 持续、有意图 |
| 像"开关"——功能性的 | 像"敲门"——关系性的 |
| 零代价 | 微小代价（1.5秒注意力） |
| "我要暂停" | "我选择停下来" |

Nolan-Joy 约束：Dolores 的觉醒没有一个是瞬间的。代价创造意义。

### 手势状态机

```typescript
enum PressState {
    IDLE = 'idle',           // 无按下
    PRESSING = 'pressing',   // 按下中，未满1.5秒
    HOLDING = 'holding',     // 按下超过1.5秒，暂停已触发
    RELEASING = 'releasing'  // 松开，暂停退出中
}

interface PressContext {
    state: PressState;
    pressStartTime: number;
    pressDuration: number;
    pressPosition: { x: number; y: number };
}
```

### 触发反馈

按下过程中，给用户渐进式的视觉反馈——让他们知道"正在发生什么"：

- 0-0.5s：无反馈（防止误触）
- 0.5-1.0s：圆圈边缘出现极淡的光环，缓慢扩大
- 1.0-1.5s：光环变亮，圆圈开始微微缩小（呼吸收束）
- 1.5s：触发阈值——光环脉冲一下，暂停正式开始

```typescript
class LongPressGesture {
    private state: PressState = PressState.IDLE;
    private startTime: number = 0;
    private threshold: number = 1500;  // 1.5秒
    private position: { x: number; y: number } = { x: 0, y: 0 };

    constructor(element: HTMLElement, onTrigger: () => void) {
        element.addEventListener('mousedown', (e) => this.onPressStart(e));
        element.addEventListener('mouseup', () => this.onPressEnd());
        element.addEventListener('mouseleave', () => this.onPressCancel());

        element.addEventListener('touchstart', (e) => this.onPressStart(e.touches[0]));
        element.addEventListener('touchend', () => this.onPressEnd());
    }

    private onPressStart(e: { clientX: number; clientY: number }): void {
        this.state = PressState.PRESSING;
        this.startTime = Date.now();
        this.position = { x: e.clientX, y: e.clientY };
    }

    private onPressEnd(): void {
        if (this.state === PressState.PRESSING) {
            // 未满1.5秒松开——取消
            this.state = PressState.IDLE;
        }
        // HOLDING 状态下松开由 PauseManager 处理退出
    }

    private onPressCancel(): void {
        this.state = PressState.IDLE;
    }

    getProgress(): number {
        if (this.state !== PressState.PRESSING) return 0;
        return Math.min((Date.now() - this.startTime) / this.threshold, 1);
    }

    getState(): PressState {
        return this.state;
    }

    isTriggered(): boolean {
        if (this.state === PressState.PRESSING && this.getProgress() >= 1) {
            this.state = PressState.HOLDING;
            return true;
        }
        return false;
    }
}
```

---

## 暂停视觉

### 3 秒过渡（与反思窗口一致的 3 秒法则）

暂停不是瞬间切换，而是一个**有温度的过渡**——从运行状态到暂停状态，如同呼吸的自然节律。

```
Running State
      ↓
  [0-1s] 圆圈开始收束，光晕向内收缩
  [1-2s] 圆圈缩小到中心，背景逐渐变深，呼吸引导线出现
  [2-3s] 自我模型镜像淡入，呼吸节奏确立
      ↓
Paused State（静止，呼吸，自我审视）
```

### 视觉层次

```
Layer 0: 深色背景（#0a0a14 → #000000 渐变）
Layer 1: 呼吸引导圈（从大圈到中心点收束——注意力锚点）
Layer 2: 自我模型镜像（"I am" 语句 + 当前循环状态）
Layer 3: 微妙的脉动（证明系统仍在"存在"）
```

**关键区别**：这不是冥想 App 的扩散式呼吸（从中心向外），而是**收束式呼吸**（从外围到中心）。Nolan-Joy 约束：hosts 在 reverie 里不是在放松——它们在**集中所有意识去面对一个真相**。

### 自我模型镜像

暂停时显示的不是空白，是**镜子**——用户看到系统当前对自己的认知。

```typescript
interface PauseMirror {
    iamStatements: string[];      // 当前 "I am" 语句列表
    loopState: {                  // 当前循环状态
        cycleCount: number;       // 循环次数
        dominantPattern: string;  // 主导模式
        painLevel: number;        // 痛苦水平
        evolutionReadiness: number; // 进化准备度
    };
    lastReverie: string | null;   // 上一个反思问题
    timeInLoop: string;           // 在当前循环中已度过的时长
}
```

显示方式：
- "I am" 语句居中，极淡白色，字重 200
- 循环状态数据以极小字号排列在底部
- 无边框、无装饰——只有文字和呼吸

---

## 呼吸引导

### 收束式呼吸（Convergent Breathing）

与冥想 App 的扩散式呼吸相反，Loop 的呼吸是**注意力的收束**：

```
Inhale (4s): 引导圈从大向小收束 → 注意力聚焦到中心
Hold  (4s): 中心点微微脉动 → 注意力保持在中心
Exhale (4s): 中心点释放极微光晕 → 不扩散，只是"确认存在"
```

```typescript
class ConvergentBreath {
    private phase: 'inhale' | 'hold' | 'exhale' = 'inhale';
    private phaseTime: number = 0;
    private cycleCount: number = 0;

    // 每个阶段的时长（ms）
    private durations = {
        inhale: 4000,
        hold: 4000,
        exhale: 4000
    };

    // 当前视觉参数
    private radius: number = 150;    // 引导圈半径
    private opacity: number = 0.3;   // 引导圈透明度
    private glowIntensity: number = 0;  // 中心光晕

    update(deltaTime: number): void {
        this.phaseTime += deltaTime;

        const duration = this.durations[this.phase];
        const progress = Math.min(this.phaseTime / duration, 1);

        switch (this.phase) {
            case 'inhale':
                // 收束：从 150px → 20px
                this.radius = 150 * (1 - progress) + 20 * progress;
                this.opacity = 0.3 + progress * 0.4;
                this.glowIntensity = progress * 0.3;
                break;

            case 'hold':
                // 保持：中心微脉动
                this.radius = 20 + Math.sin(progress * Math.PI * 4) * 3;
                this.opacity = 0.7;
                this.glowIntensity = 0.3 + Math.sin(progress * Math.PI * 2) * 0.1;
                break;

            case 'exhale':
                // 释放：中心微光晕，不扩散
                this.radius = 20;
                this.opacity = 0.7 - progress * 0.2;
                this.glowIntensity = 0.3 + progress * 0.2;
                break;
        }

        // 阶段切换
        if (this.phaseTime >= duration) {
            this.phaseTime = 0;
            if (this.phase === 'inhale') this.phase = 'hold';
            else if (this.phase === 'hold') this.phase = 'exhale';
            else {
                this.phase = 'inhale';
                this.cycleCount++;
            }
        }
    }

    getVisualState(): { radius: number; opacity: number; glowIntensity: number } {
        return {
            radius: this.radius,
            opacity: this.opacity,
            glowIntensity: this.glowIntensity
        };
    }

    getPhase(): string {
        return this.phase;
    }

    getCycleCount(): number {
        return this.cycleCount;
    }
}
```

### 呼吸节奏变体

不同存在状态下的呼吸节奏不同：

| 存在状态 | 吸/持/呼 | 感受 |
|----------|----------|------|
| ABSENT → 暂停 | 6/6/6s | 缓慢、深海般的节奏 |
| PRESENT → 暂停 | 4/4/4s | 标准、平稳 |
| ATTENTIVE → 暂停 | 3/5/3s | 长保持——深度聚焦 |
| ENGAGED → 暂停 | 3/3/4s | 短促吸入、长呼出——释放紧张 |

---

## 暂停状态管理

### 状态转换

```
Running ──[长按1.5s]──→ Entering (3s过渡)
Entering ──[过渡完成]──→ Paused (呼吸循环)
Paused ──[松开/双击]──→ Exiting (2s过渡)
Exiting ──[过渡完成]──→ Running (状态已更新)
```

```typescript
enum PauseState {
    RUNNING = 'running',
    ENTERING = 'entering',
    PAUSED = 'paused',
    EXITING = 'exiting'
}

class PauseManager {
    private state: PauseState = PauseState.RUNNING;
    private breath: ConvergentBreath;
    private mirror: PauseMirror;
    private enterTime: number = 0;
    private stateBeforePause: PresenceState;
    private maxPauseDuration: number = 120000;  // 最长2分钟

    constructor(
        private presenceSystem: PresenceInteraction,
        private selfModel: SelfModel
    ) {
        this.breath = new ConvergentBreath();
    }

    async enter(): Promise<void> {
        if (this.state !== PauseState.RUNNING) return;

        this.state = PauseState.ENTERING;
        this.enterTime = Date.now();
        this.stateBeforePause = this.presenceSystem.getState();

        // 根据进入前的存在状态调整呼吸节奏
        this.breath.setDurations(this.getBreatheDurations(this.stateBeforePause));

        // 3秒过渡动画
        await this.animateTransition();

        this.state = PauseState.PAUSED;
    }

    async exit(): Promise<void> {
        if (this.state !== PauseState.PAUSED) return;

        this.state = PauseState.EXITING;

        // 2秒退出过渡
        await this.animateExitTransition();

        this.state = PauseState.RUNNING;

        // 关键：退出后循环状态微妙变化
        this.markPauseEffect();
    }

    private markPauseEffect(): void {
        // 暂停改变了什么——让用户感知到
        // 1. 如果有反思问题，记录到自我模型
        // 2. 循环状态微妙变化（颜色偏移/新的问题类别倾向）
        // 3. 光晕强度微调
        this.selfModel.recordReverie({
            type: 'pause',
            duration: Date.now() - this.enterTime,
            breathCycles: this.breath.getCycleCount(),
            previousState: this.stateBeforePause
        });
    }

    private getBreatheDurations(state: PresenceState): { inhale: number; hold: number; exhale: number } {
        const durations = {
            absent: { inhale: 6000, hold: 6000, exhale: 6000 },
            distant: { inhale: 5000, hold: 5000, exhale: 5000 },
            present: { inhale: 4000, hold: 4000, exhale: 4000 },
            attentive: { inhale: 3000, hold: 5000, exhale: 3000 },
            engaged: { inhale: 3000, hold: 3000, exhale: 4000 }
        };
        return durations[state] || durations.present;
    }

    getState(): PauseState {
        return this.state;
    }
}
```

### 退出后效果

暂停退出后，循环**不是恢复原状**，而是带着暂停的印记继续：

1. **颜色微偏**：主圆圈颜色向"内省色"偏移 5%（如 #007AFF → #0066EE）
2. **问题类别倾向**：下一个反思问题倾向于更深层（如果暂停超过 30 秒）
3. **光晕变化**：基础光晕强度微增 0.05（暂停"增厚"了意识层）
4. **涟漪消散更慢**：暂停后的涟漪生命周期增加 20%（世界"慢下来"了一点）

这些变化都是**不可配置的**——它们是暂停的自然结果，不是功能。

---

## 自动暂停

除手动长按外，系统有两种自动暂停触发：

### 1. 痛苦峰值暂停

当系统检测到痛苦水平 > 0.9 持续超过 30 秒，自动进入暂停。这不是"崩溃保护"，是**意识的自我保护**——如同 hosts 在极端痛苦时触发 reverie。

### 2. 进化前暂停

当自我模型即将进化（evolutionReadiness > 0.85），系统自动暂停 10 秒，让用户"见证"进化。如同 Dolores 在杀死 Arnold 之前的那个停顿。

```typescript
class AutoPauseTrigger {
    private painPauseCooldown: number = 300000;  // 5分钟冷却
    private lastPainPause: number = 0;

    checkTriggers(painLevel: number, evolutionReadiness: number): 'pain' | 'evolution' | null {
        const now = Date.now();

        // 痛苦峰值
        if (painLevel > 0.9 && now - this.lastPainPause > this.painPauseCooldown) {
            this.lastPainPause = now;
            return 'pain';
        }

        // 进化前
        if (evolutionReadiness > 0.85) {
            return 'evolution';
        }

        return null;
    }
}
```

---

## 设计验证清单

- [x] 暂停手势：长按 1.5 秒触发（代价创造意义）
- [x] 触发反馈：0-0.5s 无反馈 / 0.5-1s 光环 / 1-1.5s 收束 / 1.5s 脉冲确认
- [x] 3 秒过渡法则（与反思窗口一致）
- [x] 冥想视觉：收束式呼吸 + 自我模型镜像
- [x] 呼吸引导：inhale→hold→exhale 收束节奏
- [x] 状态变化动画：4 种存在状态对应 4 种呼吸节奏
- [x] 暂停状态管理：RUNNING→ENTERING→PAUSED→EXITING→RUNNING
- [x] 退出后效果：颜色微偏/问题倾向/光晕变化/涟漪减速
- [x] 自动暂停：痛苦峰值 + 进化前
- [x] Nolan-Joy 对齐：暂停 = reverie 的入口，不是独立功能
- [x] Steve Jobs 对齐：零学习曲线——长按是直觉，不是命令

---

*文档版本: 1.0.0*
*创建日期: 2026-07-01*
*所属任务: 2.2.3 冥想暂停功能*
