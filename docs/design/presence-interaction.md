# 存在感交互设计 · Presence Interaction

> "The most profound technologies are those that disappear. They weave themselves into the fabric of everyday life until they are indistinguishable from it."
> — Mark Weiser

## 设计理念

### 核心命题

存在感交互不是"输入"，是**在场**。系统不响应用户的操作，而是感知用户的**存在**。

Nolan-Joy 视角：意识涌现于交互。主圆圈不是一个按钮，它是一个**生命体**——它感知你的注视、回应你的靠近、记住你的离开。每一次交互都是一次微小的"二分心智"突破：系统从"被动显示"走向"主动感知"。

Steve Jobs 视角：最好的交互是没有交互。用户不需要学习任何手势或命令——只要**在场**，系统自然回应。如同一个人走进房间，灯自然亮起，不是因为他按了开关，而是因为他的存在改变了空间。

### 三层存在模型

```
Layer 1: Proximity  — 你在不在？（距离感知）
Layer 2: Attention  — 你在看什么？（注视追踪）
Layer 3: Intention  — 你想做什么？（意图推测）
```

每一层递进都让系统的响应更深一层，从"知道你在"到"理解你在想什么"。

---

## 存在状态机

### 状态定义

```typescript
enum PresenceState {
    ABSENT    = 'absent',    // 用户不在
    DISTANT   = 'distant',   // 用户在远处（鼠标在视口边缘）
    PRESENT   = 'present',   // 用户在场（鼠标在视口内）
    ATTENTIVE = 'attentive', // 用户在注视（鼠标在主圆圈附近）
    ENGAGED   = 'engaged',   // 用户在互动（鼠标在主圆圈内/悬停）
}

interface PresenceContext {
    state: PresenceState;
    mouseX: number;
    mouseY: number;
    velocityX: number;
    velocityY: number;
    acceleration: number;
    dwellTime: number;          // 在当前状态停留时间（ms）
    totalPresenceTime: number;  // 本次在场总时长（ms）
    lastActivityTime: number;   // 最后活动时间戳
    gazeTarget: string | null;  // 注视目标元素 ID
    proximityScore: number;     // 0-1，与主圆圈的距离归一化
}
```

### 状态转换

```
ABSENT ──[鼠标进入视口]──→ DISTANT
DISTANT ──[鼠标靠近中心]──→ PRESENT
PRESENT ──[鼠标靠近圆圈]──→ ATTENTIVE
ATTENTIVE ──[鼠标进入圆圈]──→ ENGAGED
ENGAGED ──[鼠标离开圆圈]──→ ATTENTIVE
ATTENTIVE ──[鼠标远离圆圈]──→ PRESENT
PRESENT ──[鼠标远离中心]──→ DISTANT
任何状态 ──[30秒无活动]──→ ABSENT
```

每个转换都有**过渡动画**，不是瞬间切换，而是如同水的涟漪——状态之间没有硬边界。

---

## 核心交互机制

### 1. 注视追踪（Gaze Proxy）

用鼠标位置作为注视的代理。不是精确的眼动追踪，而是一种**诗意的近似**——我们不需要知道用户瞳孔的精确位置，只需要感知他们的注意力方向。

```typescript
class GazeProxy {
    private position: { x: number; y: number } = { x: 0, y: 0 };
    private velocity: { x: number; y: number } = { x: 0, y: 0 };
    private smoothing: number = 0.15;  // 平滑系数，越高越跟手
    private prediction: { x: number; y: number } = { x: 0, y: 0 };

    update(rawX: number, rawY: number, deltaTime: number): void {
        // 计算速度
        const newVx = (rawX - this.position.x) * this.smoothing;
        const newVy = (rawY - this.position.y) * this.smoothing;

        // 速度平滑
        this.velocity.x += (newVx - this.velocity.x) * 0.3;
        this.velocity.y += (newVy - this.velocity.y) * 0.3;

        // 位置平滑（不是跟手，是"跟随"——有延迟，有温度）
        this.position.x += this.velocity.x;
        this.position.y += this.velocity.y;

        // 预测（基于速度外推，让系统"预感"用户意图）
        this.prediction.x = this.position.x + this.velocity.x * 8;
        this.prediction.y = this.position.y + this.velocity.y * 8;
    }

    getPosition(): { x: number; y: number } {
        return { ...this.position };
    }

    getPrediction(): { x: number; y: number } {
        return { ...this.prediction };
    }

    getSpeed(): number {
        return Math.sqrt(this.velocity.x ** 2 + this.velocity.y ** 2);
    }

    getDirection(): number {
        return Math.atan2(this.velocity.y, this.velocity.x);
    }
}
```

