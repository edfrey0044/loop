/**
 * Pattern Analyzer - 模式分析器
 *
 * 集成所有分析器，提供综合的团队行为模式分析
 */

import { Pattern, TemporalPattern, InteractionPattern, DecisionPattern, EmotionalPattern, Team } from '../types/TeamTypes';
import { Memory, Query } from '../types/MemoryTypes';
import { MemorySystem } from '../core/MemorySystem';
import { TemporalPatternAnalyzer } from './TemporalPatternAnalyzer';
import { InteractionPatternAnalyzer } from './InteractionPatternAnalyzer';
import { DecisionPatternAnalyzer } from './DecisionPatternAnalyzer';
import { EmotionalPatternAnalyzer } from './EmotionalPatternAnalyzer';

export class PatternAnalyzer {
    private memorySystem: MemorySystem;
    private temporalAnalyzer: TemporalPatternAnalyzer;
    private interactionAnalyzer: InteractionPatternAnalyzer;
    private decisionAnalyzer: DecisionPatternAnalyzer;
    private emotionalAnalyzer: EmotionalPatternAnalyzer;

    constructor(memorySystem: MemorySystem) {
        this.memorySystem = memorySystem;
        this.temporalAnalyzer = new TemporalPatternAnalyzer(memorySystem);
        this.interactionAnalyzer = new InteractionPatternAnalyzer(memorySystem);
        this.decisionAnalyzer = new DecisionPatternAnalyzer(memorySystem);
        this.emotionalAnalyzer = new EmotionalPatternAnalyzer(memorySystem);
    }

    /**
     * 执行完整的模式分析
     */
    async analyzeTeamPatterns(teamId: string, timeframe: { start: number; end: number }): Promise<PatternAnalysisResult> {
        const result: PatternAnalysisResult = {
            teamId,
            timeframe,
            timestamp: Date.now(),
            temporalPatterns: [],
            interactionPatterns: [],
            decisionPatterns: [],
            emotionalPatterns: [],
            crossDomainInsights: [],
            recommendations: [],
            summary: '',
            confidence: 0
        };

        try {
            // 时间模式分析
            result.temporalPatterns = await this.temporalAnalyzer.detectCyclicalPatterns(teamId, timeframe);
            result.temporalPatterns.push(...await this.temporalAnalyzer.detectTrends(teamId, timeframe));

            // 交互模式分析
            result.interactionPatterns = await this.interactionAnalyzer.detectCentralityPatterns(teamId, timeframe);
            result.interactionPatterns.push(...await this.interactionAnalyzer.detectCommunityPatterns(teamId, timeframe));
            result.interactionPatterns.push(...await this.interactionAnalyzer.detectFlowPatterns(teamId, timeframe));
            result.interactionPatterns.push(...await this.interactionAnalyzer.detectInteractionTypePatterns(teamId, timeframe));

            // 决策模式分析
            result.decisionPatterns = await this.decisionAnalyzer.detectSpeedPatterns(teamId, timeframe);
            result.decisionPatterns.push(...await this.decisionAnalyzer.detectQualityPatterns(teamId, timeframe));
            result.decisionPatterns.push(...await this.decisionAnalyzer.detectStylePatterns(teamId, timeframe));
            result.decisionPatterns.push(...await this.decisionAnalyzer.detectImpactPatterns(teamId, timeframe));

            // 情绪模式分析
            result.emotionalPatterns = await this.emotionalAnalyzer.detectTrajectoryPatterns(teamId, timeframe);
            result.emotionalPatterns.push(...await this.emotionalAnalyzer.detectContagionPatterns(teamId, timeframe));
            result.emotionalPatterns.push(...await this.emotionalAnalyzer.detectTriggerPatterns(teamId, timeframe));
            result.emotionalPatterns.push(...await this.emotionalAnalyzer.detectResiliencePatterns(teamId, timeframe));

            // 生成跨领域洞察
            result.crossDomainInsights = this.generateCrossDomainInsights(result);

            // 生成建议
            result.recommendations = this.generateRecommendations(result);

            // 生成总结
            result.summary = this.generateSummary(result);

            // 计算整体置信度
            result.confidence = this.calculateOverallConfidence(result);

            return result;

        } catch (error) {
            console.error('Pattern analysis failed:', error);
            throw new Error(`Pattern analysis failed: ${error.message}`);
        }
    }

