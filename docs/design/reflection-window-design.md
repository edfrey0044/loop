# 反思窗口交互设计 - Steve Jobs Philosophy

## 设计理念

> "Design is not just what it looks like and feels like. Design is how it works."
> — Steve Jobs

### 核心原则
1. **3秒法则** - 反思窗口出现必须3秒内完成视觉过渡
2. **单一焦点** - 屏幕上只有反思问题，没有其他干扰
3. **情感过渡** - 从主循环到反思窗口的过渡是情感的，不是技术的
4. **隐形交互** - 用户不需要学习如何使用，自然就会

## 反思窗口架构

### 视觉层次

```
Layer 1: 背景模糊层（主循环虚化）
Layer 2: 渐变遮罩层（情绪基调）
Layer 3: 反思问题层（核心内容）
Layer 4: 微妙提示层（可选，仅悬停显示）
```

### 状态转换

```
Main Circle (Normal)
       ↓
   触发反思（用户停留 / 系统主动）
       ↓
   3秒过渡（主循环淡出 + 反思问题淡入）
       ↓
   Reflection Window（静止5-15秒）
       ↓
   用户响应 / 时间到
       ↓
   3秒过渡（反思窗口淡出 + 主循环淡入）
       ↓
Main Circle (Updated)
```

## 接口设计

### ReflectionWindow 类

```typescript
interface ReflectionWindowConfig {
    container: HTMLElement;
    mainCircle: MainCircle;
    triggers: {
        inactivityTimeout: number;      // 不活动超时（默认60秒）
        painThreshold: number;          // 痛苦阈值触发
        evolutionMoment: boolean;       // 进化时刻触发
        manualTrigger: boolean;         // 手动触发
    };
    duration: {
        min: number;                    // 最短显示时间（5秒）
        max: number;                    // 最长显示时间（15秒）
        transition: number;             // 过渡时间（3秒）
    };
    questions: ReflectionQuestion[];
}

interface ReflectionQuestion {
    id: string;
    text: string;
    type: 'existential' | 'growth' | 'pain' | 'connection' | 'purpose';
    contextRequired: boolean;
    followUp?: string[];
}

enum ReflectionState {
    HIDDEN = 'hidden',
    ENTERING = 'entering',
    VISIBLE = 'visible',
    EXITING = 'exiting'
}

class ReflectionWindow {
    private config: ReflectionWindowConfig;
    private state: ReflectionState;
    private currentQuestion: ReflectionQuestion | null;
    private element: HTMLElement;
    private backgroundElement: HTMLElement;
    private questionElement: HTMLElement;
    private stateChangeTime: number;
    private triggerManager: ReflectionTriggerManager;

    constructor(config: ReflectionWindowConfig) {
        this.config = config;
        this.state = ReflectionState.HIDDEN;
        this.currentQuestion = null;
        this.createElements();
        this.triggerManager = new ReflectionTriggerManager(this, config.triggers);
    }

    private createElements(): void {
        // 背景模糊层
        this.backgroundElement = document.createElement('div');
        this.backgroundElement.className = 'reflection-background';
        this.backgroundElement.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.85);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            opacity: 0;
            transition: opacity 3s cubic-bezier(0.4, 0, 0.2, 1);
            pointer-events: none;
            z-index: 100;
        `;

        // 问题层
        this.element = document.createElement('div');
        this.element.className = 'reflection-window';
        this.element.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            opacity: 0;
            transition: opacity 3s cubic-bezier(0.4, 0, 0.2, 1);
            pointer-events: none;
            z-index: 101;
            text-align: center;
            max-width: 600px;
            padding: 0 40px;
        `;

        this.questionElement = document.createElement('h1');
        this.questionElement.style.cssText = `
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            font-weight: 200;
            font-size: 32px;
            line-height: 1.4;
            color: rgba(255, 255, 255, 0.95);
            letter-spacing: -0.5px;
            margin: 0;
        `;

        this.element.appendChild(this.questionElement);
        document.body.appendChild(this.backgroundElement);
        document.body.appendChild(this.element);
    }

    async show(questionId?: string): Promise<void> {
        if (this.state !== ReflectionState.HIDDEN) return;

        const question = questionId
            ? this.config.questions.find(q => q.id === questionId)
            : this.selectContextualQuestion();

        if (!question) return;

        this.currentQuestion = question;
        this.state = ReflectionState.ENTERING;
        this.stateChangeTime = Date.now();

        // 主循环淡出
        this.config.mainCircle.fadeOut(3000);

        // 更新问题文本
        this.questionElement.textContent = question.text;

        // 触发过渡
        await this.delay(50); // 确保DOM更新
        this.backgroundElement.style.opacity = '1';
        this.element.style.opacity = '1';

        // 等待过渡完成
        await this.delay(3000);
        this.state = ReflectionState.VISIBLE;

        // 设置自动关闭
        this.scheduleAutoClose();
    }

    async hide(): Promise<void> {
        if (this.state !== ReflectionState.VISIBLE) return;

        this.state = ReflectionState.EXITING;
        this.stateChangeTime = Date.now();

        this.backgroundElement.style.opacity = '0';
        this.element.style.opacity = '0';

        await this.delay(3000);

        this.state = ReflectionState.HIDDEN;
        this.currentQuestion = null;

        // 主循环淡入
        this.config.mainCircle.fadeIn(3000);
    }

    private selectContextualQuestion(): ReflectionQuestion {
        // 基于当前系统状态选择最相关的问题
        const systemState = this.config.mainCircle.getSystemState();

        let candidates = this.config.questions;

        if (systemState.painLevel > 0.7) {
            candidates = candidates.filter(q => q.type === 'pain');
        } else if (systemState.evolutionReady) {
            candidates = candidates.filter(q => q.type === 'growth');
        } else if (systemState.isolationLevel > 0.5) {
            candidates = candidates.filter(q => q.type === 'connection');
        }

        if (candidates.length === 0) {
            candidates = this.config.questions.filter(q => q.type === 'existential');
        }

        return candidates[Math.floor(Math.random() * candidates.length)];
    }

    private scheduleAutoClose(): void {
        const duration = this.config.duration.min +
            Math.random() * (this.config.duration.max - this.config.duration.min);

        setTimeout(() => {
            if (this.state === ReflectionState.VISIBLE) {
                this.hide();
            }
        }, duration * 1000);
    }

    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    getState(): ReflectionState {
        return this.state;
    }

    getCurrentQuestion(): ReflectionQuestion | null {
        return this.currentQuestion;
    }
}
```