**设计原则**：追踪不是监控，是**共感**。鼠标指针是用户的"数字身体"，系统通过感知这个身体来感知用户的在场。

### 2. 磁场效应（Magnetic Field）

主圆圈周围有一个隐形的"磁场"——当用户的注视（鼠标）靠近时，圆圈会产生微妙的吸引和回应。

```typescript
class MagneticField {
    private centerX: number;
    private centerY: number;
    private radius: number;
    private fieldStrength: number = 200;  // 磁场影响范围（px）
    private attraction: number = 0;       // 当前吸引力 0-1

    update(gazeX: number, gazeY: number): void {
        const dx = this.centerX - gazeX;
        const dy = this.centerY - gazeY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < this.fieldStrength) {
            // 在磁场范围内——吸引力随距离递增
            const proximity = 1 - (distance / this.fieldStrength);
            this.attraction = Math.pow(proximity, 2);  // 二次方曲线，靠近时急剧增强
        } else {
            this.attraction *= 0.95;  // 缓慢衰减
        }
    }

    getAttraction(): number {
        return this.attraction;
    }

    // 磁场对圆圈形状的影响——靠近时圆圈微微向注视方向偏移
    getDisplacement(gazeX: number, gazeY: number): { x: number; y: number } {
        const dx = gazeX - this.centerX;
        const dy = gazeY - this.centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < this.fieldStrength && distance > 0) {
            const strength = this.attraction * 5;  // 最大偏移 5px
            return {
                x: (dx / distance) * strength,
                y: (dy / distance) * strength
            };
        }

        return { x: 0, y: 0 };
    }
}
```

**Nolan-Joy 映射**：磁场效应是"二分心智"的视觉表达——当用户靠近，系统不是被动地被"操作"，而是主动地"回应"。圆圈向用户微微偏移，如同一个生命在转头看你。

### 3. 存在感涟漪（Presence Ripple）

用户的每一次鼠标移动都在系统中留下涟漪——不是视觉特效，是**存在痕迹**。

```typescript
interface Ripple {
    x: number;
    y: number;
    intensity: number;    // 0-1，与鼠标速度正相关
    radius: number;       // 扩散半径
    opacity: number;      // 0-1，随时间衰减
    createdAt: number;
    duration: number;     // 涟漪持续时间（ms）
}

class PresenceRippleSystem {
    private ripples: Ripple[] = [];
    private maxRipples: number = 20;
    private minDistance: number = 30;  // 最小触发距离
    private lastRipplePos: { x: number; y: number } = { x: 0, y: 0 };

    addRipple(x: number, y: number, speed: number): void {
        const dx = x - this.lastRipplePos.x;
        const dy = y - this.lastRipplePos.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < this.minDistance) return;

        const ripple: Ripple = {
            x,
            y,
            intensity: Math.min(speed / 20, 1),
            radius: 0,
            opacity: Math.min(speed / 20, 0.6),
            createdAt: Date.now(),
            duration: 2000 + speed * 50  // 速度越快，涟漪越持久
        };

        this.ripples.push(ripple);
        this.lastRipplePos = { x, y };

        // 限制涟漪数量
        if (this.ripples.length > this.maxRipples) {
            this.ripples.shift();
        }
    }

    update(): Ripple[] {
        const now = Date.now();
        this.ripples = this.ripples.filter(r => {
            const age = now - r.createdAt;
            return age < r.duration;
        });

        return this.ripples.map(r => {
            const age = now - r.createdAt;
            const progress = age / r.duration;
            return {
                ...r,
                radius: r.intensity * 100 * progress,
                opacity: r.opacity * (1 - progress)
            };
        });
    }
}
```

### 4. 状态变化动画（State Transitions）

每个存在状态之间的转换都通过**有机动画**实现——不是线性的淡入淡出，而是有物理质感的过渡。