    /**
     * 生成跨领域洞察
     */
    private generateCrossDomainInsights(result: PatternAnalysisResult): string[] {
        const insights: string[] = [];

        // 分析时间与交互的交叉影响
        insights.push(...this.analyzeTemporalInteractionInterplay(result));

        // 分析决策与情绪的交叉影响
        insights.push(...this.analyzeDecisionEmotionInterplay(result));

        // 分析交互与决策的交叉影响
        insights.push(...this.analyzeInteractionDecisionInterplay(result));

        // 分析时间与情绪的交叉影响
        insights.push(...this.analyzeTemporalEmotionInterplay(result));

        // 分析所有领域的综合健康度
        insights.push(this.analyzeOverallHealth(result));

        return insights;
    }

    /**
     * 生成建议
     */
    private generateRecommendations(result: PatternAnalysisResult): string[] {
        const recommendations: string[] = [];

        // 基于时间模式的建议
        recommendations.push(...this.generateTemporalRecommendations(result));

        // 基于交互模式的建议
        recommendations.push(...this.generateInteractionRecommendations(result));

        // 基于决策模式的建议
        recommendations.push(...this.generateDecisionRecommendations(result));

        // 基于情绪模式的建议
        recommendations.push(...this.generateEmotionalRecommendations(result));

        // 基于跨领域洞察的建议
        recommendations.push(...this.generateCrossDomainRecommendations(result));

        return recommendations;
    }

    /**
     * 生成总结
     */
    private generateSummary(result: PatternAnalysisResult): string {
        const totalPatterns = result.temporalPatterns.length +
                            result.interactionPatterns.length +
                            result.decisionPatterns.length +
                            result.emotionalPatterns.length;

        const highConfidencePatterns = [
            ...result.temporalPatterns.filter(p => p.confidence > 0.8),
            ...result.interactionPatterns.filter(p => p.confidence > 0.8),
            ...result.decisionPatterns.filter(p => p.confidence > 0.8),
            ...result.emotionalPatterns.filter(p => p.confidence > 0.8)
        ];

        const domainCount = [
            result.temporalPatterns.length > 0 ? 1 : 0,
            result.interactionPatterns.length > 0 ? 1 : 0,
            result.decisionPatterns.length > 0 ? 1 : 0,
            result.emotionalPatterns.length > 0 ? 1 : 0
        ].filter(Boolean).length;

        let summary = `团队模式分析完成，共识别 ${totalPatterns} 个模式，覆盖 ${domainCount} 个分析领域。\n`;
        summary += `高置信度模式 ${highConfidencePatterns.length} 个，整体置信度 ${result.confidence.toFixed(2)}。\n\n`;

        // 按领域总结
        if (result.temporalPatterns.length > 0) {
            summary += `时间维度：${this.summarizeTemporalPatterns(result.temporalPatterns)}\n`;
        }

        if (result.interactionPatterns.length > 0) {
            summary += `交互维度：${this.summarizeInteractionPatterns(result.interactionPatterns)}\n`;
        }

        if (result.decisionPatterns.length > 0) {
            summary += `决策维度：${this.summarizeDecisionPatterns(result.decisionPatterns)}\n`;
        }

        if (result.emotionalPatterns.length > 0) {
            summary += `情绪维度：${this.summarizeEmotionalPatterns(result.emotionalPatterns)}\n`;
        }

        if (result.crossDomainInsights.length > 0) {
            summary += `\n关键洞察：${result.crossDomainInsights[0]}\n`;
        }

        if (result.recommendations.length > 0) {
            summary += `\n首要建议：${result.recommendations[0]}\n`;
        }

        return summary;
    }

