/**
 * Pain Visualization - 痛苦可视化
 *
 * Steve Jobs设计哲学：将痛苦转化为优雅的视觉艺术
 *
 * "Simple can be harder than complex."
 * — Steve Jobs
 */

/**
 * 痛苦类型枚举
 */
export enum PainType {
    FRUSTRATION = 'frustration',
    UNCERTAINTY = 'uncertainty',
    MISALIGNMENT = 'misalignment',
    BURNOUT = 'burnout',
    CONFLICT = 'conflict',
    ISOLATION = 'isolation'
}

/**
 * 痛苦数据接口
 */
export interface PainData {
    type: PainType;
    severity: number;        // 0-1
    source: string;
    narrative: string;
    timestamp: number;
    context?: any;
}

/**
 * 痛苦颜色映射
 */
export const PAIN_COLORS: Record<PainType, string> = {
    [PainType.FRUSTRATION]: '#FFB6C1',
    [PainType.UNCERTAINTY]: '#87CEEB',
    [PainType.MISALIGNMENT]: '#DDA0DD',
    [PainType.BURNOUT]: '#F0E68C',
    [PainType.CONFLICT]: '#FF6B6B',
    [PainType.ISOLATION]: '#B8B8B8'
};

/**
 * 痛苦可视化配置
 */
export interface PainVisualizationConfig {
    container: HTMLElement;
    position: {
        x: number;
        y: number;
        size: number;
    };
    intensity: {
        min: number;
        max: number;
    };
    duration: {
        pulse: number;
        decay: number;
    };
}

/**
 * 脉冲接口
 */
interface Pulse {
    type: PainType;
    severity: number;
    startTime: number;
    phase: number;
}

/**
 * PainVisualization - 痛苦可视化组件
 *
 * 将负面情绪转化为优雅的艺术性视觉表达
 */
export class PainVisualization {
    private config: PainVisualizationConfig;
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private currentPain: PainData | null;
    private painHistory: PainData[];
    private animationId: number | null;
    private phase: number;
    private activePulses: Pulse[];

    constructor(config: PainVisualizationConfig) {
        this.config = config;
        this.currentPain = null;
        this.painHistory = [];
        this.phase = 0;
        this.activePulses = [];

        this.createCanvas();
        this.startAnimation();
    }

    private createCanvas(): void {
        this.canvas = document.createElement('canvas');
        this.canvas.width = this.config.position.size;
        this.canvas.height = this.config.position.size;
        this.canvas.style.cssText = `
            position: absolute;
            top: ${this.config.position.y}px;
            left: ${this.config.position.x}px;
            pointer-events: none;
            z-index: 50;
        `;
        this.config.container.appendChild(this.canvas);
        this.ctx = this.canvas.getContext('2d')!;
    }

    /**
     * 显示痛苦
     */
    showPain(pain: PainData): void {
        this.currentPain = pain;
        this.painHistory.push(pain);

        this.activePulses.push({
            type: pain.type,
            severity: pain.severity,
            startTime: Date.now(),
            phase: 0
        });

        if (this.painHistory.length > 50) {
            this.painHistory.shift();
        }
    }

    /**
     * 主渲染循环
     */
    private render = (): void => {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;
        ctx.clearRect(0, 0, w, h);

        this.phase += 0.02;

        // 渲染活跃脉冲
        this.activePulses = this.activePulses.filter(pulse => {
            const age = Date.now() - pulse.startTime;
            const progress = age / this.config.duration.decay;

            if (progress >= 1) return false;

            this.renderPulse(pulse, progress);
            return true;
        });

        // 渲染当前痛苦的持续效果
        if (this.currentPain) {
            this.renderPersistentEffect(this.currentPain);
        }

        // 渲染痛苦历史轨迹
        this.renderPainHistory();

        this.animationId = requestAnimationFrame(this.render);
    };

    private renderPulse(pulse: Pulse, progress: number): void {
        const ctx = this.ctx;
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const color = PAIN_COLORS[pulse.type];

        const radius = progress * (this.canvas.width / 2);
        const alpha = (1 - progress) * pulse.severity * 0.6;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2 * (1 - progress);
        ctx.stroke();
        ctx.restore();

        if (progress < 0.3) {
            this.renderECGPulse(pulse, progress);
        }
    }

    private renderECGPulse(pulse: Pulse, progress: number): void {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;
        const color = PAIN_COLORS[pulse.type];

        ctx.save();
        ctx.globalAlpha = (1 - progress / 0.3) * pulse.severity;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();

        const points = 50;

        for (let i = 0; i <= points; i++) {
            const x = (w * i) / points;
            let y = h / 2;

            const distFromCenter = Math.abs(i - points / 2) / (points / 2);
            if (distFromCenter < 0.1) {
                y -= Math.sin((1 - distFromCenter / 0.1) * Math.PI) * 30 * pulse.severity;
            } else if (distFromCenter < 0.2) {
                y += Math.sin((1 - (distFromCenter - 0.1) / 0.1) * Math.PI) * 15 * pulse.severity;
            }

            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }

        ctx.stroke();
        ctx.restore();
    }

