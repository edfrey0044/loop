/**
 * Team Behavior Analyzer - 团队行为分析器
 *
 * 高级团队行为分析系统，集成多维度分析能力，提供深度洞察和智能建议
 */
import { PatternAnalyzer } from '../analysis/PatternAnalyzer';
import { MemorySystem } from './MemorySystem';
import { Team, TeamMember, AnalysisResult, AnalysisConfig } from '../types/TeamTypes';

export class TeamBehaviorAnalyzer {
    private patternAnalyzer: PatternAnalyzer;
    private memorySystem: MemorySystem;

    constructor(memorySystem: MemorySystem) {
        this.memorySystem = memorySystem;
        this.patternAnalyzer = new PatternAnalyzer(memorySystem);
        console.log('👥 Team Behavior Analyzer initialized with advanced analysis capabilities');
    }

    /**
     * 执行完整的团队行为分析
     */
    async analyzeTeam(teamId: string, config: AnalysisConfig): Promise<AnalysisResult> {
        console.log(`🔍 开始分析团队 ${teamId} 的行为模式...`);

        try {
            // 执行模式分析
            const patternAnalysis = await this.patternAnalyzer.analyzeTeamPatterns(teamId, config.timeframe);

            // 获取团队数据
            const teamData = await this.memorySystem.queryTeamData(teamId, config.timeframe);

            // 生成高级洞察
            const insights = this.generateAdvancedInsights(patternAnalysis, teamData);

            // 生成个性化建议
            const recommendations = this.generatePersonalizedRecommendations(patternAnalysis, teamData);

            // 生成综合总结
            const summary = this.generateComprehensiveSummary(patternAnalysis, insights, recommendations);

            // 构建完整分析结果
            const result: AnalysisResult = {
                teamId,
                patterns: [
                    ...patternAnalysis.temporalPatterns,
                    ...patternAnalysis.interactionPatterns,
                    ...patternAnalysis.decisionPatterns,
                    ...patternAnalysis.emotionalPatterns
                ],
                anomalies: await this.detectAnomalies(teamData, patternAnalysis),
                communities: await this.identifyCommunities(teamData),
                behaviorPatterns: await this.extractBehaviorPatterns(teamData),
                insights,
                recommendations,
                summary,
                confidence: patternAnalysis.confidence,
                timestamp: Date.now()
            };

            console.log(`✅ 团队 ${teamId} 分析完成，共识别 ${result.patterns.length} 个模式`);
            return result;

        } catch (error) {
            console.error('团队行为分析失败:', error);
            throw new Error(`团队行为分析失败: ${error.message}`);
        }
    }

    /**
     * 生成高级洞察
     */
    private generateAdvancedInsights(patternAnalysis: any, teamData: Team): string[] {
        const insights: string[] = [];

        // 团队健康度评估
        const healthStatus = this.assessTeamHealth(patternAnalysis);
        insights.push(`团队健康度: ${healthStatus}`);

        // 协作效率评估
        const collaborationEfficiency = this.assessCollaborationEfficiency(patternAnalysis);
        insights.push(`协作效率: ${collaborationEfficiency}`);

        // 决策质量评估
        const decisionQuality = this.assessDecisionQuality(patternAnalysis);
        insights.push(`决策质量: ${decisionQuality}`);

        // 情绪稳定性评估
        const emotionalStability = this.assessEmotionalStability(patternAnalysis);
        insights.push(`情绪稳定性: ${emotionalStability}`);

        // 风险识别
        const risks = this.identifyRisks(patternAnalysis);
        if (risks.length > 0) {
            insights.push(`主要风险: ${risks.join(', ')}`);
        }

        // 机会识别
        const opportunities = this.identifyOpportunities(patternAnalysis);
        if (opportunities.length > 0) {
            insights.push(`改进机会: ${opportunities.join(', ')}`);
        }

        return insights;
    }

    /**
     * 生成个性化建议
     */
    private generatePersonalizedRecommendations(patternAnalysis: any, teamData: Team): string[] {
        const recommendations: string[] = [];

        // 基于团队规模的建议
        const sizeRecommendation = this.getRecommendationByTeamSize(teamData);
        if (sizeRecommendation) {
            recommendations.push(sizeRecommendation);
        }

        // 基于团队年龄的建议
        const ageRecommendation = this.getRecommendationByTeamAge(teamData);
        if (ageRecommendation) {
            recommendations.push(ageRecommendation);
        }

        // 基于团队文化的建议
        const cultureRecommendation = this.getRecommendationByTeamCulture(teamData);
        if (cultureRecommendation) {
            recommendations.push(cultureRecommendation);
        }

        // 基于分析结果的建议
        recommendations.push(...patternAnalysis.recommendations);

        // 优先级排序
        return this.prioritizeRecommendations(recommendations);
    }

