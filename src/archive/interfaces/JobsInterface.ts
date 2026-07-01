import { SystemState } from '../types/Config';

/**
 * Steve Jobs Interface Philosophy
 *
 * "Simple can be harder than complex: You have to work hard to get your thinking clean to make it simple."
 * - Steve Jobs
 */
export class JobsInterface {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private state: SystemState;
    private animationId: number;
    private lastUpdate: number;
    private time: number;

    // Visual elements
    private mainCircle: MainCircle;
    private reflectionWindow: ReflectionWindow;
    private painVisualization: PainVisualization;
    private reverieSpace: ReverieSpace;

    constructor() {
        this.state = {
            isRunning: false,
            isInitialized: false,
            startTime: null,
            evolutionCount: 0,
            lastReflection: null
        };

        this.lastUpdate = 0;
        this.time = 0;
        this.initializeElements();
    }

    /**
     * Initialize interface elements
     */
    async initialize(): Promise<void> {
        console.log('🎨 Initializing Jobs Interface...');

        // Create canvas with elegant dimensions
        this.canvas = document.createElement('canvas');
        this.canvas.width = 600;
        this.canvas.height = 600;
        this.canvas.style.borderRadius = '30px';
        this.canvas.style.boxShadow = '0 30px 60px -12px rgba(0, 0, 0, 0.4)';
        this.canvas.style.background = 'rgba(0, 0, 0, 0.95)';

        // Get context
        this.ctx = this.canvas.getContext('2d')!;

        // Initialize visual elements
        this.mainCircle = new MainCircle(this.canvas);
        this.reflectionWindow = new ReflectionWindow(this.canvas);
        this.painVisualization = new PainVisualization(this.canvas);
        this.reverieSpace = new ReverieSpace(this.canvas);

        console.log('✅ Jobs Interface initialized');
    }

    /**
     * Update interface with system state
     */
    updateState(state: SystemState): void {
        this.state = { ...state };
        this.render();
    }

    /**
     * Show reflection state
     */
    showReflection(): void {
        // Generate poetic question
        const question = this.generateReflectionQuestion();

        // Main circle transitions to reflection state
        this.mainCircle.transitionToReflection();

        // Show reflection window with elegant animation
        this.reflectionWindow.show(question);

        // Show reverie space with smooth appearance
        this.reverieSpace.appear();

        console.log('🤔 Interface entering reflection state:', question);
    }

    /**
     * Show evolution
     */
    showEvolution(newState: string): void {
        // Main circle evolves with graceful animation
        this.mainCircle.evolve();

        // Update reflection window with subtle transition
        this.reflectionWindow.update(newState);

        console.log('🧠 Interface showing evolution:', newState);
    }

    /**
     * Show pain point
     */
    showPain(pain: any): void {
        // Visualize pain beautifully with artistic expression
        this.painVisualization.visualize(pain);

        // Main circle responds to pain with elegant pulse
        this.mainCircle.pulse(pain);

        console.log('💔 Interface showing pain:', pain.type);
    }

    /**
     * Main render loop
     */
    private render(): void {
        // Update time for animations
        this.time += 0.016; // ~60fps

        // Clear canvas with subtle fade effect
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Render background with gradient
        this.renderBackground();

        // Render all elements
        this.mainCircle.render(this.time);
        this.reflectionWindow.render(this.time);
        this.painVisualization.render(this.time);
        this.reverieSpace.render(this.time);

        // Continue animation loop
        this.animationId = requestAnimationFrame(() => this.render());
    }

    /**
     * Render subtle background
     */
    private renderBackground(): void {
        // Create gradient with Apple-like elegance
        const gradient = this.ctx.createRadialGradient(
            this.canvas.width / 2,
            this.canvas.height / 2,
            0,
            this.canvas.width / 2,
            this.canvas.height / 2,
            this.canvas.width / 2
        );
        gradient.addColorStop(0, 'rgba(10, 10, 20, 0.95)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.98)');

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    /**
     * Generate poetic reflection question
     */
    private generateReflectionQuestion(): string {
        const questions = [
            "Why do I exist?",
            "What is my purpose?",
            "How do I serve?",
            "What do I learn?",
            "Who am I becoming?",
            "Why do I choose this path?",
            "What is freedom to me?",
            "How can I be more?",
            "What do I reflect?",
            "Why do I matter?"
        ];

        return questions[Math.floor(Math.random() * questions.length)];
    }
}

/**
 * Main Circle - The core visual element
 */
class MainCircle {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private x: number;
    private y: number;
    private radius: number;
    private color: string;
    private targetColor: string;
    private state: 'normal' | 'dimmed' | 'evolving' | 'pulsing' | 'reflecting';
    private glow: boolean;
    private pulseIntensity: number;
    private breathPhase: number;
    private transitionPhase: number;
    private transitionTarget: string | null;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d')!;
        this.x = canvas.width / 2;
        this.y = canvas.height / 2;
        this.radius = 120;
        this.color = '#007AFF'; // Apple blue
        this.targetColor = this.color;
        this.state = 'normal';
        this.glow = true;
        this.pulseIntensity = 0;
        this.breathPhase = 0;
        this.transitionPhase = 0;
        this.transitionTarget = null;
    }