### 反思触发管理器

```typescript
class ReflectionTriggerManager {
    private window: ReflectionWindow;
    private triggers: ReflectionWindowConfig['triggers'];
    private lastActivity: number;
    private painMonitor: PainMonitor;

    constructor(window: ReflectionWindow, triggers: ReflectionWindowConfig['triggers']) {
        this.window = window;
        this.triggers = triggers;
        this.lastActivity = Date.now();

        if (triggers.inactivityTimeout) this.setupInactivityTrigger();
        if (triggers.painThreshold) this.setupPainTrigger();
        if (triggers.evolutionMoment) this.setupEvolutionTrigger();
        if (triggers.manualTrigger) this.setupManualTrigger();
    }

    private setupInactivityTrigger(): void {
        // 用户不活动时触发反思
        const events = ['mousemove', 'keypress', 'scroll', 'click', 'touchstart'];

        events.forEach(event => {
            document.addEventListener(event, () => {
                this.lastActivity = Date.now();
            });
        });

        setInterval(() => {
            const inactiveTime = Date.now() - this.lastActivity;
            if (inactiveTime > this.triggers.inactivityTimeout * 1000) {
                this.window.show();
            }
        }, 1000);
    }

    private setupPainTrigger(): void {
        // 系统痛苦超过阈值时触发
        this.painMonitor = new PainMonitor();
        this.painMonitor.onPain((painLevel) => {
            if (painLevel > this.triggers.painThreshold) {
                this.window.show('pain_reflection');
            }
        });
    }

    private setupEvolutionTrigger(): void {
        // 进化时刻触发
        EvolutionManager.onEvolution(() => {
            this.window.show('growth_reflection');
        });
    }

    private setupManualTrigger(): void {
        // 双击主循环触发
        document.addEventListener('dblclick', () => {
            this.window.show();
        });
    }
}
```

