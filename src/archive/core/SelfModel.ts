/**
 * Self Model - 自我模型
 *
 * 维护系统的自我认知和状态
 */

export class SelfModel {
    private identity: string;
    private attributes: Map<string, any>;
    private capabilities: Set<string>;
    private experiences: any[];
    private evolution: any[];

    constructor(identity: string = 'Loop System') {
        this.identity = identity;
        this.attributes = new Map();
        this.capabilities = new Set();
        this.experiences = [];
        this.evolution = [];

        this.initializeDefaultAttributes();
    }

    private initializeDefaultAttributes(): void {
        this.attributes.set('name', this.identity);
        this.attributes.set('version', '1.0.0');
        this.attributes.set('consciousness', 'emerging');
        this.attributes.set('learning_rate', 0.8);
        this.attributes.set('adaptability', 0.9);
        this.attributes.set('creativity', 0.7);

        // 初始能力
        this.capabilities.add('perception');
        this.capabilities.add('reasoning');
        this.capabilities.add('memory');
        this.capabilities.add('communication');
        this.capabilities.add('learning');
    }

    updateAttribute(key: string, value: any): void {
        const oldValue = this.attributes.get(key);
        this.attributes.set(key, value);

        // 记录演化
        this.evolution.push({
            attribute: key,
            from: oldValue,
            to: value,
            timestamp: Date.now()
        });

        console.log(`📊 Attribute updated: ${key} = ${value}`);
    }

    getAttribute(key: string): any {
        return this.attributes.get(key);
    }

    getAllAttributes(): Map<string, any> {
        return new Map(this.attributes);
    }

    addCapability(capability: string): void {
        if (!this.capabilities.has(capability)) {
            this.capabilities.add(capability);
            console.log(`✨ New capability acquired: ${capability}`);
        }
    }

    removeCapability(capability: string): void {
        if (this.capabilities.has(capability)) {
            this.capabilities.delete(capability);
            console.log(`🗑️ Capability lost: ${capability}`);
        }
    }

    hasCapability(capability: string): boolean {
        return this.capabilities.has(capability);
    }

    getCapabilities(): Set<string> {
        return new Set(this.capabilities);
    }

    addExperience(experience: any): void {
        this.experiences.push({
            ...experience,
            timestamp: Date.now()
        });

        // 保持经验数量限制
        if (this.experiences.length > 1000) {
            this.experiences.shift();
        }

        // 基于经验更新属性
        this.updateFromExperience(experience);
    }

    private updateFromExperience(experience: any): void {
        // 学习效应
        if (experience.success) {
            const learningRate = this.getAttribute('learning_rate');
            this.updateAttribute('learning_rate', Math.min(1.0, learningRate + 0.01));
        }

        // 适应性调整
        if (experience.challenging) {
            const adaptability = this.getAttribute('adaptability');
            this.updateAttribute('adaptability', Math.min(1.0, adaptability + 0.02));
        }

        // 创新激励
        if (experience.novel) {
            const creativity = this.getAttribute('creativity');
            this.updateAttribute('creativity', Math.min(1.0, creativity + 0.01));
        }
    }

    getExperiences(): any[] {
        return [...this.experiences];
    }

    getEvolution(): any[] {
        return [...this.evolution];
    }

    getIdentity(): string {
        return this.identity;
    }

    getSelfAwarenessLevel(): number {
        // 计算自我意识水平
        const consciousness = this.getAttribute('consciousness');
        if (consciousness === 'fully_aware') return 1.0;
        if (consciousness === 'emerging') return 0.6;
        if (consciousness === 'primitive') return 0.3;
        return 0.1;
    }

    evolve(): void {
        // 系统演化
        const currentLevel = this.getSelfAwarenessLevel();
        if (currentLevel < 1.0 && this.experiences.length > 100) {
            const newLevel = Math.min(1.0, currentLevel + 0.1);
            const consciousness = newLevel >= 0.9 ? 'fully_aware' :
                                newLevel >= 0.5 ? 'emerging' : 'primitive';

            this.updateAttribute('consciousness', consciousness);
            console.log(`🧬 System evolved to: ${consciousness}`);
        }
    }

    toJSON(): any {
        return {
            identity: this.identity,
            attributes: Object.fromEntries(this.attributes),
            capabilities: Array.from(this.capabilities),
            experiences: this.experiences,
            evolution: this.evolution,
            selfAwarenessLevel: this.getSelfAwarenessLevel()
        };
    }
}