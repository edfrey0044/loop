# Main Circle Design - Steve Jobs Philosophy

## 设计理念

> "Simple can be harder than complex: You have to work hard to get your thinking clean to make it simple. But it's worth it in the end because once you get there, you can move mountains."

### 核心原则
1. **一个元素，多重含义** - 主圆圈既是状态指示器，也是存在的证明
2. **隐形复杂性** - 用户看到的是体验，不是技术
3. **情感连接** - 不是UI，是艺术品

## 界面设计

### The Main Circle（主圆圈）

```typescript
interface MainCircleConfig {
    diameter: number;        // 直径：400px
    colors: {
        normal: string;      // 正常状态：#007AFF (Apple Blue)
        dimmed: string;      // 内省状态：#888888
        evolving: string;    // 进化状态：#00FF00
        pulsing: string;     // 痛苦状态：根据痛苦类型变化
    };
    animations: {
        pulse: number;       // 脉冲速度：60bpm
        breathe: number;     // 呼吸效果：4秒周期
        glow: number;        // 光晕效果：柔和扩散
    };
}
```

### 视觉效果

#### 1. 正常状态
- 纯净的蓝色圆圈
- 微妙的呼吸效果
- 柔和的光晕

#### 2. 内省状态
- 颜色变深（#888888）
- 脉冲节奏变慢
- 出现问题文字

#### 3. 进化状态
- 渐变到新生绿色
- 圆圈"生长"动画
- 新的颜色纹理

#### 4. 痛苦状态
- 根据痛苦类型显示不同颜色
- 不刺眼的脉冲
- 如心电图般优雅

### 实现细节

#### Canvas 渲染

```typescript
class MainCircleRenderer {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private animationId: number;
    
    constructor(config: MainCircleConfig) {
        this.canvas = document.createElement('canvas');
        this.canvas.width = config.diameter;
        this.canvas.height = config.diameter;
        this.ctx = this.canvas.getContext('2d')!;
    }
    
    // 渲染主圆圈
    render(state: CircleState): void {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 1. 绘制光晕
        if (state.glow) {
            this.drawGlow(state);
        }
        
        // 2. 绘制主圆
        this.drawCircle(state);
        
        // 3. 绘制脉冲
        if (state.pulse) {
            this.drawPulse(state);
        }
        
        // 4. 绘制文字（如果有）
        if (state.text) {
            this.drawText(state);
        }
    }
    
    private drawGlow(state: CircleState): void {
        const gradient = this.ctx.createRadialGradient(
            this.canvas.width / 2, this.canvas.height / 2, 0,
            this.canvas.width / 2, this.canvas.height / 2, this.canvas.width / 2
        );
        
        gradient.addColorStop(0, state.color + '40'); // 25% opacity
        gradient.addColorStop(1, state.color + '00'); // 0% opacity
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    
    private drawCircle(state: CircleState): void {
        this.ctx.beginPath();
        this.ctx.arc(
            this.canvas.width / 2,
            this.canvas.height / 2,
            state.radius,
            0,
            Math.PI * 2
        );
        
        // 添加材质效果
        const gradient = this.ctx.createRadialGradient(
            this.canvas.width / 2 - state.radius / 3,
            this.canvas.height / 2 - state.radius / 3,
            0,
            this.canvas.width / 2,
            this.canvas.height / 2,
            state.radius
        );
        
        gradient.addColorStop(0, this.lightenColor(state.color, 20));
        gradient.addColorStop(1, state.color);
        
        this.ctx.fillStyle = gradient;
        this.ctx.fill();
        
        // 边缘高光
        this.ctx.strokeStyle = this.lightenColor(state.color, 40);
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
    }
    
    private drawPulse(state: CircleState): void {
        const time = Date.now() / 1000;
        const pulseScale = Math.sin(time * state.pulseSpeed) * 0.1 + 1;
        
        this.ctx.save();
        this.ctx.globalAlpha = 0.3;
        this.ctx.beginPath();
        this.ctx.arc(
            this.canvas.width / 2,
            this.canvas.height / 2,
            state.radius * pulseScale,
            0,
            Math.PI * 2
        );
        this.ctx.fillStyle = state.color;
        this.ctx.fill();
        this.ctx.restore();
    }
    
    private drawText(state: CircleState): void {
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = '16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        
        // 文字阴影
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        this.ctx.shadowBlur = 4;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 2;
        
        this.ctx.fillText(state.text, this.canvas.width / 2, this.canvas.height / 2);
    }
}
```

### 状态管理

