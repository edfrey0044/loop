/**
 * Reverie Space - 反思空间
 *
 * Steve Jobs设计哲学：空间的诗意，深度对话，时间扩展
 *
 * "Your time is limited, so don't waste it living someone else's life."
 * — Steve Jobs
 */

/**
 * 反思提示类型
 */
export type PromptCategory = 'self' | 'purpose' | 'growth' | 'connection';

/**
 * 反思提示
 */
export interface ReveriePrompt {
    id: string;
    text: string;
    category: PromptCategory;
    depth: 1 | 2 | 3 | 4 | 5;
}

/**
 * 反思空间状态
 */
export enum ReverieState {
    CLOSED = 'closed',
    OPENING = 'opening',
    WELCOME = 'welcome',
    ACTIVE = 'active',
    REFLECTING = 'reflecting',
    CLOSING = 'closing'
}

/**
 * 反思气泡
 */
export interface ReflectionBubble {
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

/**
 * 配置
 */
export interface ReverieSpaceConfig {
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

/**
 * 默认反思提示集
 */
export const DEFAULT_REVERIE_PROMPTS: ReveriePrompt[] = [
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

/**
 * ReverieSpace - 反思空间
 */
export class ReverieSpace {
    private config: ReverieSpaceConfig;
    private state: ReverieState;
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private bubbles: ReflectionBubble[];
    private currentReflection: string;
    private stateChangeTime: number;
    private animationId: number | null;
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

    startActiveReflection(): void {
        if (this.state !== ReverieState.WELCOME) return;
        this.state = ReverieState.ACTIVE;
        this.stateChangeTime = Date.now();
    }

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

        if (this.bubbles.length > this.config.bubbles.maxCount) {
            this.bubbles.shift();
        }
    }

    private getDepthColor(depth: number): string {
        const colors = [
            '#4A90E2',
            '#5E5CE6',
            '#8E44AD',
            '#9B59B6',
            '#6C3483'
        ];
        return colors[Math.min(depth - 1, colors.length - 1)];
    }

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

    private render = (): void => {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        ctx.fillRect(0, 0, w, h);

        this.phase += 0.01;

        this.renderBackground();
        this.renderBubbles();

        if (this.state === ReverieState.WELCOME || this.state === ReverieState.ACTIVE) {
            this.renderCurrentReflection();
        }

        this.renderStatePrompt();

        this.animationId = requestAnimationFrame(this.render);
    };

    private renderBackground(): void {
        const ctx = this.ctx;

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
            bubble.position.x += bubble.velocity.x;
            bubble.position.y += bubble.velocity.y;

            if (bubble.opacity < 0.6) {
                bubble.opacity += 0.01;
            }

            ctx.save();
            ctx.globalAlpha = bubble.opacity;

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

        const glowGradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, 300);
        glowGradient.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
        glowGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = glowGradient;
        ctx.fillRect(cx - 300, cy - 300, 600, 600);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.font = '300 28px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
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

    setCurrentReflection(reflection: string): void {
        this.currentReflection = reflection;
    }
}

/**
 * 创建默认反思空间
 */
export function createDefaultReverieSpace(container: HTMLElement = document.body): ReverieSpace {
    return new ReverieSpace({
        container,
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
}