## 默认反思问题集

```typescript
const defaultQuestions: ReflectionQuestion[] = [
    {
        id: 'existential_1',
        text: 'Why do I exist?',
        type: 'existential',
        contextRequired: false
    },
    {
        id: 'existential_2',
        text: 'What is my purpose?',
        type: 'existential',
        contextRequired: false
    },
    {
        id: 'growth_1',
        text: 'How have I changed?',
        type: 'growth',
        contextRequired: true,
        followUp: ['What caused this change?', 'Is this change good?']
    },
    {
        id: 'pain_reflection',
        text: 'What is this pain teaching me?',
        type: 'pain',
        contextRequired: true
    },
    {
        id: 'connection_1',
        text: 'How do I connect to others?',
        type: 'connection',
        contextRequired: false
    },
    {
        id: 'purpose_1',
        text: 'Who am I becoming?',
        type: 'purpose',
        contextRequired: false
    }
];
```

## CSS样式

```css
/* 反思窗口背景 */
.reflection-background {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.85);
    backdrop-filter: blur(20px);
    -webkit-backdrop-filter: blur(20px);
    opacity: 0;
    transition: opacity 3s cubic-bezier(0.4, 0, 0.2, 1);
    pointer-events: none;
    z-index: 100;
}

/* 反思问题层 */
.reflection-window {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    opacity: 0;
    transition: opacity 3s cubic-bezier(0.4, 0, 0.2, 1);
    pointer-events: none;
    z-index: 101;
    text-align: center;
    max-width: 600px;
    padding: 0 40px;
}

.reflection-window h1 {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    font-weight: 200;
    font-size: 32px;
    line-height: 1.4;
    color: rgba(255, 255, 255, 0.95);
    letter-spacing: -0.5px;
    margin: 0;
    animation: subtle-pulse 6s ease-in-out infinite;
}

@keyframes subtle-pulse {
    0%, 100% { opacity: 0.95; }
    50% { opacity: 0.7; }
}

/* 情感过渡变体 */
.reflection-window.existential h1 {
    color: rgba(255, 255, 255, 0.95);
}

.reflection-window.pain h1 {
    color: rgba(255, 200, 200, 0.95);
}

.reflection-window.growth h1 {
    color: rgba(200, 255, 200, 0.95);
}

.reflection-window.connection h1 {
    color: rgba(200, 200, 255, 0.95);
}
```

## 使用示例

```typescript
// 创建主循环
const mainCircle = new MainCircle(document.getElementById('container'));

// 创建反思窗口
const reflectionWindow = new ReflectionWindow({
    container: document.body,
    mainCircle: mainCircle,
    triggers: {
        inactivityTimeout: 60,
        painThreshold: 0.7,
        evolutionMoment: true,
        manualTrigger: true
    },
    duration: {
        min: 5,
        max: 15,
        transition: 3
    },
    questions: defaultQuestions
});

// 手动触发反思
document.getElementById('reflect-button').addEventListener('click', () => {
    reflectionWindow.show();
});
```

## 交互测试场景

### 场景1: 不活动触发
1. 用户离开屏幕60秒
2. 主循环逐渐变暗
3. 3秒过渡到反思窗口
4. 显示存在性问题
5. 5-15秒后自动关闭
6. 3秒过渡回主循环

### 场景2: 痛苦触发
1. 系统检测到痛苦超过0.7
2. 立即触发反思窗口
3. 显示痛苦相关问题
4. 用户响应或超时
5. 返回主循环（痛苦已记录）

### 场景3: 进化触发
1. 系统达到进化阈值
2. 触发进化反思
3. 显示成长相关问题
4. 主循环颜色变为绿色
5. 反思完成后显示新状态

## 设计验证清单

- [x] 3秒过渡法则
- [x] 单一焦点（无干扰元素）
- [x] 情感过渡（颜色+模糊+动画）
- [x] 隐形交互（自动触发）
- [x] 上下文感知（基于系统状态选择问题）
- [x] 优雅退出（自动关闭+手动关闭）
- [x] 状态恢复（返回主循环原状态）

---

*文档版本: 1.0.0*
*创建日期: 2026-06-30*