    /**
     * 生成综合总结
     */
    private generateComprehensiveSummary(patternAnalysis: any, insights: string[], recommendations: string[]): string {
        const totalPatterns = patternAnalysis.temporalPatterns.length +
                           patternAnalysis.interactionPatterns.length +
                           patternAnalysis.decisionPatterns.length +
                           patternAnalysis.emotionalPatterns.length;

        const healthStatus = insights.find(i => i.startsWith('团队健康度'))?.split(': ')[1] || '未知';
        const primaryRisk = insights.find(i => i.startsWith('主要风险'))?.split(': ')[1] || '无显著风险';
        const primaryOpportunity = insights.find(i => i.startsWith('改进机会'))?.split(': ')[1] || '无明确机会';

        let summary = `团队行为分析完成，共识别 ${totalPatterns} 个模式，团队健康度评估为 ${healthStatus}。\n\n`;
        summary += `主要风险: ${primaryRisk}\n`;
        summary += `改进机会: ${primaryOpportunity}\n\n`;
        summary += `核心洞察:\n${insights.slice(0, 3).join('\n')}\n\n`;
        summary += `首要建议:\n${recommendations.slice(0, 3).join('\n')}`;

        return summary;
    }

    /**
     * 评估团队健康度
     */
    private assessTeamHealth(patternAnalysis: any): string {
        const healthIndicators = {
            temporal: patternAnalysis.temporalPatterns.length > 0,
            interaction: patternAnalysis.interactionPatterns.length > 0,
            decision: patternAnalysis.decisionPatterns.length > 0,
            emotional: patternAnalysis.emotionalPatterns.length > 0
        };

        const positivePatterns = [
            ...patternAnalysis.temporalPatterns.filter(p => p.description.includes('positive') || p.description.includes('稳定')),
            ...patternAnalysis.interactionPatterns.filter(p => p.description.includes('collaboration') || p.description.includes('community')),
            ...patternAnalysis.decisionPatterns.filter(p => p.description.includes('success') || p.description.includes('high-quality')),
            ...patternAnalysis.emotionalPatterns.filter(p => p.description.includes('stable') || p.description.includes('positive'))
        ].length;

        const negativePatterns = [
            ...patternAnalysis.temporalPatterns.filter(p => p.description.includes('volatile') || p.description.includes('anomaly')),
            ...patternAnalysis.interactionPatterns.filter(p => p.description.includes('isolation') || p.description.includes('peripheral')),
            ...patternAnalysis.decisionPatterns.filter(p => p.description.includes('failure') || p.description.includes('slow')),
            ...patternAnalysis.emotionalPatterns.filter(p => p.description.includes('volatile') || p.description.includes('negative'))
        ].length;

        const ratio = positivePatterns / Math.max(1, positivePatterns + negativePatterns);

        if (ratio > 0.7) return '优秀';
        if (ratio > 0.5) return '良好';
        if (ratio > 0.3) return '一般';
        return '需要关注';
    }

    /**
     * 评估协作效率
     */
    private assessCollaborationEfficiency(patternAnalysis: any): string {
        const communityPatterns = patternAnalysis.interactionPatterns.filter(p => p.type === 'community');
        const flowPatterns = patternAnalysis.interactionPatterns.filter(p => p.type === 'flow');

        if (communityPatterns.length > 3 && flowPatterns.length > 2) {
            return '高效协作';
        } else if (communityPatterns.length > 1 && flowPatterns.length > 1) {
            return '中等协作';
        } else {
            return '协作不足';
        }
    }

    /**
     * 评估决策质量
     */
    private assessDecisionQuality(patternAnalysis: any): string {
        const qualityPatterns = patternAnalysis.decisionPatterns.filter(p =>
            p.description.includes('high-quality') || p.description.includes('success')
        );

        const slowPatterns = patternAnalysis.decisionPatterns.filter(p =>
            p.description.includes('slow') || p.description.includes('延迟')
        );

        if (qualityPatterns.length > slowPatterns.length * 2) {
            return '高质量决策';
        } else if (qualityPatterns.length > slowPatterns.length) {
            return '可接受决策';
        } else {
            return '决策质量需提升';
        }
    }

    /**
     * 评估情绪稳定性
     */
    private assessEmotionalStability(patternAnalysis: any): string {
        const stablePatterns = patternAnalysis.emotionalPatterns.filter(p =>
            p.description.includes('stable') || p.description.includes('positive')
        );

        const volatilePatterns = patternAnalysis.emotionalPatterns.filter(p =>
            p.description.includes('volatile') || p.description.includes('波动')
        );

        if (stablePatterns.length > volatilePatterns.length * 2) {
            return '情绪稳定';
        } else if (stablePatterns.length > volatilePatterns.length) {
            return '情绪基本稳定';
        } else {
            return '情绪波动较大';
        }
    }