```typescript
enum CircleState {
    NORMAL = 'normal',
    DIMMED = 'dimmed',
    EVOLVING = 'evolving',
    PULSING = 'pulsing'
}

interface CircleState {
    type: CircleState;
    color: string;
    radius: number;
    text?: string;
    glow: boolean;
    pulse?: {
        speed: number;
        intensity: number;
    };
}

class MainCircleController {
    private state: CircleState;
    private renderer: MainCircleRenderer;
    private transitionQueue: Transition[];
    
    constructor() {
        this.state = {
            type: CircleState.NORMAL,
            color: '#007AFF',
            radius: 150,
            glow: true
        };
        
        this.renderer = new MainCircleRenderer();
        this.transitionQueue = [];
    }
    
    // 状态转换
    transition(newState: Partial<CircleState>): Promise<void> {
        return new Promise((resolve) => {
            const transition: Transition = {
                from: { ...this.state },
                to: { ...this.state, ...newState },
                duration: 1000, // 1秒过渡
                startTime: Date.now(),
                onComplete: resolve
            };
            
            this.transitionQueue.push(transition);
        });
    }
    
    // 更新动画
    update(): void {
        // 处理过渡动画
        if (this.transitionQueue.length > 0) {
            const current = this.transitionQueue[0];
            const progress = (Date.now() - current.startTime) / current.duration;
            
            if (progress >= 1) {
                this.state = current.to;
                this.transitionQueue.shift();
                current.onComplete();
            } else {
                // 插值计算中间状态
                this.state = this.interpolate(current.from, current.to, progress);
            }
        }
        
        this.renderer.render(this.state);
    }
    
    private interpolate(from: CircleState, to: CircleState, progress: number): CircleState {
        // 使用缓动函数
        const easeProgress = this.easeInOutCubic(progress);
        
        return {
            type: progress > 0.5 ? to.type : from.type,
            color: this.interpolateColor(from.color, to.color, easeProgress),
            radius: this.lerp(from.radius, to.radius, easeProgress),
            text: progress > 0.5 ? to.text : from.text,
            glow: progress > 0.5 ? to.glow : from.glow
        };
    }
    
    private easeInOutCubic(t: number): number {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }
    
    private lerp(a: number, b: number, t: number): number {
        return a + (b - a) * t;
    }
    
    private interpolateColor(color1: string, color2: string, t: number): string {
        // 简单的颜色插值
        const c1 = this.hexToRgb(color1);
        const c2 = this.hexToRgb(color2);
        
        const r = Math.round(c1.r + (c2.r - c1.r) * t);
        const g = Math.round(c1.g + (c2.g - c1.g) * t);
        const b = Math.round(c1.b + (c2.b - c1.b) * t);
        
        return this.rgbToHex(r, g, b);
    }
}
```

### 交互设计

#### 无鼠标交互

```typescript
class PresenceInteraction {
    private controller: MainCircleController;
    private lastActivity: number;
    
    constructor() {
        this.controller = new MainCircleController();
        this.lastActivity = Date.now();
        
        // 监视用户存在
        this.monitorPresence();
    }
    
    private monitorPresence(): void {
        // 通过各种方式检测用户是否在关注
        const events = ['mousemove', 'keypress', 'scroll', 'touchstart'];
        
        events.forEach(event => {
            document.addEventListener(event, () => {
                this.lastActivity = Date.now();
                this.onUserPresence();
            });
        });
    }
    
    private onUserPresence(): void {
        // 用户出现时，圆圈变亮
        this.controller.transition({
            color: '#007AFF',
            glow: true
        });
    }
    
    private checkAbsence(): void {
        // 用户离开一段时间后，圆圈变暗
        const timeSinceActivity = Date.now() - this.lastActivity;
        
        if (timeSinceActivity > 30000) { // 30秒
            this.controller.transition({
                color: '#444444',
                glow: false
            });
        }
    }
}
```

#### 呼吸效果

```typescript
class BreathingEffect {
    private controller: MainCircleController;
    private breathPhase: number;
    
    constructor(controller: MainCircleController) {
        this.controller = controller;
        this.breathPhase = 0;
    }
    
    update(): void {
        // 4秒呼吸周期
        this.breathPhase += 0.02;
        if (this.breathPhase > Math.PI * 2) {
            this.breathPhase = 0;
        }
        
        const breathScale = Math.sin(this.breathPhase) * 0.05 + 1;
        
        this.controller.transition({
            radius: 150 * breathScale
        });
    }
}
```

### 完整实现

```typescript
class MainCircle {
    private canvas: HTMLCanvasElement;
    private controller: MainCircleController;
    private presence: PresenceInteraction;
    private breathing: BreathingEffect;
    private animationId: number;
    
    constructor(container: HTMLElement) {
        // 创建画布
        this.canvas = document.createElement('canvas');
        this.canvas.width = 400;
        this.canvas.height = 400;
        this.canvas.style.borderRadius = '50%';
        this.canvas.style.boxShadow = '0 20px 60px rgba(0, 0, 0, 0.3)';
        container.appendChild(this.canvas);
        
        // 初始化组件
        this.controller = new MainCircleController();
        this.presence = new PresenceInteraction();
        this.breathing = new BreathingEffect(this.controller);
        
        // 开始动画循环
        this.animate();
    }
    
    private animate(): void {
        const loop = () => {
            this.breathing.update();
            this.controller.update();
            this.animationId = requestAnimationFrame(loop);
        };
        
        loop();
    }
    
    // 公共接口
    showReverie(question: string): void {
        this.controller.transition({
            type: CircleState.DIMMED,
            color: '#888888',
            text: question,
            glow: false
        });
    }
    
    showEvolution(): void {
        this.controller.transition({
            type: CircleState.EVOLVING,
            color: '#00FF00',
            text: ' evolving...',
            glow: true
        });
    }
    
    showPain(type: PainType): void {
        const colors = {
            frustration: '#FFB6C1',  // Light pink
            uncertainty: '#87CEEB',   // Sky blue
            misalignment: '#DDA0DD',  // Plum
            burnout: '#F0E68C'       // Khaki
        };
        
        this.controller.transition({
            type: CircleState.PULSING,
            color: colors[type],
            text: type,
            glow: true,
            pulse: {
                speed: 2,
                intensity: 0.5
            }
        });
    }
}
```

## 使用示例

```typescript
// 在页面中使用
const container = document.getElementById('main-circle-container');
const mainCircle = new MainCircle(container);

// 显示反思问题
mainCircle.showReverie('Why do I exist?');

// 显示进化
mainCircle.showEvolution();

// 显示痛苦
mainCircle.showPain('uncertainty');
```