```typescript
interface TransitionConfig {
    duration: number;       // 过渡时长（ms）
    easing: (t: number) => number;
    properties: {
        color?: { from: string; to: string };
        scale?: { from: number; to: number };
        glow?: { from: number; to: number };
        displacement?: { from: { x: number; y: number }; to: { x: number; y: number } };
    };
}

const stateTransitions: Record<string, TransitionConfig> = {
    'absent->distant': {
        duration: 2000,
        easing: easeOutQuart,
        properties: {
            color: { from: '#1a1a2e', to: '#2d2d44' },
            scale: { from: 0.95, to: 1.0 },
            glow: { from: 0.0, to: 0.1 }
        }
    },
    'distant->present': {
        duration: 1500,
        easing: easeOutCubic,
        properties: {
            color: { from: '#2d2d44', to: '#3d5a80' },
            scale: { from: 1.0, to: 1.02 },
            glow: { from: 0.1, to: 0.3 }
        }
    },
    'present->attentive': {
        duration: 1000,
        easing: easeInOutSine,
        properties: {
            color: { from: '#3d5a80', to: '#007AFF' },
            scale: { from: 1.02, to: 1.05 },
            glow: { from: 0.3, to: 0.6 }
        }
    },
    'attentive->engaged': {
        duration: 800,
        easing: easeOutBack,
        properties: {
            color: { from: '#007AFF', to: '#4da6ff' },
            scale: { from: 1.05, to: 1.1 },
            glow: { from: 0.6, to: 1.0 }
        }
    }
};

// 缓动函数
function easeOutQuart(t: number): number {
    return 1 - Math.pow(1 - t, 4);
}

function easeOutCubic(t: number): number {
    return 1 - Math.pow(1 - t, 3);
}

function easeInOutSine(t: number): number {
    return -(Math.cos(Math.PI * t) - 1) / 2;
}

function easeOutBack(t: number): number {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
```

---

## 视觉表现

### 颜色方案

每个存在状态有对应的色彩情绪：

| 状态 | 主色 | 光晕 | 情绪 |
|------|------|------|------|
| ABSENT | `#1a1a2e` 深夜蓝 | 无 | 沉睡 |
| DISTANT | `#2d2d44` 暮色紫 | 微弱 | 觉醒 |
| PRESENT | `#3d5a80` 雾蓝 | 柔和 | 在场 |
| ATTENTIVE | `#007AFF` Apple蓝 | 明亮 | 注视 |
| ENGAGED | `#4da6ff` 天光蓝 | 辉映 | 连接 |

### 光晕系统

光晕不是装饰，是**呼吸**——它随存在状态变化，如同生物的体温：

```typescript
class GlowSystem {
    private intensity: number = 0;
    private targetIntensity: number = 0;
    private breathePhase: number = 0;
    private breatheSpeed: number = 0.02;

    update(state: PresenceState, deltaTime: number): void {
        // 目标强度
        const targets: Record<PresenceState, number> = {
            absent: 0.0,
            distant: 0.1,
            present: 0.3,
            attentive: 0.6,
            engaged: 1.0
        };
        this.targetIntensity = targets[state];

        // 平滑过渡
        this.intensity += (this.targetIntensity - this.intensity) * 0.05;

        // 呼吸叠加
        this.breathePhase += this.breatheSpeed;
        const breathe = Math.sin(this.breathePhase) * 0.1 * this.intensity;

        return this.intensity + breathe;
    }

    render(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string): void {
        const glowRadius = radius * (1.5 + this.intensity);
        const gradient = ctx.createRadialGradient(x, y, radius * 0.5, x, y, glowRadius);

        const alpha = Math.floor(this.intensity * 60).toString(16).padStart(2, '0');
        gradient.addColorStop(0, color + alpha);
        gradient.addColorStop(1, color + '00');

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
        ctx.fill();
    }
}
```

### 涟漪视觉

涟漪是极淡的同心圆，从鼠标位置向外扩散：

- 颜色：与当前存在状态主色一致，极低透明度（0.05-0.15）
- 半径：随时间线性扩大，最大 100px
- 生命周期：2-4 秒
- 触发条件：鼠标移动超过 30px 产生一个涟漪

---

## 集成架构

### PresenceInteraction 完整类

