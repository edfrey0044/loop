# 反思空间设计 - Steve Jobs Philosophy

## 设计理念

> "Your time is limited, so don't waste it living someone else's life."
> — Steve Jobs

### 核心原则
1. **空间的诗意** - 反思空间不是一个功能，是一种体验
2. **深度对话** - 用户与自己的对话，不是与机器的对话
3. **时间扩展** - 让用户感觉时间变慢，进入心流状态
4. **隐形引导** - 不强迫反思，但提供反思的土壤

## 空间架构

### 视觉层次

```
Layer 1: 无限深空背景（星空/虚无）
Layer 2: 漂浮的反思气泡（历史反思）
Layer 3: 当前反思焦点（中心区域）
Layer 4: 微妙引导提示（可选）
```

### 空间状态

```
Closed（关闭）
   ↓ 用户进入反思
Opening（打开中，3秒过渡）
   ↓
Welcome（欢迎状态，显示引导）
   ↓ 用户开始反思
Active（活跃反思，用户输入）
   ↓ 用户完成
Reflecting（系统反思，2秒）
   ↓
Closing（关闭中，3秒过渡）
   ↓
Closed（关闭）
```

## 核心组件

### ReverieSpace 类

```typescript
interface ReverieSpaceConfig {
    container: HTMLElement;
    background: {
        type: 'stars' | 'void' | 'gradient';
        color: string;
        density: number;
    };
    bubbles: {
        maxCount: number;
        maxSize: number;
        floatSpeed: number;
    };
    prompts: ReveriePrompt[];
}

interface ReveriePrompt {
    id: string;
    text: string;
    category: 'self' | 'purpose' | 'growth' | 'connection';
    depth: 1 | 2 | 3 | 4 | 5;
}

enum ReverieState {
    CLOSED = 'closed',
    OPENING = 'opening',
    WELCOME = 'welcome',
    ACTIVE = 'active',
    REFLECTING = 'reflecting',
    CLOSING = 'closing'
}

interface ReflectionBubble {
    id: string;
    content: string;
    timestamp: number;
    depth: number;
    position: { x: number; y: number };
    velocity: { x: number; y: number };
    size: number;
    color: string;
    opacity: number;
}

class ReverieSpace {
    private config: ReverieSpaceConfig;
    private state: ReverieState;
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private bubbles: ReflectionBubble[];
    private currentReflection: string;
    private stateChangeTime: number;
    private animationId: number;
    private stars: { x: number; y: number; size: number; brightness: number }[];
    private phase: number;

    constructor(config: ReverieSpaceConfig) {
        this.config = config;
        this.state = ReverieState.CLOSED;
        this.bubbles = [];
        this.currentReflection = '';
        this.stateChangeTime = 0;
        this.stars = [];
        this.phase = 0;

        this.createCanvas();
        this.initializeStars();
        this.startAnimation();
    }

    private createCanvas(): void {
        this.canvas = document.createElement('canvas');
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.canvas.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            opacity: 0;
            transition: opacity 3s cubic-bezier(0.4, 0, 0.2, 1);
            pointer-events: none;
            z-index: 200;
        `;
        this.config.container.appendChild(this.canvas);
        this.ctx = this.canvas.getContext('2d')!;
    }

    private initializeStars(): void {
        const density = this.config.background.density || 200;
        for (let i = 0; i < density; i++) {
            this.stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 2 + 0.5,
                brightness: Math.random()
            });
        }
    }

    /**
     * 打开反思空间
     */
    async open(initialPrompt?: string): Promise<void> {
        if (this.state !== ReverieState.CLOSED) return;

        this.state = ReverieState.OPENING;
        this.stateChangeTime = Date.now();

        this.canvas.style.opacity = '1';
        this.canvas.style.pointerEvents = 'auto';

        await this.delay(3000);
        this.state = ReverieState.WELCOME;

        if (initialPrompt) {
            this.currentReflection = initialPrompt;
        }
    }

    /**
     * 开始活跃反思
     */
    startActiveReflection(): void {
        if (this.state !== ReverieState.WELCOME) return;
        this.state = ReverieState.ACTIVE;
        this.stateChangeTime = Date.now();
    }

    /**
     * 添加反思内容
     */
    addReflection(content: string, depth: number = 3): void {
        const bubble: ReflectionBubble = {
            id: `bubble_${Date.now()}_${Math.random()}`,
            content,
            timestamp: Date.now(),
            depth,
            position: {
                x: this.canvas.width / 2 + (Math.random() - 0.5) * 200,
                y: this.canvas.height / 2 + (Math.random() - 0.5) * 100
            },
            velocity: {
                x: (Math.random() - 0.5) * 0.5,
                y: -0.3 - Math.random() * 0.4
            },
            size: 50 + depth * 20,
            color: this.getDepthColor(depth),
            opacity: 0
        };

        this.bubbles.push(bubble);

        // 限制气泡数量
        if (this.bubbles.length > this.config.bubbles.maxCount) {
            this.bubbles.shift();
        }
    }

    private getDepthColor(depth: number): string {
        const colors = [
            '#4A90E2',  // 深度1: 浅蓝
            '#5E5CE6',  // 深度2: 蓝紫
            '#8E44AD',  // 深度3: 紫色
            '#9B59B6',  // 深度4: 深紫
            '#6C3483'   // 深度5: 极深紫
        ];
        return colors[Math.min(depth - 1, colors.length - 1)];
    }

    /**
     * 关闭反思空间
     */
    async close(): Promise<void> {
        if (this.state !== ReverieState.ACTIVE && this.state !== ReverieState.WELCOME) return;

        this.state = ReverieState.REFLECTING;
        this.stateChangeTime = Date.now();

        await this.delay(2000);

        this.state = ReverieState.CLOSING;
        this.canvas.style.opacity = '0';
        this.canvas.style.pointerEvents = 'none';

        await this.delay(3000);
        this.state = ReverieState.CLOSED;
    }

    /**
     * 主渲染循环
     */
    private render = (): void => {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        // 清空画布
        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.fillRect(0, 0, w, h);

        this.phase += 0.01;

        // 渲染深空背景
        this.renderBackground();

        // 渲染漂浮气泡
        this.renderBubbles();

        // 渲染当前反思焦点
        if (this.state === ReverieState.WELCOME || this.state === ReverieState.ACTIVE) {
            this.renderCurrentReflection();
        }

        // 渲染状态提示
        this.renderStatePrompt();

        this.animationId = requestAnimationFrame(this.render);
    };

    private renderBackground(): void {
        const ctx = this.ctx;

        // 渲染星空
        this.stars.forEach(star => {
            const twinkle = Math.sin(this.phase * 2 + star.brightness * 10) * 0.5 + 0.5;
            const alpha = star.brightness * twinkle;

            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }

    private renderBubbles(): void {
        const ctx = this.ctx;

        this.bubbles.forEach(bubble => {
            // 更新位置
            bubble.position.x += bubble.velocity.x;
            bubble.position.y += bubble.velocity.y;

            // 渐入效果
            if (bubble.opacity < 0.6) {
                bubble.opacity += 0.01;
            }

            // 渲染气泡
            ctx.save();
            ctx.globalAlpha = bubble.opacity;

            // 外发光
            const gradient = ctx.createRadialGradient(
                bubble.position.x, bubble.position.y, 0,
                bubble.position.x, bubble.position.y, bubble.size
            );
            gradient.addColorStop(0, bubble.color + '80');
            gradient.addColorStop(1, bubble.color + '00');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(bubble.position.x, bubble.position.y, bubble.size, 0, Math.PI * 2);
            ctx.fill();

            // 气泡内容
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '14px -apple-system, BlinkMacSystemFont, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            this.wrapText(ctx, bubble.content, bubble.position.x, bubble.position.y, bubble.size * 1.5, 18);

            ctx.restore();
        });
    }

    private renderCurrentReflection(): void {
        if (!this.currentReflection) return;

        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height / 2;

        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.font = '300 28px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // 中心光晕
        const glowGradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, 300);
        glowGradient.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
        glowGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = glowGradient;
        ctx.fillRect(cx - 300, cy - 300, 600, 600);

        // 反思文本
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        this.wrapText(ctx, this.currentReflection, cx, cy, 600, 40);

        ctx.restore();
    }

    private renderStatePrompt(): void {
        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height - 80;

        let prompt = '';
        switch (this.state) {
            case ReverieState.WELCOME:
                prompt = 'Take a moment. What is on your mind?';
                break;
            case ReverieState.ACTIVE:
                prompt = 'Continue reflecting... or wait in silence';
                break;
            case ReverieState.REFLECTING:
                prompt = 'Letting the reflection settle...';
                break;
        }

        if (!prompt) return;

        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.font = '14px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(prompt, cx, cy);
        ctx.restore();
    }

    private wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, lineHeight: number): void {
        const words = text.split(' ');
        let line = '';
        const lines: string[] = [];

        for (let i = 0; i < words.length; i++) {
            const testLine = line + words[i] + ' ';
            const metrics = ctx.measureText(testLine);
            if (metrics.width > maxWidth && i > 0) {
                lines.push(line);
                line = words[i] + ' ';
            } else {
                line = testLine;
            }
        }
        lines.push(line);

        const startY = y - (lines.length - 1) * lineHeight / 2;
        lines.forEach((l, index) => {
            ctx.fillText(l, x, startY + index * lineHeight);
        });
    }

    private delay(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    private startAnimation(): void {
        this.animationId = requestAnimationFrame(this.render);
    }

    destroy(): void {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }

    getState(): ReverieState {
        return this.state;
    }

    getBubbles(): ReflectionBubble[] {
        return [...this.bubbles];
    }
}
```

## 默认反思提示集

```typescript
const DEFAULT_REVERIE_PROMPTS: ReveriePrompt[] = [
    {
        id: 'self_1',
        text: 'Who am I when no one is watching?',
        category: 'self',
        depth: 3
    },
    {
        id: 'self_2',
        text: 'What do I truly want?',
        category: 'self',
        depth: 4
    },
    {
        id: 'purpose_1',
        text: 'What is worth doing?',
        category: 'purpose',
        depth: 3
    },
    {
        id: 'purpose_2',
        text: 'What would I do if success was guaranteed?',
        category: 'purpose',
        depth: 5
    },
    {
        id: 'growth_1',
        text: 'What is emerging in me?',
        category: 'growth',
        depth: 3
    },
    {
        id: 'growth_2',
        text: 'What am I ready to release?',
        category: 'growth',
        depth: 4
    },
    {
        id: 'connection_1',
        text: 'How do I truly connect?',
        category: 'connection',
        depth: 3
    },
    {
        id: 'connection_2',
        text: 'What does the world need from me?',
        category: 'connection',
        depth: 5
    }
];
```

## 使用示例

```typescript
const reverieSpace = new ReverieSpace({
    container: document.body,
    background: {
        type: 'stars',
        color: '#000000',
        density: 200
    },
    bubbles: {
        maxCount: 30,
        maxSize: 100,
        floatSpeed: 0.5
    },
    prompts: DEFAULT_REVERIE_PROMPTS
});

// 打开反思空间
await reverieSpace.open('Who am I becoming?');
reverieSpace.startActiveReflection();

// 用户添加反思
reverieSpace.addReflection('I am learning to listen to myself', 3);
reverieSpace.addReflection('The noise is quieting', 4);

// 关闭
await reverieSpace.close();
```

## 集成设计

### 与主循环的集成

```typescript
class MainCircle {
    private reverieSpace: ReverieSpace;

    async enterReverie(): Promise<void> {
        // 主循环变暗
        this.fadeOut(3000);

        // 打开反思空间
        await this.reverieSpace.open(this.getCurrentQuestion());

        // 等待用户完成反思
        this.reverieSpace.startActiveReflection();
    }

    async exitReverie(): Promise<void> {
        await this.reverieSpace.close();

        // 主循环恢复
        this.fadeIn(3000);
    }
}
```

## 设计验证

- [x] 空间的诗意（星空背景）
- [x] 深度对话（反思气泡）
- [x] 时间扩展（3秒过渡）
- [x] 隐形引导（状态提示）
- [x] 多状态转换
- [x] 反思历史保留
- [x] 与主循环集成

---

*文档版本: 1.0.0*
*创建日期: 2026-06-30*