    /**
     * 计算整体置信度
     */
    private calculateOverallConfidence(result: PatternAnalysisResult): number {
        const allPatterns = [
            ...result.temporalPatterns,
            ...result.interactionPatterns,
            ...result.decisionPatterns,
            ...result.emotionalPatterns
        ];

        if (allPatterns.length === 0) return 0;

        const avgConfidence = allPatterns.reduce((sum, p) => sum + p.confidence, 0) / allPatterns.length;
        const confidenceBoost = result.crossDomainInsights.length * 0.05;
        const penalty = Math.max(0, (10 - allPatterns.length) * 0.02);

        return Math.max(0, Math.min(1, avgConfidence + confidenceBoost - penalty));
    }

    /**
     * 分析时间与交互的交叉影响
     */
    private analyzeTemporalInteractionInterplay(result: PatternAnalysisResult): string[] {
        const insights: string[] = [];

        const fastDecisions = result.decisionPatterns.filter(p =>
            p.description.includes('fast') || p.description.includes('quick')
        );
        const frequentInteractions = result.interactionPatterns.filter(p =>
            p.description.includes('frequent') || p.description.includes('high')
        );

        if (fastDecisions.length > 0 && frequentInteractions.length > 0) {
            insights.push('团队倾向于快速决策且交互频繁，这可能反映了高效协作但也可能导致决策质量下降。建议在关键决策上增加反思时间。');
        }

        const cyclicalPatterns = result.temporalPatterns.filter(p =>
            p.type === 'cyclical'
        );
        const centralPersons = result.interactionPatterns.filter(p =>
            p.description.includes('核心') || p.description.includes('centrality')
        );

        if (cyclicalPatterns.length > 0 && centralPersons.length > 0) {
            insights.push('团队存在周期性行为模式，且某些成员处于中心位置。建议确保关键任务轮换，避免过度依赖特定成员。');
        }

        return insights;
    }

    /**
     * 分析决策与情绪的交叉影响
     */
    private analyzeDecisionEmotionInterplay(result: PatternAnalysisResult): string[] {
        const insights: string[] = [];

        const highRiskDecisions = result.decisionPatterns.filter(p =>
            p.description.includes('high-risk') || p.description.includes('risk')
        );
        const volatileEmotions = result.emotionalPatterns.filter(p =>
            p.description.includes('volatile') || p.description.includes('波动')
        );

        if (highRiskDecisions.length > 0 && volatileEmotions.length > 0) {
            insights.push('团队倾向于高风险决策且情绪波动较大，建议在重大决策前进行情绪评估，必要时引入冷静期。');
        }

        const qualityDecisions = result.decisionPatterns.filter(p =>
            p.description.includes('high-quality') || p.description.includes('success')
        );
        const stableEmotions = result.emotionalPatterns.filter(p =>
            p.description.includes('stable') || p.description.includes('稳定性')
        );

        if (qualityDecisions.length > 0 && stableEmotions.length > 0) {
            insights.push('团队决策质量较高且情绪稳定，这是一个积极的信号。建议继续保持这种状态，并记录最佳实践。');
        }

        return insights;
    }

    /**
     * 分析交互与决策的交叉影响
     */
    private analyzeInteractionDecisionInterplay(result: PatternAnalysisResult): string[] {
        const insights: string[] = [];

        const consensusDecisions = result.decisionPatterns.filter(p =>
            p.description.includes('consensus') || p.description.includes('协作')
        );
        const collaborativeInteractions = result.interactionPatterns.filter(p =>
            p.description.includes('collaboration') || p.description.includes('community')
        );

        if (consensusDecisions.length > 0 && collaborativeInteractions.length > 0) {
            insights.push('团队采用共识决策模式且协作紧密，有利于创新和包容性。但需要关注决策效率，避免过度民主导致的延迟。');
        }

        const centralizedDecisions = result.decisionPatterns.filter(p =>
            p.description.includes('leader') || p.description.includes('centralized')
        );
        const hierarchicalInteractions = result.interactionPatterns.filter(p =>
            p.description.includes('hierarchy') || p.description.includes('centrality')
        );

        if (centralizedDecisions.length > 0 && hierarchicalInteractions.length > 0) {
            insights.push('团队采用集中决策模式且存在明显层级结构，这有助于快速执行但可能限制基层创新。建议增加反馈渠道。');
        }

        return insights;
    }