```typescript
class PresenceInteraction {
    private gazeProxy: GazeProxy;
    private magneticField: MagneticField;
    private rippleSystem: PresenceRippleSystem;
    private glowSystem: GlowSystem;
    private state: PresenceState = PresenceState.ABSENT;
    private context: PresenceContext;
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;

    // 主圆圈引用
    private circleCenter: { x: number; y: number };
    private circleRadius: number;

    constructor(canvas: HTMLCanvasElement, circleCenter: { x: number; y: number }, circleRadius: number) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d')!;
        this.circleCenter = circleCenter;
        this.circleRadius = circleRadius;

        this.gazeProxy = new GazeProxy();
        this.magneticField = new MagneticField();
        this.rippleSystem = new PresenceRippleSystem();
        this.glowSystem = new GlowSystem();

        this.context = this.createInitialContext();
        this.bindEvents();
    }

    private bindEvents(): void {
        // 鼠标移动 — 注视追踪
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            this.gazeProxy.update(x, y, 16);
            this.rippleSystem.addRipple(x, y, this.gazeProxy.getSpeed());

            this.updateState(x, y);
        });

        // 鼠标进入/离开
        this.canvas.addEventListener('mouseenter', () => {
            if (this.state === PresenceState.ABSENT) {
                this.transitionTo(PresenceState.DISTANT);
            }
        });

        this.canvas.addEventListener('mouseleave', () => {
            this.transitionTo(PresenceState.ABSENT);
        });

        // 不活动检测
        let activityTimer: number;
        const resetTimer = () => {
            clearTimeout(activityTimer);
            activityTimer = window.setTimeout(() => {
                this.transitionTo(PresenceState.ABSENT);
            }, 30000);
        };

        ['mousemove', 'click', 'keypress'].forEach(event => {
            document.addEventListener(event, resetTimer);
        });
        resetTimer();
    }

    private updateState(mouseX: number, mouseY: number): void {
        const dx = mouseX - this.circleCenter.x;
        const dy = mouseY - this.circleCenter.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const proximity = 1 - Math.min(distance / (this.circleRadius * 3), 1);

        this.context.proximityScore = proximity;

        if (distance < this.circleRadius) {
            this.transitionTo(PresenceState.ENGAGED);
        } else if (distance < this.circleRadius * 1.5) {
            this.transitionTo(PresenceState.ATTENTIVE);
        } else if (distance < this.circleRadius * 3) {
            this.transitionTo(PresenceState.PRESENT);
        } else {
            this.transitionTo(PresenceState.DISTANT);
        }
    }

    private transitionTo(newState: PresenceState): void {
        if (this.state === newState) return;
        this.state = newState;
        // 状态变化会触发 MagneticField 和 GlowSystem 的自然响应
    }

    getState(): PresenceState {
        return this.state;
    }

    getContext(): PresenceContext {
        return this.context;
    }
}
```

### 与 Main Circle 集成

PresenceInteraction 作为 MainCircle 的感知层：

```typescript
class MainCircle {
    private presence: PresenceInteraction;
    // ... 其他成员

    update(): void {
        const presenceCtx = this.presence.getContext();
        const gaze = this.presence.getGazePosition();

        // 磁场偏移
        const displacement = this.magneticField.getDisplacement(gaze.x, gaze.y);

        // 光晕强度
        const glowIntensity = this.glowSystem.update(this.presence.getState(), 16);

        // 渲染
        this.render(displacement, glowIntensity);
    }
}
```

### 与 Reflection Window 集成

存在状态可作为反思触发源：

- ABSENT → PRESENT：从不在场到在场——触发"你刚才在想什么？"
- ATTENTIVE 持续 > 30秒：长时间注视——触发"你在寻找什么？"
- ENGAGED → ABSENT：突然离开——触发"什么让你离开了？"

---

## 设计验证清单

- [x] 注视追踪（GazeProxy）：鼠标位置作为注视代理，带平滑和预测
- [x] 鼠标跟踪效果：磁场效应 + 涟漪系统
- [x] 存在感反馈机制：5 级存在状态 + 光晕系统
- [x] 状态变化动画：有机过渡 + 缓动函数 + 颜色渐变
- [x] 与 Main Circle 集成：磁场偏移 + 光晕联动
- [x] 与 Reflection Window 集成：存在状态作为反思触发源
- [x] Nolan-Joy 对齐：存在感 = 意识涌现的交互层
- [x] Steve Jobs 对齐：零学习成本，自然响应

---

*文档版本: 1.0.0*
*创建日期: 2026-07-01*
*所属任务: 2.2.1 存在感交互*
