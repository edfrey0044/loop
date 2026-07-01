/**
 * Self Evolution System - 自我进化系统
 *
 * 协调整个自我模型进化过程，包括进化循环、历史记录和报告生成
 */
import { SelfModelManager, SelfStatement, EvolutionTrigger, EvolutionHistory, EvolutionReport, SelfModelStatus } from '../types/TeamTypes';

export class SelfEvolutionSystem {
    private manager: SelfModelManager;
    private history: EvolutionHistory[] = [];

    constructor() {
        this.manager = new SelfModelManager();
    }

    /**
     * 主循环：检查进化机会
     */
    evolutionCycle(): void {
        const allStatements = this.manager.getAllStatements();

        for (const statement of allStatements) {
            // 1. 检查反思触发
            const reflectionTrigger = this.manager.getReflectionTrigger().checkForReflection(statement);
            if (reflectionTrigger) {
                const evolved = this.manager.triggerEvolution(
                    statement.id,
                    reflectionTrigger
                );
                if (evolved) {
                    this.recordEvolution(statement, evolved, 'reflection');
                }
            }
        }
    }

    /**
     * 记录进化历史
     */
    private recordEvolution(old: SelfStatement, newStatement: SelfStatement, trigger: string): void {
        const record: EvolutionHistory = {
            timestamp: Date.now(),
            oldStatement: old,
            newStatement,
            trigger,
            similarity: this.calculateSimilarity(old.content, newStatement.content)
        };

        this.history.push(record);
    }

    /**
     * 计算相似度
     */
    private calculateSimilarity(text1: string, text2: string): number {
        // 简单的词汇重叠度计算
        const words1 = text1.toLowerCase().split(' ');
        const words2 = text2.toLowerCase().split(' ');

        const intersection = words1.filter(word => words2.includes(word));
        const union = [...new Set([...words1, ...words2])];

        return intersection.length / union.length;
    }

    /**
     * 获取进化报告
     */
    getEvolutionReport(): EvolutionReport {
        return {
            totalEvolution: this.history.length,
            averageSimilarity: this.calculateAverageSimilarity(),
            mostEvolvedStatement: this.findMostEvolvedStatement(),
            evolutionTrend: this.analyzeEvolutionTrend()
        };
    }

    /**
     * 计算平均相似度
     */
    private calculateAverageSimilarity(): number {
        if (this.history.length === 0) return 0;

        const total = this.history.reduce((sum, record) =>
            sum + record.similarity, 0
        );

        return total / this.history.length;
    }

    /**
     * 找到进化最多的陈述
     */
    private findMostEvolvedStatement(): SelfStatement | null {
        const statements = this.manager.getAllStatements();

        return statements.reduce((most, current) => {
            const currentEvolution = current.evolution.length;
            const mostEvolution = most?.evolution.length || 0;

            return currentEvolution > mostEvolution ? current : most;
        }, null as SelfStatement | null);
    }

    /**
     * 分析进化趋势
     */
    private analyzeEvolutionTrend(): 'increasing' | 'decreasing' | 'stable' {
        if (this.history.length < 2) return 'stable';

        const recent = this.history.slice(-5);
        const similarities = recent.map(r => r.similarity);

        const trend = similarities.reduce((sum, val, i) => {
            if (i === 0) return 0;
            return sum + (val - similarities[i - 1]);
        }, 0);

        if (trend > 0.1) return 'increasing';
        if (trend < -0.1) return 'decreasing';
        return 'stable';
    }

    /**
     * 获取自我模型状态
     */
    getSelfModelStatus(): SelfModelStatus {
        return this.manager.getSelfModelStatus();
    }

    /**
     * 添加自我陈述
     */
    addStatement(content: string, context: string): SelfStatement {
        return this.manager.addStatement(content, context);
    }

    /**
     * 触发进化
     */
    triggerEvolution(statementId: string, trigger: EvolutionTrigger): SelfStatement | null {
        return this.manager.triggerEvolution(statementId, trigger);
    }

    /**
     * 获取所有陈述
     */
    getAllStatements(): SelfStatement[] {
        return this.manager.getAllStatements();
    }

    /**
     * 获取进化历史
     */
    getEvolutionHistory(): EvolutionHistory[] {
        return [...this.history];
    }

    /**
     * 重置系统
     */
    reset(): void {
        this.history = [];
        this.manager = new SelfModelManager();
    }
}