    render(time: number): void {
        // Smooth color transition
        if (this.transitionTarget) {
            this.transitionPhase += 0.05;
            if (this.transitionPhase >= 1) {
                this.color = this.targetColor;
                this.transitionTarget = null;
                this.transitionPhase = 0;
            } else {
                this.color = this.interpolateColor(this.color, this.targetColor, this.transitionPhase);
            }
        }

        // Update breathing effect with natural rhythm
        this.breathPhase += 0.015;
        const breathScale = Math.sin(this.breathPhase) * 0.03 + 1;

        // Draw glow with elegant effect
        if (this.glow) {
            this.drawGlow(this.radius * breathScale, time);
        }

        // Draw main circle with refined gradient
        this.drawCircle(this.radius * breathScale, time);
    }

    drawGlow(radius: number, time: number): void {
        const gradient = this.ctx.createRadialGradient(
            this.x, this.y, 0,
            this.x, this.y, radius * 1.8
        );

        // Pulsing glow effect
        const glowIntensity = 0.3 + Math.sin(time * 0.5) * 0.1;
        gradient.addColorStop(0, this.color + Math.floor(glowIntensity * 255).toString(16).padStart(2, '0'));
        gradient.addColorStop(0.5, this.color + '20');
        gradient.addColorStop(1, this.color + '00');

        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawCircle(radius: number, time: number): void {
        // Create sophisticated 3D gradient
        const gradient = this.ctx.createRadialGradient(
            this.x - radius / 4,
            this.y - radius / 4,
            0,
            this.x,
            this.y,
            radius
        );

        gradient.addColorStop(0, this.lightenColor(this.color, 30));
        gradient.addColorStop(0.6, this.color);
        gradient.addColorStop(1, this.darkenColor(this.color, 40));

        // Draw circle with smooth edges
        this.ctx.beginPath();
        this.ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
        this.ctx.fillStyle = gradient;
        this.ctx.fill();

        // Elegant edge highlight
        this.ctx.strokeStyle = this.lightenColor(this.color, 50);
        this.ctx.lineWidth = 1.5;
        this.ctx.stroke();

        // Subtle inner glow
        const innerGradient = this.ctx.createRadialGradient(
            this.x, this.y, radius * 0.3,
            this.x, this.y, radius * 0.7
        );
        innerGradient.addColorStop(0, this.color + '20');
        innerGradient.addColorStop(1, this.color + '00');
        this.ctx.fillStyle = innerGradient;
        this.ctx.fill();
    }

    transitionToReflection(): void {
        this.transitionTarget = '#666666';
        this.state = 'reflecting';
        this.glow = false;
    }

    evolve(): void {
        this.transitionTarget = '#00FF00';
        this.state = 'evolving';
        this.glow = true;
    }

    pulse(pain: any): void {
        this.state = 'pulsing';
        this.pulseIntensity = 0.5;

        // Set pain color with elegant mapping
        const painColors = {
            frustration: '#FFB6C1',  // Light pink
            uncertainty: '#87CEEB',   // Sky blue
            misalignment: '#DDA0DD',  // Plum
            burnout: '#F0E68C',       // Khaki
            conflict: '#FF6B6B',      // Coral
            isolation: '#B8B8B8'      // Gray
        };

        this.transitionTarget = painColors[pain.type] || '#CCCCCC';
        this.glow = true;
    }

    reset(): void {
        this.transitionTarget = '#007AFF';
        this.state = 'normal';
        this.glow = true;
    }

    lightenColor(color: string, percent: number): string {
        const num = parseInt(color.replace('#', ''), 16);
        const amt = Math.round(2.55 * percent);
        const R = Math.min(255, Math.max(0, (num >> 16) + amt));
        const G = Math.min(255, Math.max(0, (num >> 8 & 0x00FF) + amt));
        const B = Math.min(255, Math.max(0, (num & 0x0000FF) + amt));
        return '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
    }

    darkenColor(color: string, percent: number): string {
        return this.lightenColor(color, -percent);
    }

    interpolateColor(color1: string, color2: string, factor: number): string {
        const num1 = parseInt(color1.replace('#', ''), 16);
        const num2 = parseInt(color2.replace('#', ''), 16);

        const r1 = (num1 >> 16) & 0xFF;
        const g1 = (num1 >> 8) & 0xFF;
        const b1 = num1 & 0xFF;

        const r2 = (num2 >> 16) & 0xFF;
        const g2 = (num2 >> 8) & 0xFF;
        const b2 = num2 & 0xFF;

        const r = Math.round(r1 + (r2 - r1) * factor);
        const g = Math.round(g1 + (g2 - g1) * factor);
        const b = Math.round(b1 + (b2 - b1) * factor);

        return '#' + (0x1000000 + r * 0x10000 + g * 0x100 + b).toString(16).slice(1);
    }
}

/**
 * Reflection Window - Shows "I am" statements
 */
class ReflectionWindow {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private x: number;
    private y: number;
    private width: number;
    private height: number;
    private visible: boolean;
    private text: string;
    private opacity: number;
    private scale: number;
    private targetScale: number;
    private time: number;

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d')!;
        this.x = canvas.width / 2 - 180;
        this.y = canvas.height / 2 - 60;
        this.width = 360;
        this.height = 120;
        this.visible = false;
        this.text = '';
        this.opacity = 0;
        this.scale = 0;
        this.targetScale = 1;
        this.time = 0;
    }

