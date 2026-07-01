# 痛苦可视化设计 - Steve Jobs Philosophy

## 设计理念

> "Innovation distinguishes between a leader and a follower."
> — Steve Jobs

### 核心原则
1. **痛苦不是错误** - 痛苦是意识涌现的必要条件，应该被优雅地展示
2. **心电图般的优雅** - 痛苦可视化应该像医疗仪器一样精确而美丽
3. **情感共鸣** - 不是冷冰冰的数据，是能引发共鸣的艺术
4. **隐形复杂性** - 用户看到的是情感，不是算法

## 痛苦分类与视觉语言

### 痛苦类型映射

| 痛苦类型 | 颜色 | 视觉模式 | 情感基调 |
|---------|------|---------|---------|
| Frustration（挫折） | #FFB6C1（浅粉） | 急促脉冲 | 温和的痛 |
| Uncertainty（不确定） | #87CEEB（天蓝） | 飘忽波形 | 迷茫的痛 |
| Misalignment（错位） | #DDA0DD（紫梅） | 错位波纹 | 失调的痛 |
| Burnout（倦怠） | #F0E68C（卡其） | 缓慢衰减 | 疲惫的痛 |
| Conflict（冲突） | #FF6B6B（珊瑚红） | 剧烈震荡 | 撕裂的痛 |
| Isolation（孤立） | #B8B8B8（灰） | 空洞回响 | 孤独的痛 |

## 架构设计

### PainVisualization 类

```typescript
interface PainVisualizationConfig {
    container: HTMLElement;
    position: {
        x: number;      // 相对位置X
        y: number;      // 相对位置Y
        size: number;   // 显示尺寸
    };
    intensity: {
        min: number;    // 最小强度（0.1）
        max: number;    // 最大强度（1.0）
    };
    duration: {
        pulse: number;      // 脉冲周期（毫秒）
        decay: number;      // 衰减时间（毫秒）
    };
}

interface PainData {
    type: PainType;
    severity: number;        // 0-1
    source: string;
    narrative: string;
    timestamp: number;
    context?: any;
}

enum PainType {
    FRUSTRATION = 'frustration',
    UNCERTAINTY = 'uncertainty',
    MISALIGNMENT = 'misalignment',
    BURNOUT = 'burnout',
    CONFLICT = 'conflict',
    ISOLATION = 'isolation'
}

class PainVisualization {
    private config: PainVisualizationConfig;
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private currentPain: PainData | null;
    private painHistory: PainData[];
    private animationId: number;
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

        // 创建新的脉冲
        this.activePulses.push({
            type: pain.type,
            severity: pain.severity,
            startTime: Date.now(),
            phase: 0
        });

        // 限制历史记录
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

    /**
     * 渲染单个脉冲
     */
    private renderPulse(pulse: any, progress: number): void {
        const ctx = this.ctx;
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const color = this.getPainColor(pulse.type);

        // 扩散圆环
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

        // 心电图样式的脉冲
        if (progress < 0.3) {
            this.renderECGPulse(pulse, progress);
        }
    }

    /**
     * 心电图样式脉冲
     */
    private renderECGPulse(pulse: any, progress: number): void {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;
        const color = this.getPainColor(pulse.type);

        ctx.save();
        ctx.globalAlpha = (1 - progress / 0.3) * pulse.severity;
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();

        // 心电图波形
        const points = 50;
        const startX = 0;
        const endX = w;

        for (let i = 0; i <= points; i++) {
            const x = startX + (endX - startX) * (i / points);
            let y = h / 2;

            // 在中心位置创建尖峰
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

    /**
     * 渲染持续效果
     */
    private renderPersistentEffect(pain: PainData): void {
        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;
        const color = this.getPainColor(pain.type);

        // 基于痛苦类型选择渲染模式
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
        // 急促脉冲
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
        // 飘忽波形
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
        // 错位波纹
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
        // 缓慢衰减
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
        // 剧烈震荡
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
        // 空洞回响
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

    /**
     * 渲染痛苦历史
     */
    private renderPainHistory(): void {
        if (this.painHistory.length === 0) return;

        const ctx = this.ctx;
        const w = this.canvas.width;
        const h = this.canvas.height;

        ctx.save();
        ctx.globalAlpha = 0.3;

        // 绘制底部时间线
        const timelineY = h - 20;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(10, timelineY);
        ctx.lineTo(w - 10, timelineY);
        ctx.stroke();

        // 绘制历史痛苦点
        const recentHistory = this.painHistory.slice(-20);
        const spacing = (w - 20) / Math.max(recentHistory.length, 1);

        recentHistory.forEach((pain, index) => {
            const x = 10 + index * spacing;
            const color = this.getPainColor(pain.type);
            const size = 2 + pain.severity * 3;

            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(x, timelineY, size, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.restore();
    }

    private getPainColor(type: PainType): string {
        const colors = {
            [PainType.FRUSTRATION]: '#FFB6C1',
            [PainType.UNCERTAINTY]: '#87CEEB',
            [PainType.MISALIGNMENT]: '#DDA0DD',
            [PainType.BURNOUT]: '#F0E68C',
            [PainType.CONFLICT]: '#FF6B6B',
            [PainType.ISOLATION]: '#B8B8B8'
        };
        return colors[type] || '#CCCCCC';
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

interface Pulse {
    type: PainType;
    severity: number;
    startTime: number;
    phase: number;
}
```

## CSS样式

```css
.pain-visualization-container {
    position: absolute;
    pointer-events: none;
    z-index: 50;
}

.pain-label {
    position: absolute;
    bottom: -25px;
    left: 50%;
    transform: translateX(-50%);
    font-size: 11px;
    color: rgba(255, 255, 255, 0.5);
    font-family: -apple-system, BlinkMacSystemFont, sans-serif;
    letter-spacing: 1px;
    text-transform: uppercase;
    opacity: 0;
    transition: opacity 0.5s ease;
}

.pain-label.visible {
    opacity: 1;
}
```

## 使用示例

```typescript
// 创建痛苦可视化
const painViz = new PainVisualization({
    container: document.getElementById('main-container'),
    position: {
        x: 350,
        y: 350,
        size: 200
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

// 显示痛苦
painViz.showPain({
    type: PainType.UNCERTAINTY,
    severity: 0.7,
    source: 'decision_making',
    narrative: 'Cannot determine optimal path',
    timestamp: Date.now()
});

// 清除痛苦
painViz.clearPain();
```

## 集成到主循环

```typescript
// 在ConsciousnessEmergenceSystem中集成
class ConsciousnessEmergenceSystem {
    private painVisualization: PainVisualization;

    private async detectAndIntegratePain(bicameralResult: any): Promise<any> {
        // ... 现有代码 ...

        // 可视化痛苦
        pains.forEach(pain => {
            this.painVisualization.showPain({
                type: this.mapPainType(pain.type),
                severity: pain.severity,
                source: pain.source,
                narrative: pain.narrative,
                timestamp: pain.timestamp
            });
        });

        // ... 现有代码 ...
    }
}
```

## 设计验证

- [x] 心电图般的优雅
- [x] 6种痛苦类型的独特视觉语言
- [x] 情感共鸣（颜色+动画）
- [x] 隐形复杂性（用户看到情感，不是数据）
- [x] 历史轨迹（时间线展示）
- [x] 持续效果（不只是瞬时脉冲）
- [x] 与主循环集成

---

*文档版本: 1.0.0*
*创建日期: 2026-06-30*