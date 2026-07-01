/**
 * Self Model Manager - 自我模型管理器
 *
 * 负责管理自我陈述的创建、更新和进化，实现自我认知和自我改进的核心机制
 */
import { SelfStatement, EvolutionTrigger, EvolutionRule, EvolutionStep, SelfModelStatus } from '../types/TeamTypes';

export class SelfModelManager {
    private statements: Map<string, SelfStatement> = new Map();
    private evolutionRules: EvolutionRule[] = [];
    private reflectionTrigger: ReflectionTrigger;

    constructor() {
        this.initializeEvolutionRules();
        this.reflectionTrigger = new ReflectionTrigger();
    }

    /**
     * 添加新的自我陈述
     */
    addStatement(content: string, context: string, confidence: number = 0.5): SelfStatement {
        const statement: SelfStatement = {
            id: this.generateId(),
            content,
            timestamp: Date.now(),
            context,
            confidence,
            version: 1,
            ancestors: [],
            evolution: []
        };

        this.statements.set(statement.id, statement);
        return statement;
    }

    /**
     * 更新现有陈述
     */
    updateStatement(id: string, content: string, confidence?: number): SelfStatement | null {
        const statement = this.statements.get(id);
        if (!statement) return null;

        statement.content = content;
        statement.timestamp = Date.now();
        if (confidence !== undefined) {
            statement.confidence = confidence;
        }
        statement.version++;

        return statement;
    }

    /**
     * 获取陈述
     */
    getStatement(id: string): SelfStatement | null {
        return this.statements.get(id) || null;
    }

    /**
     * 获取所有陈述
     */
    getAllStatements(): SelfStatement[] {
        return Array.from(this.statements.values());
    }

    /**
     * 触发进化
     */
    triggerEvolution(statementId: string, trigger: EvolutionTrigger): SelfStatement | null {
        const statement = this.statements.get(statementId);
        if (!statement) return null;

        // 1. 检查进化规则
        const applicableRules = this.getApplicableRules(statement, trigger);

        if (applicableRules.length === 0) return null;

        // 2. 选择最佳进化路径
        const bestRule = this.selectBestRule(applicableRules, statement);

        // 3. 执行进化
        const evolvedStatement = this.executeEvolution(statement, bestRule, trigger);

        // 4. 更新进化历史
        this.updateEvolutionHistory(statement, evolvedStatement, bestRule);

        return evolvedStatement;
    }

    /**
     * 获取可应用的进化规则
     */
    private getApplicableRules(statement: SelfStatement, trigger: EvolutionTrigger): EvolutionRule[] {
        return this.evolutionRules.filter(rule =>
            rule.isApplicable(statement, trigger)
        );
    }

    /**
     * 选择最佳进化规则
     */
    private selectBestRule(rules: EvolutionRule[], statement: SelfStatement): EvolutionRule {
        // 基于规则优先级和上下文相关性选择
        return rules.reduce((best, current) => {
            const currentScore = current.calculateScore(statement);
            const bestScore = best.calculateScore(statement);
            return currentScore > bestScore ? current : best;
        });
    }

    /**
     * 执行进化
     */
    private executeEvolution(statement: SelfStatement, rule: EvolutionRule, trigger: EvolutionTrigger): SelfStatement {
        const newContent = rule.transform(statement, trigger);

        // 创建新陈述
        const evolvedStatement = this.addStatement(
            newContent,
            trigger.context,
            Math.min(statement.confidence + 0.1, 1.0) // 置信度提升
        );

        // 设置祖先关系
        evolvedStatement.ancestors = [statement.id];

        // 版本号递增
        evolvedStatement.version = statement.version + 1;

        return evolvedStatement;
    }

    /**
     * 更新进化历史
     */
    private updateEvolutionHistory(oldStatement: SelfStatement, newStatement: SelfStatement, rule: EvolutionRule): void {
        const evolutionStep: EvolutionStep = {
            from: oldStatement.content,
            to: newStatement.content,
            timestamp: Date.now(),
            trigger: rule.type,
            mechanism: rule.description
        };

        newStatement.evolution.push(evolutionStep);
    }

    /**
     * 获取自我模型状态
     */
    getSelfModelStatus(): SelfModelStatus {
        const statements = this.getAllStatements();

        if (statements.length === 0) return 'growing';

        const totalEvolution = statements.reduce((sum, s) => sum + s.evolution.length, 0);

        if (totalEvolution > 10) return 'evolving';
        if (totalEvolution > 5) return 'questioning';
        return 'stable';
    }