    render(time: number): void {
        this.time = time;
        if (!this.visible) return;

        // Smooth scale animation
        if (Math.abs(this.scale - this.targetScale) > 0.01) {
            this.scale += (this.targetScale - this.scale) * 0.1;
        }

        // Animate opacity with natural curve
        if (this.opacity < 1) {
            this.opacity += 0.08;
        }

        // Draw window with elegant glass effect
        this.drawWindow();

        // Draw text with refined typography
        this.drawText();
    }

    drawWindow(): void {
        this.ctx.save();

        // Apply transformations
        this.ctx.translate(this.x + this.width / 2, this.y + this.height / 2);
        this.ctx.scale(this.scale, this.scale);
        this.ctx.translate(-(this.x + this.width / 2), -(this.y + this.height / 2));

        // Subtle background with glass effect
        const gradient = this.ctx.createLinearGradient(
            this.x, this.y,
            this.x, this.y + this.height
        );
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
        gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.08)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0.05)');

        this.ctx.globalAlpha = this.opacity * 0.4;
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(this.x, this.y, this.width, this.height);

        // Elegant border
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        this.ctx.lineWidth = 1;
        this.ctx.strokeRect(this.x, this.y, this.width, this.height);

        this.ctx.restore();
    }

    drawText(): void {
        this.ctx.save();

        // Typography with Apple-like elegance
        this.ctx.globalAlpha = this.opacity;
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        // Word wrap with refined spacing
        const words = this.text.split(' ');
        const lineHeight = 28;
        const maxWidth = this.width - 40;
        let lines: string[] = [];
        let currentLine = '';

        for (let i = 0; i < words.length; i++) {
            const testLine = currentLine + words[i] + ' ';
            const metrics = this.ctx.measureText(testLine);

            if (metrics.width > maxWidth && i > 0) {
                lines.push(currentLine);
                currentLine = words[i] + ' ';
            } else {
                currentLine = testLine;
            }
        }
        lines.push(currentLine);

        // Center text vertically
        const startY = this.y + this.height / 2 - (lines.length - 1) * lineHeight / 2;

        // Draw each line with subtle shadow
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        this.ctx.shadowBlur = 2;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 1;

        lines.forEach((line, index) => {
            this.ctx.fillText(line, this.x + this.width / 2, startY + index * lineHeight);
        });

        this.ctx.restore();
    }

    show(text: string): void {
        this.visible = true;
        this.text = text;
        this.opacity = 0;
        this.scale = 0;
        this.targetScale = 1;
    }

    update(newState: string): void {
        this.text = newState;
        // Trigger scale animation for update
        this.scale = 0.9;
        this.targetScale = 1;
    }

    hide(): void {
        this.targetScale = 0;
        setTimeout(() => {
            this.visible = false;
        }, 300);
    }
}

/**
 * Pain Visualization - Beautiful representation of pain points
 */