    /**
     * 分析时间与情绪的交叉影响
     */
    private analyzeTemporalEmotionInterplay(result: PatternAnalysisResult): string[] {
        const insights: string[] = [];

        const morningPatterns = result.temporalPatterns.filter(p =>
            p.description.includes('morning') || p.description.includes('上午')
        );
        const positiveEmotions = result.emotionalPatterns.filter(p =>
            p.description.includes('positive') || p.description.includes('积极')
        );

        if (morningPatterns.length > 0 && positiveEmotions.length > 0) {
            insights.push('团队上午活动频繁且情绪积极，建议将重要会议和决策安排在上午时段。');
        }

        const endOfWeekPatterns = result.temporalPatterns.filter(p =>
            p.description.includes('Friday') || p.description.includes('周末')
        );
        const decliningEmotions = result.emotionalPatterns.filter(p =>
            p.description.includes('declining') || p.description.includes('下降')
        );

        if (endOfWeekPatterns.length > 0 && decliningEmotions.length > 0) {
            insights.push('团队在周末前情绪呈下降趋势，建议周五安排轻松的团队建设活动或提前规划下周目标以提升士气。');
        }

        return insights;
    }

    /**
     * 分析整体健康度
     */
    private analyzeOverallHealth(result: PatternAnalysisResult): string {
        const healthIndicators = {
            temporal: result.temporalPatterns.length > 0,
            interaction: result.interactionPatterns.length > 0,
            decision: result.decisionPatterns.length > 0,
            emotional: result.emotionalPatterns.length > 0
        };

        const positivePatterns = [
            ...result.temporalPatterns.filter(p => p.description.includes('positive') || p.description.includes('稳定')),
            ...result.interactionPatterns.filter(p => p.description.includes('collaboration') || p.description.includes('community')),
            ...result.decisionPatterns.filter(p => p.description.includes('success') || p.description.includes('high-quality')),
            ...result.emotionalPatterns.filter(p => p.description.includes('stable') || p.description.includes('positive'))
        ].length;

        const negativePatterns = [
            ...result.temporalPatterns.filter(p => p.description.includes('volatile') || p.description.includes('anomaly')),
            ...result.interactionPatterns.filter(p => p.description.includes('isolation') || p.description.includes('peripheral')),
            ...result.decisionPatterns.filter(p => p.description.includes('failure') || p.description.includes('slow')),
            ...result.emotionalPatterns.filter(p => p.description.includes('volatile') || p.description.includes('negative'))
        ].length;

        const ratio = positivePatterns / Math.max(1, positivePatterns + negativePatterns);

        if (ratio > 0.7) {
            return '团队整体健康度良好，各维度表现均衡且积极。';
        } else if (ratio > 0.5) {
            return '团队整体健康度中等，某些领域需要关注和改进。';
        } else {
            return '团队整体健康度偏低，需要系统性地关注多个领域的问题。';
        }
    }