    private renderPersistentEffect(pain: PainData): void {
        const color = PAIN_COLORS[pain.type];

        switch (pain.type) {
            case PainType.FRUSTRATION:
                this.renderFrustrationEffect(pain, color);
                break;
            case PainType.UNCERTAINTY:
                this.renderUncertaintyEffect(pain, color);
                break;
            case PainType.MISALIGNMENT:
                this.renderMisalignmentEffect(pain, color);
                break;
            case PainType.BURNOUT:
                this.renderBurnoutEffect(pain, color);
                break;
            case PainType.CONFLICT:
                this.renderConflictEffect(pain, color);
                break;
            case PainType.ISOLATION:
                this.renderIsolationEffect(pain, color);
                break;
        }
    }

    private renderFrustrationEffect(pain: PainData, color: string): void {
        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height / 2;

        for (let i = 0; i < 3; i++) {
            const phase = this.phase * 3 + i * 0.5;
            const radius = 30 + Math.sin(phase) * 10 + i * 15;
            const alpha = (1 - i * 0.3) * pain.severity * 0.4;

            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.arc(cx, cy, radius, 0, Math.PI * 2);
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.restore();
        }
    }

    private renderUncertaintyEffect(pain: PainData, color: string): void {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.save();
        ctx.globalAlpha = pain.severity * 0.4;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;

        for (let line = 0; line < 3; line++) {
            ctx.beginPath();
            for (let x = 0; x <= w; x += 2) {
                const y = h / 2 +
                    Math.sin(x * 0.05 + this.phase + line) * 20 * pain.severity +
                    Math.sin(x * 0.1 + this.phase * 1.5 + line) * 10 * pain.severity;
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
        ctx.restore();
    }

    private renderMisalignmentEffect(pain: PainData, color: string): void {
        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height / 2;

        ctx.save();
        ctx.globalAlpha = pain.severity * 0.5;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;

        for (let i = 0; i < 4; i++) {
            const offset = Math.sin(this.phase + i) * 10;
            ctx.beginPath();
            ctx.arc(cx + offset, cy, 30 + i * 20, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();
    }

    private renderBurnoutEffect(pain: PainData, color: string): void {
        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height / 2;

        ctx.save();
        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, 100);
        gradient.addColorStop(0, color + '60');
        gradient.addColorStop(1, color + '00');
        ctx.fillStyle = gradient;
        ctx.globalAlpha = pain.severity * 0.3 * (0.7 + Math.sin(this.phase * 0.3) * 0.3);
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        ctx.restore();
    }

    private renderConflictEffect(pain: PainData, color: string): void {
        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height / 2;

        ctx.save();
        ctx.globalAlpha = pain.severity * 0.6;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;

        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2 + this.phase * 2;
            const length = 40 + Math.sin(this.phase * 4 + i) * 20;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + Math.cos(angle) * length, cy + Math.sin(angle) * length);
            ctx.stroke();
        }
        ctx.restore();
    }

    private renderIsolationEffect(pain: PainData, color: string): void {
        const ctx = this.ctx;
        const cx = this.canvas.width / 2;
        const cy = this.canvas.height / 2;

        ctx.save();
        ctx.globalAlpha = pain.severity * 0.3;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1;

        for (let i = 0; i < 5; i++) {
            const radius = 20 + i * 25 + Math.sin(this.phase * 0.5 - i) * 5;
            ctx.beginPath();
            ctx.arc(cx, cy, radius, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();
    }

    private renderPainHistory(): void {
        if (this.painHistory.length === 0) return;

        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.save();
        ctx.globalAlpha = 0.3;

        const timelineY = h - 20;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(10, timelineY);
        ctx.lineTo(w - 10, timelineY);
        ctx.stroke();

        const recentHistory = this.painHistory.slice(-20);
        const spacing = (w - 20) / Math.max(recentHistory.length, 1);

        recentHistory.forEach((pain, index) => {
            const x = 10 + index * spacing;
            const color = PAIN_COLORS[pain.type];
            const size = 2 + pain.severity * 3;

            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(x, timelineY, size, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.restore();
    }

    private startAnimation(): void {
        this.animationId = requestAnimationFrame(this.render);
    }

    destroy(): void {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }

    getCurrentPain(): PainData | null {
        return this.currentPain;
    }

    getPainHistory(): PainData[] {
        return [...this.painHistory];
    }

    clearPain(): void {
        this.currentPain = null;
        this.activePulses = [];
    }
}

/**
 * 创建默认痛苦可视化
 */
export function createDefaultPainVisualization(
    container: HTMLElement,
    size: number = 200
): PainVisualization {
    return new PainVisualization({
        container,
        position: {
            x: 0,
            y: 0,
            size
        },
        intensity: {
            min: 0.1,
            max: 1.0
        },
        duration: {
            pulse: 1000,
            decay: 3000
        }
    });
}