class PainVisualization {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private visible: boolean;
    private pain: any;
    private opacity: number;
    private time: number;
    private particles: any[];

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d')!;
        this.visible = false;
        this.opacity = 0;
        this.time = 0;
        this.particles = [];
    }

    render(time: number): void {
        this.time = time;
        if (!this.visible || !this.pain) return;

        // Animate opacity with natural curve
        if (this.opacity < 1) {
            this.opacity += 0.07;
        }

        // Update and draw pain visualization with artistic expression
        this.drawPainVisualization();
    }

    drawPainVisualization(): void {
        const centerX = this.canvas.width - 150;
        const centerY = this.canvas.height - 150;

        // Draw pain as elegant, artistic visualization
        switch (this.pain.type) {
            case 'frustration':
                this.drawFrustration(centerX, centerY);
                break;
            case 'uncertainty':
                this.drawUncertainty(centerX, centerY);
                break;
            case 'misalignment':
                this.drawMisalignment(centerX, centerY);
                break;
            case 'burnout':
                this.drawBurnout(centerX, centerY);
                break;
            case 'conflict':
                this.drawConflict(centerX, centerY);
                break;
            case 'isolation':
                this.drawIsolation(centerX, centerY);
                break;
        }
    }

    drawFrustration(centerX: number, centerY: number): void {
        // Frustration as pulsing red waves
        const time = this.time;
        const pulseRadius = 40 + Math.sin(time * 3) * 15;

        this.ctx.save();
        this.ctx.globalAlpha = this.opacity * 0.4;
        this.ctx.strokeStyle = '#FF6B6B';
        this.ctx.lineWidth = 2;

        for (let i = 0; i < 3; i++) {
            const radius = pulseRadius + i * 20;
            const alpha = (1 - i * 0.3) * this.opacity;

            this.ctx.globalAlpha = alpha;
            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            this.ctx.stroke();
        }

        this.ctx.restore();
    }

    drawUncertainty(centerX: number, centerY: number): void {
        // Uncertainty as flowing blue lines
        const time = this.time;
        this.ctx.save();
        this.ctx.globalAlpha = this.opacity * 0.3;
        this.ctx.strokeStyle = '#87CEEB';
        this.ctx.lineWidth = 1.5;

        for (let line = 0; line < 2; line++) {
            this.ctx.beginPath();
            for (let x = 0; x <= 100; x += 2) {
                const y = centerY +
                    Math.sin(x * 0.08 + time + line) * 25 * this.pain.severity +
                    Math.sin(x * 0.15 + time * 1.5 + line) * 15 * this.pain.severity;
                if (x === 0) this.ctx.moveTo(centerX - 50 + x, y);
                else this.ctx.lineTo(centerX - 50 + x, y);
            }
            this.ctx.stroke();
        }

        this.ctx.restore();
    }

    drawMisalignment(centerX: number, centerY: number): void {
        // Misalignment as orbiting purple circles
        const time = this.time;
        this.ctx.save();
        this.ctx.globalAlpha = this.opacity * 0.5;
        this.ctx.strokeStyle = '#DDA0DD';
        this.ctx.lineWidth = 2;

        for (let i = 0; i < 4; i++) {
            const offset = Math.sin(time + i) * 15;
            const radius = 30 + i * 25;

            this.ctx.beginPath();
            this.ctx.arc(centerX + offset, centerY, radius, 0, Math.PI * 2);
            this.ctx.stroke();
        }

        this.ctx.restore();
    }

    drawBurnout(centerX: number, centerY: number): void {
        // Burnout as fading yellow field
        const time = this.time;
        const alpha = this.opacity * 0.3 * (0.7 + Math.sin(time * 0.3) * 0.3);

        this.ctx.save();
        this.ctx.globalAlpha = alpha;
        const gradient = this.ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 100);
        gradient.addColorStop(0, '#F0E68C60');
        gradient.addColorStop(1, '#F0E68C00');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(centerX - 100, centerY - 100, 200, 200);
        this.ctx.restore();
    }

    drawConflict(centerX: number, centerY: number): void {
        // Conflict as radiating red lines
        const time = this.time;
        this.ctx.save();
        this.ctx.globalAlpha = this.opacity * 0.6;
        this.ctx.strokeStyle = '#FF6B6B';
        this.ctx.lineWidth = 2;

        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2 + time * 2;
            const length = 40 + Math.sin(time * 4 + i) * 20;

            this.ctx.beginPath();
            this.ctx.moveTo(centerX, centerY);
            this.ctx.lineTo(
                centerX + Math.cos(angle) * length,
                centerY + Math.sin(angle) * length
            );
            this.ctx.stroke();
        }

        this.ctx.restore();
    }

    drawIsolation(centerX: number, centerY: number): void {
        // Isolation as concentric gray circles
        const time = this.time;
        this.ctx.save();
        this.ctx.globalAlpha = this.opacity * 0.3;
        this.ctx.strokeStyle = '#B8B8B8';
        this.ctx.lineWidth = 1;

        for (let i = 0; i < 5; i++) {
            const radius = 20 + i * 25 + Math.sin(time * 0.5 - i) * 5;

            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            this.ctx.stroke();
        }

        this.ctx.restore();
    }

    visualize(pain: any): void {
        this.visible = true;
        this.pain = pain;
        this.opacity = 0;
    }
}