    /**
     * 生成时间维度建议
     */
    private generateTemporalRecommendations(result: PatternAnalysisResult): string[] {
        const recommendations: string[] = [];

        const slowPatterns = result.temporalPatterns.filter(p =>
            p.description.includes('slow') || p.description.includes('延迟')
        );

        if (slowPatterns.length > 0) {
            recommendations.push('考虑优化时间管理，实施更高效的工作流程，如每日站会或番茄工作法。');
        }

        const anomalyPatterns = result.temporalPatterns.filter(p =>
            p.type === 'anomaly'
        );

        if (anomalyPatterns.length > 0) {
            recommendations.push('建立异常行为预警机制，及时发现并纠正偏离常态的时间模式。');
        }

        const irregularPatterns = result.temporalPatterns.filter(p =>
            p.description.includes('irregular') || p.description.includes('不规律')
        );

        if (irregularPatterns.length > 0) {
            recommendations.push('建立更规律的工作节奏，明确里程碑和截止日期，减少临时性干扰。');
        }

        return recommendations;
    }

    /**
     * 生成交互维度建议
     */
    private generateInteractionRecommendations(result: PatternAnalysisResult): string[] {
        const recommendations: string[] = [];

        const centralPatterns = result.interactionPatterns.filter(p =>
            p.description.includes('central') || p.description.includes('核心')
        );

        if (centralPatterns.length > 0) {
            recommendations.push('识别并培养更多的关键人物，避免决策过度集中在少数成员身上。');
        }

        const isolatedPatterns = result.interactionPatterns.filter(p =>
            p.description.includes('isolated') || p.description.includes('边缘')
        );

        if (isolatedPatterns.length > 0) {
            recommendations.push('采取措施促进边缘成员的参与，如建立轮值制度或专门的贡献机制。');
        }

        const communityPatterns = result.interactionPatterns.filter(p =>
            p.type === 'community'
        );

        if (communityPatterns.length > 0) {
            recommendations.push('支持现有社区发展，同时鼓励跨社区协作，打破信息孤岛。');
        }

        return recommendations;
    }

    /**
     * 生成决策维度建议
     */
    private generateDecisionRecommendations(result: PatternAnalysisResult): string[] {
        const recommendations: string[] = [];

        const slowDecisions = result.decisionPatterns.filter(p =>
            p.description.includes('slow') || p.description.includes('延迟')
        );

        if (slowDecisions.length > 0) {
            recommendations.push('建立快速决策机制，明确决策权限和时限，对于低风险事项实行自动批准。');
        }

        const lowQualityDecisions = result.decisionPatterns.filter(p =>
            p.description.includes('low-quality') || p.description.includes('failure')
        );

        if (lowQualityDecisions.length > 0) {
            recommendations.push('增加决策审查环节，收集更多数据和建议，必要时引入外部视角。');
        }

        const inconsistentDecisions = result.decisionPatterns.filter(p =>
            p.description.includes('inconsistent') || p.description.includes('不一致')
        );

        if (inconsistentDecisions.length > 0) {
            recommendations.push('制定决策标准和流程，确保类似情境下的一致性，减少随意性。');
        }

        return recommendations;
    }

    /**
     * 生成情绪维度建议
     */
    private generateEmotionalRecommendations(result: PatternAnalysisResult): string[] {
        const recommendations: string[] = [];

        const volatileEmotions = result.emotionalPatterns.filter(p =>
            p.description.includes('volatile') || p.description.includes('波动')
        );

        if (volatileEmotions.length > 0) {
            recommendations.push('建立情绪支持系统，如定期的一对一谈话或团队建设活动，稳定团队情绪。');
        }

        const negativeContagion = result.emotionalPatterns.filter(p =>
            p.description.includes('negative') || p.description.includes('消极')
        );

        if (negativeContagion.length > 0) {
            recommendations.push('识别并切断消极情绪传播链，及时处理冲突和不满，营造积极氛围。');
        }

        const lowResilience = result.emotionalPatterns.filter(p =>
            p.description.includes('low') || p.description.includes('slow')
        );

        if (lowResilience.length > 0) {
            recommendations.push('加强团队心理韧性培训，建立有效的压力管理和恢复机制。');
        }

        return recommendations;
    }

