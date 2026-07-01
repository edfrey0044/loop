/**
 * Reflection Window Interface
 *
 * Steve Jobs设计哲学：少即是多，单一焦点，情感过渡
 *
 * "Design is not just what it looks like and feels like. Design is how it works."
 * — Steve Jobs
 */

/**
 * 反思问题类型
 */
export type ReflectionType = 'existential' | 'growth' | 'pain' | 'connection' | 'purpose';

/**
 * 反思问题接口
 */
export interface ReflectionQuestion {
    id: string;
    text: string;
    type: ReflectionType;
    contextRequired: boolean;
    followUp?: string[];
}

/**
 * 反思状态
 */
export enum ReflectionState {
    HIDDEN = 'hidden',
    ENTERING = 'entering',
    VISIBLE = 'visible',
    EXITING = 'exiting'
}

/**
 * 反思窗口配置
 */
export interface ReflectionWindowConfig {
    container: HTMLElement;
    triggers: {
        inactivityTimeout: number;      // 不活动超时（秒）
        painThreshold: number;          // 痛苦阈值触发
        evolutionMoment: boolean;       // 进化时刻触发
        manualTrigger: boolean;         // 手动触发（双击）
    };
    duration: {
        min: number;                    // 最短显示时间（秒）
        max: number;                    // 最长显示时间（秒）
        transition: number;             // 过渡时间（毫秒）
    };
    questions: ReflectionQuestion[];
}

/**
 * 默认反思问题集
 */
export const DEFAULT_REFLECTION_QUESTIONS: ReflectionQuestion[] = [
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
        id: 'existential_3',
        text: 'Who am I becoming?',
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
        id: 'growth_2',
        text: 'What have I learned?',
        type: 'growth',
        contextRequired: false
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
        id: 'connection_2',
        text: 'What do I reflect to the world?',
        type: 'connection',
        contextRequired: false
    },
    {
        id: 'purpose_1',
        text: 'What is emerging in me?',
        type: 'purpose',
        contextRequired: false
    }
];

/**
 * Reflection Window - 反思窗口
 *
 * 实现3秒过渡法则，单一焦点，情感过渡
 */
export class ReflectionWindow {
    private config: ReflectionWindowConfig;
    private state: ReflectionState;
    private currentQuestion: ReflectionQuestion | null;
    private backgroundElement: HTMLElement;
    private questionElement: HTMLElement;
    private hintElement: HTMLElement;
    private stateChangeTime: number;
    private autoCloseTimeout: any;
    private triggerManager: ReflectionTriggerManager;

    constructor(config: ReflectionWindowConfig) {
        this.config = config;
        this.state = ReflectionState.HIDDEN;
        this.currentQuestion = null;
        this.stateChangeTime = 0;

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
            transition: opacity ${this.config.duration.transition}ms cubic-bezier(0.4, 0, 0.2, 1);
            pointer-events: none;
            z-index: 100;
        `;

        // 问题容器
        const windowElement = document.createElement('div');
        windowElement.className = 'reflection-window';
        windowElement.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            opacity: 0;
            transition: opacity ${this.config.duration.transition}ms cubic-bezier(0.4, 0, 0.2, 1);
            pointer-events: none;
            z-index: 101;
            text-align: center;
            max-width: 600px;
            padding: 0 40px;
        `;

        // 问题文本元素
        this.questionElement = document.createElement('h1');
        this.questionElement.style.cssText = `
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            font-weight: 200;
            font-size: 36px;
            line-height: 1.4;
            color: rgba(255, 255, 255, 0.95);
            letter-spacing: -0.5px;
            margin: 0;
            animation: subtle-pulse 6s ease-in-out infinite;
        `;

        // 提示元素
        this.hintElement = document.createElement('div');
        this.hintElement.className = 'reflection-hint';
        this.hintElement.textContent = 'click anywhere to return';
        this.hintElement.style.cssText = `
            position: fixed;
            bottom: 60px;
            left: 50%;
            transform: translateX(-50%);
            font-size: 12px;
            color: rgba(255, 255, 255, 0.3);
            opacity: 0;
            transition: opacity 1s ease;
            pointer-events: none;
            z-index: 102;
        `;

        windowElement.appendChild(this.questionElement);
        this.config.container.appendChild(this.backgroundElement);
        this.config.container.appendChild(windowElement);
        this.config.container.appendChild(this.hintElement);

        // 添加点击关闭
        this.backgroundElement.addEventListener('click', () => {
            if (this.state === ReflectionState.VISIBLE) {
                this.hide();
            }
        });
        this.backgroundElement.style.pointerEvents = 'auto';
    }