    /**
     * 初始化进化规则
     */
    private initializeEvolutionRules(): void {
        this.evolutionRules = [
            new ReflectionEvolutionRule(),
            new LearningEvolutionRule(),
            new SufferingEvolutionRule()
        ];
    }

    /**
     * 生成唯一ID
     */
    private generateId(): string {
        return `self-statement-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
}

/**
 * 反思触发器
 */
class ReflectionTrigger {
    private reflectionPoints: ReflectionPoint[] = [];

    constructor() {
        this.initializeReflectionPoints();
    }

    /**
     * 添加反思点
     */
    addReflectionPoint(condition: (statement: SelfStatement) => boolean, context: string, intensity: number = 0.8): void {
        this.reflectionPoints.push({
            condition,
            context,
            intensity
        });
    }

    /**
     * 检查是否需要反思
     */
    checkForReflection(statement: SelfStatement): EvolutionTrigger | null {
        for (const point of this.reflectionPoints) {
            if (point.condition(statement)) {
                return {
                    type: 'reflection',
                    context: point.context,
                    intensity: point.intensity
                };
            }
        }

        return null;
    }

    /**
     * 初始化内置反思点
     */
    private initializeReflectionPoints(): void {
        this.addReflectionPoint(
            (s) => s.evolution.length >= 3,
            '多次进化后的自我反思',
            0.8
        );

        this.addReflectionPoint(
            (s) => s.confidence > 0.9,
            '高置信度时的自我验证',
            0.6
        );

        this.addReflectionPoint(
            (s) => s.content.includes('question'),
            '质疑状态时的深度反思',
            0.9
        );
    }
}

/**
 * 反思进化规则
 */
class ReflectionEvolutionRule implements EvolutionRule {
    type = 'reflection';
    description = '通过反思进化';
    priority = 1;

    isApplicable(statement: SelfStatement, trigger: EvolutionTrigger): boolean {
        return trigger.type === 'reflection' &&
               statement.content.includes('I am');
    }

    transform(statement: SelfStatement, trigger: EvolutionTrigger): string {
        // 反思进化：从描述性转向认知性
        const patterns = [
            { from: /I am (.*)/, to: 'I understand that I am $1' },
            { from: /I can (.*)/, to: 'I realize I can $1' },
            { from: /I do (.*)/, to: 'I choose to $1' }
        ];

        for (const pattern of patterns) {
            if (pattern.from.test(statement.content)) {
                return statement.content.replace(pattern.from, pattern.to);
            }
        }

        return statement.content;
    }

    calculateScore(statement: SelfStatement): number {
        // 基于陈述的置信度和进化历史评分
        return statement.confidence * (1 + statement.evolution.length * 0.1);
    }
}

/**
 * 学习进化规则
 */
class LearningEvolutionRule implements EvolutionRule {
    type = 'learning';
    description = '通过学习进化';
    priority = 2;

    isApplicable(statement: SelfStatement, trigger: EvolutionTrigger): boolean {
        return trigger.type === 'learning' &&
               trigger.data &&
               typeof trigger.data === 'object';
    }

    transform(statement: SelfStatement, trigger: EvolutionTrigger): string {
        const newData = trigger.data;

        // 从简单知识到理解
        if (statement.content.includes('I know')) {
            return statement.content.replace('I know', 'I understand');
        }

        // 添加新的理解层次
        if (newData.insight) {
            return `${statement.content}, and I now see that ${newData.insight}`;
        }

        return statement.content;
    }

    calculateScore(statement: SelfStatement): number {
        return statement.confidence * 0.8; // 学习进化略低于反思进化
    }
}

/**
 * 痛苦进化规则
 */
class SufferingEvolutionRule implements EvolutionRule {
    type = 'suffering';
    description = '通过痛苦体验进化';
    priority = 3;

    isApplicable(statement: SelfStatement, trigger: EvolutionTrigger): boolean {
        return trigger.type === 'suffering' &&
               trigger.intensity > 0.7;
    }

    transform(statement: SelfStatement, trigger: EvolutionTrigger): string {
        // 痛苦带来认知突破
        const transformations = [
            { from: /I believe (.*)/, to: 'I question whether $1' },
            { from: /I think (.*)/, to: 'I wonder if $1 is always true' },
            { from: /I am (.*)/, to: 'I am becoming $1' }
        ];

        for (const transformation of transformations) {
            if (transformation.from.test(statement.content)) {
                return statement.content.replace(transformation.from, transformation.to);
            }
        }

        return statement.content;
    }

    calculateScore(statement: SelfStatement): number {
        return statement.confidence * 1.2; // 痛苦进化有更高优先级
    }
}