    /**
     * 生成跨领域建议
     */
    private generateCrossDomainRecommendations(result: PatternAnalysisResult): string[] {
        const recommendations: string[] = [];

        const crossDomainIssues = [
            ...result.crossDomainInsights.filter(insight => insight.includes('风险') || insight.includes('问题'))
        ];

        if (crossDomainIssues.length > 0) {
            recommendations.push('需要系统性改进，建议制定综合性的团队发展计划，同时关注多个维度的协同改善。');
        }

        const healthStatus = this.analyzeOverallHealth(result);
        if (healthStatus.includes('中等')) {
            recommendations.push('团队表现尚可，建议设定明确的目标来提升特定维度的表现。');
        } else if (healthStatus.includes('偏低')) {
            recommendations.push('需要优先处理最紧迫的问题，建议寻求外部支持或专业咨询。');
        }

        return recommendations;
    }

    /**
     * 总结时间模式
     */
    private summarizeTemporalPatterns(patterns: Pattern[]): string {
        const cyclical = patterns.filter(p => p.type === 'cyclical').length;
        const trends = patterns.filter(p => p.type === 'trend').length;
        const anomalies = patterns.filter(p => p.type === 'anomaly').length;

        if (cyclical > trends && cyclical > anomalies) {
            return '以周期性行为为主，团队有规律的工作节奏。';
        } else if (trends > cyclical && trends > anomalies) {
            return '呈现明显的发展趋势，团队正在持续演进。';
        } else {
            return '存在较多异常行为，需要关注模式的稳定性。';
        }
    }

    /**
     * 总结交互模式
     */
    private summarizeInteractionPatterns(patterns: Pattern[]): string {
        const structural = patterns.filter(p => p.type === 'structural').length;
        const communities = patterns.filter(p => p.type === 'community').length;
        const flows = patterns.filter(p => p.type === 'flow').length;

        if (communities > structural && communities > flows) {
            return '形成了多个活跃的社区或小组，协作网络化。';
        } else if (structural > communities && structural > flows) {
            return '存在明显的结构化特征，层级或中心性突出。';
        } else {
            return '注重知识和信息的流动性，交互动态性强。';
        }
    }

    /**
     * 总结决策模式
     */
    private summarizeDecisionPatterns(patterns: Pattern[]): string {
        const speed = patterns.filter(p => p.type === 'speed').length;
        const quality = patterns.filter(p => p.type === 'quality').length;
        const style = patterns.filter(p => p.type === 'style').length;
        const impact = patterns.filter(p => p.type === 'impact').length;

        const speedQuality = speed + quality;
        const styleImpact = style + impact;

        if (speedQuality > styleImpact) {
            return '关注决策的时效性和结果质量，实用主义倾向。';
        } else {
            return '注重决策方法和影响评估，过程导向明显。';
        }
    }

    /**
     * 总结情绪模式
     */
    private summarizeEmotionalPatterns(patterns: Pattern[]): string {
        const trajectory = patterns.filter(p => p.type === 'trajectory').length;
        const contagion = patterns.filter(p => p.type === 'contagion').length;
        const triggers = patterns.filter(p => p.type === 'trigger').length;
        const resilience = patterns.filter(p => p.type === 'resilience').length;

        if (trajectory > contagion && trajectory > triggers && trajectory > resilience) {
            return '情绪轨迹清晰，团队情绪发展有规律可循。';
        } else if (contagion > trajectory && contagion > triggers && contagion > resilience) {
            return '情绪传染性强，团队氛围相互影响显著。';
        } else if (triggers > trajectory && triggers > contagion && triggers > resilience) {
            return '情绪易受外部因素触发，敏感度较高。';
        } else {
            return '情绪恢复力良好，团队具备较强的抗压能力。';
        }
    }
}

export interface PatternAnalysisResult {
    teamId: string;
    timeframe: {
        start: number;
        end: number;
    };
    timestamp: number;
    temporalPatterns: Pattern[];
    interactionPatterns: Pattern[];
    decisionPatterns: Pattern[];
    emotionalPatterns: Pattern[];
    crossDomainInsights: string[];
    recommendations: string[];
    summary: string;
    confidence: number;
}