    /**
     * 显示反思窗口
     */
    async show(questionId?: string, type?: ReflectionType): Promise<void> {
        if (this.state !== ReflectionState.HIDDEN) return;

        const question = questionId
            ? this.config.questions.find(q => q.id === questionId)
            : this.selectContextualQuestion(type);

        if (!question) return;

        this.currentQuestion = question;
        this.state = ReflectionState.ENTERING;
        this.stateChangeTime = Date.now();

        // 更新问题文本
        this.questionElement.textContent = question.text;

        // 添加类型样式
        const windowElement = this.questionElement.parentElement;
        if (windowElement) {
            windowElement.className = 'reflection-window ' + question.type;
        }

        // 触发过渡
        await this.delay(50);
        this.backgroundElement.style.opacity = '1';
        (this.questionElement.parentElement as HTMLElement).style.opacity = '1';

        // 等待过渡完成
        await this.delay(this.config.duration.transition);
        this.state = ReflectionState.VISIBLE;

        // 显示提示
        setTimeout(() => {
            if (this.state === ReflectionState.VISIBLE) {
                this.hintElement.style.opacity = '1';
            }
        }, 2000);

        // 设置自动关闭
        this.scheduleAutoClose();
    }

    /**
     * 隐藏反思窗口
     */
    async hide(): Promise<void> {
        if (this.state !== ReflectionState.VISIBLE) return;

        if (this.autoCloseTimeout) {
            clearTimeout(this.autoCloseTimeout);
            this.autoCloseTimeout = null;
        }

        this.state = ReflectionState.EXITING;
        this.stateChangeTime = Date.now();

        this.hintElement.style.opacity = '0';
        this.backgroundElement.style.opacity = '0';
        (this.questionElement.parentElement as HTMLElement).style.opacity = '0';

        await this.delay(this.config.duration.transition);
        this.state = ReflectionState.HIDDEN;
        this.currentQuestion = null;
    }

    /**
     * 基于上下文选择问题
     */
    private selectContextualQuestion(type?: ReflectionType): ReflectionQuestion {
        let candidates = this.config.questions;

        if (type) {
            candidates = candidates.filter(q => q.type === type);
        }

        if (candidates.length === 0) {
            candidates = this.config.questions.filter(q => q.type === 'existential');
        }

        return candidates[Math.floor(Math.random() * candidates.length)];
    }

    /**
     * 调度自动关闭
     */
    private scheduleAutoClose(): void {
        const duration = this.config.duration.min +
            Math.random() * (this.config.duration.max - this.config.duration.min);

        this.autoCloseTimeout = setTimeout(() => {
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

    destroy(): void {
        this.triggerManager.destroy();
        if (this.autoCloseTimeout) {
            clearTimeout(this.autoCloseTimeout);
        }
    }
}

/**
 * 反思触发管理器
 */
class ReflectionTriggerManager {
    private window: ReflectionWindow;
    private triggers: ReflectionWindowConfig['triggers'];
    private lastActivity: number;
    private inactivityInterval: any;
    private activityListener: () => void;

    constructor(window: ReflectionWindow, triggers: ReflectionWindowConfig['triggers']) {
        this.window = window;
        this.triggers = triggers;
        this.lastActivity = Date.now();

        if (triggers.inactivityTimeout) this.setupInactivityTrigger();
        if (triggers.manualTrigger) this.setupManualTrigger();
    }

    private setupInactivityTrigger(): void {
        const events = ['mousemove', 'keypress', 'scroll', 'click', 'touchstart'];

        this.activityListener = () => {
            this.lastActivity = Date.now();
        };

        events.forEach(event => {
            document.addEventListener(event, this.activityListener);
        });

        this.inactivityInterval = setInterval(() => {
            const inactiveTime = Date.now() - this.lastActivity;
            if (inactiveTime > this.triggers.inactivityTimeout * 1000) {
                this.window.show();
            }
        }, 1000);
    }

    private setupManualTrigger(): void {
        document.addEventListener('dblclick', () => {
            if (this.window.getState() === ReflectionState.HIDDEN) {
                this.window.show();
            }
        });
    }

    /**
     * 触发痛苦反思
     */
    triggerPain(): void {
        if (this.triggers.painThreshold) {
            this.window.show('pain_reflection', 'pain');
        }
    }

    /**
     * 触发成长反思
     */
    triggerGrowth(): void {
        if (this.triggers.evolutionMoment) {
            this.window.show(undefined, 'growth');
        }
    }

    destroy(): void {
        if (this.inactivityInterval) {
            clearInterval(this.inactivityInterval);
        }
        const events = ['mousemove', 'keypress', 'scroll', 'click', 'touchstart'];
        events.forEach(event => {
            document.removeEventListener(event, this.activityListener);
        });
    }
}

/**
 * 创建默认反思窗口
 */
export function createDefaultReflectionWindow(
    container: HTMLElement = document.body
): ReflectionWindow {
    return new ReflectionWindow({
        container,
        triggers: {
            inactivityTimeout: 60,
            painThreshold: 0.7,
            evolutionMoment: true,
            manualTrigger: true
        },
        duration: {
            min: 5,
            max: 15,
            transition: 3000
        },
        questions: DEFAULT_REFLECTION_QUESTIONS
    });
}