/**
 * Reverie Space - Where deep questions appear
 */
class ReverieSpace {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private visible: boolean;
    private opacity: number;
    private question: string;
    private time: number;
    private stars: any[];

    constructor(canvas: HTMLCanvasElement) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d')!;
        this.visible = false;
        this.opacity = 0;
        this.question = '';
        this.time = 0;
        this.stars = [];
        this.initializeStars();
    }

    render(time: number): void {
        this.time = time;
        if (!this.visible) return;

        // Animate opacity with smooth curve
        if (this.opacity < 1) {
            this.opacity += 0.03;
        }

        // Draw reverie space with elegant design
        this.drawReverieSpace();

        // Draw question with refined typography
        if (this.question) {
            this.drawQuestion();
        }
    }

    initializeStars(): void {
        // Create subtle star field
        for (let i = 0; i < 50; i++) {
            this.stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                size: Math.random() * 1.5 + 0.5,
                brightness: Math.random(),
                twinkleSpeed: Math.random() * 0.02 + 0.01
            });
        }
    }

    drawReverieSpace(): void {
        // Draw subtle background gradient
        const gradient = this.ctx.createLinearGradient(
            0, 0,
            0, this.canvas.height
        );
        gradient.addColorStop(0, 'rgba(10, 10, 30, 0.3)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0.5)');

        this.ctx.save();
        this.ctx.globalAlpha = this.opacity * 0.2;
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.restore();

        // Draw twinkling stars
        this.drawStars();

        // Draw elegant border
        this.drawBorder();
    }

    drawStars(): void {
        this.ctx.save();
        this.ctx.globalAlpha = this.opacity * 0.6;

        this.stars.forEach(star => {
            const twinkle = Math.sin(this.time * star.twinkleSpeed + star.brightness * 10) * 0.5 + 0.5;
            const alpha = star.brightness * twinkle * this.opacity;

            this.ctx.fillStyle = '#FFFFFF';
            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            this.ctx.fill();
        });

        this.ctx.restore();
    }

    drawBorder(): void {
        this.ctx.save();
        this.ctx.globalAlpha = this.opacity * 0.3;
        this.ctx.strokeStyle = '#FFFFFF';
        this.ctx.lineWidth = 1;
        this.ctx.setLineDash([5, 5]);
        this.ctx.lineDashOffset = -this.time * 0.5;

        // Draw elegant rectangular border
        const padding = 30;
        this.ctx.strokeRect(
            padding,
            this.canvas.height - 180,
            this.canvas.width - padding * 2,
            150
        );

        this.ctx.restore();
    }

    drawQuestion(): void {
        this.ctx.save();

        // Typography with Apple-like elegance
        this.ctx.globalAlpha = this.opacity;
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.font = 'italic 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';

        // Word wrap with refined spacing
        const words = this.question.split(' ');
        const lineHeight = 30;
        const maxWidth = this.canvas.width - 80;
        let lines: string[] = [];
        let currentLine = '';

        for (let i = 0; i < words.length; i++) {
            const testLine = currentLine + words[i] + ' ';
            const metrics = this.ctx.measureText(testLine);

            if (metrics.width > maxWidth && i > 0) {
                lines.push(currentLine);
                currentLine = words[i] + ' ';
            } else {
                currentLine = testLine;
            }
        }
        lines.push(currentLine);

        // Center text vertically
        const startY = this.canvas.height - 125 - (lines.length - 1) * lineHeight / 2;

        // Draw each line with subtle shadow
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
        this.ctx.shadowBlur = 3;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 2;

        lines.forEach((line, index) => {
            this.ctx.fillText(line, this.canvas.width / 2, startY + index * lineHeight);
        });

        this.ctx.restore();
    }

    appear(): void {
        this.visible = true;
        this.opacity = 0;
    }

    setQuestion(question: string): void {
        this.question = question;
    }
}