    /**
     * 识别风险
     */
    private identifyRisks(patternAnalysis: any): string[] {
        const risks: string[] = [];

        // 决策风险
        const slowDecisions = patternAnalysis.decisionPatterns.filter(p =>
            p.description.includes('slow') || p.description.includes('延迟')
        );
        if (slowDecisions.length > 2) {
            risks.push('决策延迟');
        }

        // 交互风险
        const isolatedMembers = patternAnalysis.interactionPatterns.filter(p =>
            p.description.includes('isolated') || p.description.includes('边缘')
        );
        if (isolatedMembers.length > 1) {
            risks.push('成员孤立');
        }

        // 情绪风险
        const negativeEmotions = patternAnalysis.emotionalPatterns.filter(p =>
            p.description.includes('negative') || p.description.includes('消极')
        );
        if (negativeEmotions.length > 2) {
            risks.push('负面情绪传染');
        }

        return risks;
    }

    /**
     * 识别机会
     */
    private identifyOpportunities(patternAnalysis: any): string[] {
        const opportunities: string[] = [];

        // 协作机会
        const communityPatterns = patternAnalysis.interactionPatterns.filter(p => p.type === 'community');
        if (communityPatterns.length > 2) {
            opportunities.push('强化社区协作');
        }

        // 决策优化机会
        const qualityDecisions = patternAnalysis.decisionPatterns.filter(p =>
            p.description.includes('high-quality') || p.description.includes('success')
        );
        if (qualityDecisions.length > 3) {
            opportunities.push('推广成功决策模式');
        }

        // 情绪管理机会
        const stableEmotions = patternAnalysis.emotionalPatterns.filter(p =>
            p.description.includes('stable') || p.description.includes('positive')
        );
        if (stableEmotions.length > 2) {
            opportunities.push('保持积极情绪氛围');
        }

        return opportunities;
    }

    /**
     * 基于团队规模的建议
     */
    private getRecommendationByTeamSize(teamData: Team): string | null {
        const size = teamData.size;

        if (size < 5) {
            return '小团队：建议加强成员间直接沟通，避免信息不对称';
        } else if (size < 10) {
            return '中等团队：建议建立明确的沟通渠道和决策流程';
        } else {
            return '大团队：建议实施分层管理和定期团队建设活动';
        }
    }

    /**
     * 基于团队年龄的建议
     */
    private getRecommendationByTeamAge(teamData: Team): string | null {
        const ageInMonths = (Date.now() - teamData.formationTime) / (30 * 24 * 60 * 60 * 1000);

        if (ageInMonths < 3) {
            return '新团队：建议加强团队建设，明确共同目标';
        } else if (ageInMonths < 12) {
            return '成长期团队：建议优化工作流程，提升协作效率';
        } else {
            return '成熟团队：建议引入创新机制，避免思维固化';
        }
    }

    /**
     * 基于团队文化的建议
     */
    private getRecommendationByTeamCulture(teamData: Team): string | null {
        const cultureIndicators = teamData.characteristics;

        if (cultureIndicators?.collaborative) {
            return '协作型团队：建议保持开放沟通，鼓励知识共享';
        } else if (cultureIndicators?.hierarchical) {
            return '层级型团队：建议增加反馈机制，促进上下级沟通';
        } else {
            return null;
        }
    }

    /**
     * 优先级排序建议
     */
    private prioritizeRecommendations(recommendations: string[]): string[] {
        // 简单的优先级排序逻辑
        const priorityMap: { [key: string]: number } = {
            '决策延迟': 1,
            '成员孤立': 1,
            '负面情绪传染': 1,
            '强化社区协作': 2,
            '推广成功决策模式': 2,
            '保持积极情绪氛围': 2,
            '小团队：': 3,
            '中等团队：': 3,
            '大团队：': 3,
            '新团队：': 3,
            '成长期团队：': 3,
            '成熟团队：': 3,
            '协作型团队：': 3,
            '层级型团队：': 3
        };

        return recommendations.sort((a, b) => {
            const priorityA = priorityMap[a.split('：')[0]] || 4;
            const priorityB = priorityMap[b.split('：')[0]] || 4;
            return priorityA - priorityB;
        });
    }

    /**
     * 检测异常
     */
    private async detectAnomalies(teamData: Team, patternAnalysis: any): Promise<any[]> {
        // 实现异常检测逻辑
        return [];
    }

    /**
     * 识别社区
     */
    private async identifyCommunities(teamData: Team): Promise<any[]> {
        // 实现社区识别逻辑
        return [];
    }

    /**
     * 提取行为模式
     */
    private async extractBehaviorPatterns(teamData: Team): Promise<any[]> {
        // 实现行为模式提取逻辑
        return [];
    }
}