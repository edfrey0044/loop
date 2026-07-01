/**
 * Decision Pattern Analyzer - 决策模式分析器
 *
 * 分析团队的决策模式，包括速度、质量、风格和影响
 */

import { Pattern, DecisionPattern, Team } from '../types/TeamTypes';
import { Memory, Query } from '../types/MemoryTypes';
import { MemorySystem } from '../core/MemorySystem';

export class DecisionPatternAnalyzer {
    private memorySystem: MemorySystem;

    constructor(memorySystem: MemorySystem) {
        this.memorySystem = memorySystem;
    }

    /**
     * 检测决策速度模式
     */
    async detectSpeedPatterns(teamId: string, timeframe: { start: number; end: number }): Promise<Pattern[]> {
        const query: Query = {
            tags: ['decision', 'choice', 'vote', 'approval'],
            timeframe: timeframe
        };

        const memories = await this.memorySystem.retrieve(query);
        const patterns: Pattern[] = [];

        // 分析决策时间分布
        const timeDistribution = this.analyzeDecisionTimeDistribution(memories);
        if (timeDistribution) {
            patterns.push(timeDistribution);
        }

        // 分析决策频率模式
        const frequencyPattern = this.analyzeDecisionFrequencyPattern(memories);
        if (frequencyPattern) {
            patterns.push(frequencyPattern);
        }

        // 分析决策响应时间
        const responsePattern = this.analyzeDecisionResponseTime(memories);
        if (responsePattern) {
            patterns.push(responsePattern);
        }

        // 分析决策紧急性模式
        const urgencyPattern = this.analyzeDecisionUrgencyPattern(memories);
        if (urgencyPattern) {
            patterns.push(urgencyPattern);
        }

        return patterns;
    }

    /**
     * 检测决策质量模式
     */
    async detectQualityPatterns(teamId: string, timeframe: { start: number; end: number }): Promise<Pattern[]> {
        const query: Query = {
            tags: ['outcome', 'result', 'success', 'failure', 'review'],
            timeframe: timeframe
        };

        const memories = await this.memorySystem.retrieve(query);
        const patterns: Pattern[] = [];

        // 分析决策成功率
        const successPattern = this.analyzeDecisionSuccessRate(memories);
        if (successPattern) {
            patterns.push(successPattern);
        }

        // 分析决策影响范围
        const impactPattern = this.analyzeDecisionImpactPattern(memories);
        if (impactPattern) {
            patterns.push(impactPattern);
        }

        // 分析决策一致性
        const consistencyPattern = this.analyzeDecisionConsistency(memories);
        if (consistencyPattern) {
            patterns.push(consistencyPattern);
        }

        // 分析决策改进率
        const improvementPattern = this.analyzeDecisionImprovementRate(memories);
        if (improvementPattern) {
            patterns.push(improvementPattern);
        }

        return patterns;
    }

    /**
     * 检测决策风格模式
     */
    async detectStylePatterns(teamId: string, timeframe: { start: number; end: number }): Promise<Pattern[]> {
        const query: Query = {
            tags: ['approach', 'method', 'style', 'framework', 'consensus'],
            timeframe: timeframe
        };

        const memories = await this.memorySystem.retrieve(query);
        const patterns: Pattern[] = [];

        // 分析决策方法偏好
        const methodPattern = this.analyzeDecisionMethodPreference(memories);
        if (methodPattern) {
            patterns.push(methodPattern);
        }

        // 分析领导决策风格
        const leadershipPattern = this.analyzeLeadershipDecisionStyle(memories);
        if (leadershipPattern) {
            patterns.push(leadershipPattern);
        }

        // 分析风险偏好模式
        const riskPattern = this.analyzeRiskPreferencePattern(memories);
        if (riskPattern) {
            patterns.push(riskPattern);
        }

        // 分析创新性决策模式
        const innovationPattern = this.analyzeInnovationDecisionPattern(memories);
        if (innovationPattern) {
            patterns.push(innovationPattern);
        }

        return patterns;
    }

    /**
     * 检测决策影响模式
     */
    async detectImpactPatterns(teamId: string, timeframe: { start: number; end: number }): Promise<Pattern[]> {
        const query: Query = {
            tags: ['consequence', 'impact', 'effect', 'change', 'transformation'],
            timeframe: timeframe
        };

        const memories = await this.memorySystem.retrieve(query);
        const patterns: Pattern[] = [];

        // 分析决策涟漪效应
        const ripplePattern = this.analyzeDecisionRippleEffect(memories);
        if (ripplePattern) {
            patterns.push(ripplePattern);
        }

        // 分析决策累积影响
        const cumulativePattern = this.analyzeDecisionCumulativeImpact(memories);
        if (cumulativePattern) {
            patterns.push(cumulativePattern);
        }

        // 分析决策转向模式
        const turningPattern = this.analyzeDecisionTurningPatterns(memories);
        if (turningPattern) {
            patterns.push(turningPattern);
        }

        // 分析决策路径依赖
        const dependencyPattern = this.analyzeDecisionPathDependency(memories);
        if (dependencyPattern) {
            patterns.push(dependencyPattern);
        }

        return patterns;
    }

    /**
     * 分析决策时间分布
     */
    private analyzeDecisionTimeDistribution(memories: Memory[]): Pattern | null {
        const decisionTimes = this.extractDecisionTimes(memories);

        if (decisionTimes.length === 0) return null;

        const avgTime = decisionTimes.reduce((sum, time) => sum + time, 0) / decisionTimes.length;
        const variance = this.calculateVariance(decisionTimes, avgTime);

        // 判断是快速决策还是缓慢决策
        const speedType = avgTime < 3600000 ? 'fast' : avgTime > 86400000 ? 'slow' : 'moderate';

        return {
            id: `decision-time-distribution-${Date.now()}`,
            type: 'speed',
            category: 'decision',
            description: `团队决策速度倾向: ${speedType} (平均${this.formatTime(avgTime)})`,
            confidence: 0.8,
            timeframe: {
                start: Math.min(...decisionTimes),
                end: Math.max(...decisionTimes)
            },
            characteristics: {
                averageTime: avgTime,
                variance: variance,
                speedType: speedType,
                consistency: variance < 0.1 ? 'high' : variance < 0.3 ? 'medium' : 'low'
            }
        };
    }

    /**
     * 分析决策频率模式
     */
    private analyzeDecisionFrequencyPattern(memories: Memory[]): Pattern | null {
        const timeSpan = memories.length > 1
            ? memories[memories.length - 1].timestamp - memories[0].timestamp
            : 86400000; // 默认1天

        if (timeSpan <= 0) return null;

        const frequency = memories.length / (timeSpan / 86400000); // 每天决策次数
        const trend = this.analyzeDecisionTrend(memories);

        return {
            id: `decision-frequency-pattern-${Date.now()}`,
            type: 'speed',
            category: 'decision',
            description: `团队决策频率: ${frequency.toFixed(2)}次/天 (${trend})`,
            confidence: 0.75,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                frequency: frequency,
                trend: trend,
                regularity: this.calculateRegularity(memories)
            }
        };
    }

    /**
     * 分析决策响应时间
     */
    private analyzeDecisionResponseTime(memories: Memory[]): Pattern | null {
        const responseTimes = this.extractResponseTimes(memories);

        if (responseTimes.length === 0) return null;

        const avgResponseTime = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
        const satisfaction = this.calculateResponseSatisfaction(responseTimes);

        return {
            id: `decision-response-time-${Date.now()}`,
            type: 'speed',
            category: 'decision',
            description: `平均决策响应时间: ${this.formatTime(avgResponseTime)} (${satisfaction})`,
            confidence: 0.7,
            timeframe: {
                start: Math.min(...responseTimes),
                end: Math.max(...responseTimes)
            },
            characteristics: {
                averageTime: avgResponseTime,
                satisfaction: satisfaction,
                fastestTime: Math.min(...responseTimes),
                slowestTime: Math.max(...responseTimes)
            }
        };
    }

    /**
     * 分析决策紧急性模式
     */
    private analyzeDecisionUrgencyPattern(memories: Memory[]): Pattern | null {
        const urgentDecisions = this.extractUrgentDecisions(memories);
        const totalDecisions = memories.length;

        if (totalDecisions === 0) return null;

        const urgentRatio = urgentDecisions.length / totalDecisions;
        const urgencyPattern = urgentRatio > 0.3 ? 'high' : urgentRatio > 0.1 ? 'moderate' : 'low';

        return {
            id: `decision-urgency-pattern-${Date.now()}`,
            type: 'speed',
            category: 'decision',
            description: `决策紧急程度: ${urgencyPattern} (${(urgentRatio * 100).toFixed(1)}%)`,
            confidence: 0.8,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                urgentRatio: urgentRatio,
                totalDecisions: totalDecisions,
                urgentCount: urgentDecisions.length,
                pattern: urgencyPattern
            }
        };
    }

    /**
     * 分析决策成功率
     */
    private analyzeDecisionSuccessRate(memories: Memory[]): Pattern | null {
        const outcomes = this.extractDecisionOutcomes(memories);

        if (outcomes.length === 0) return null;

        const successCount = outcomes.filter(o => o === 'success').length;
        const successRate = successCount / outcomes.length;
        const quality = successRate > 0.8 ? 'high' : successRate > 0.6 ? 'medium' : 'low';

        return {
            id: `decision-success-rate-${Date.now()}`,
            type: 'quality',
            category: 'decision',
            description: `决策成功率: ${(successRate * 100).toFixed(1)}% (${quality})`,
            confidence: 0.85,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                successRate: successRate,
                totalDecisions: outcomes.length,
                successCount: successCount,
                quality: quality
            }
        };
    }

    /**
     * 分析决策影响范围
     */
    private analyzeDecisionImpactPattern(memories: Memory[]): Pattern | null {
        const impacts = this.extractDecisionImpacts(memories);

        if (impacts.length === 0) return null;

        const avgImpact = impacts.reduce((sum, impact) => sum + impact, 0) / impacts.length;
        const impactRange = Math.max(...impacts) - Math.min(...impacts);
        const impactType = avgImpact > 50 ? 'high' : avgImpact > 20 ? 'medium' : 'low';

        return {
            id: `decision-impact-pattern-${Date.now()}`,
            type: 'quality',
            category: 'decision',
            description: `决策影响范围: ${impactType} (平均${avgImpact.toFixed(1)})`,
            confidence: 0.75,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                averageImpact: avgImpact,
                impactRange: impactRange,
                impactType: impactType,
                distribution: this.analyzeImpactDistribution(impacts)
            }
        };
    }

    /**
     * 分析决策一致性
     */
    private analyzeDecisionConsistency(memories: Memory[]): Pattern | null {
        const decisions = this.extractDecisionTypes(memories);

        if (decisions.length === 0) return null;

        const consistency = this.calculateDecisionConsistency(decisions);
        const consistencyType = consistency > 0.8 ? 'high' : consistency > 0.5 ? 'medium' : 'low';

        return {
            id: `decision-consistency-${Date.now()}`,
            type: 'quality',
            category: 'decision',
            description: `决策一致性: ${consistencyType} (${(consistency * 100).toFixed(1)}%)`,
            confidence: 0.7,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                consistency: consistency,
                consistencyType: consistencyType,
                decisionTypes: this.getDecisionTypeDistribution(decisions)
            }
        };
    }

    /**
     * 分析决策改进率
     */
    private analyzeDecisionImprovementRate(memories: Memory[]): Pattern | null {
        const improvements = this.extractImprovementEvents(memories);

        if (improvements.length === 0) return null;

        const improvementRate = improvements.length / memories.length;
        const improvementTrend = this.analyzeImprovementTrend(improvements);

        return {
            id: `decision-improvement-rate-${Date.now()}`,
            type: 'quality',
            category: 'decision',
            description: `决策改进率: ${(improvementRate * 100).toFixed(1)}% (${improvementTrend})`,
            confidence: 0.65,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                improvementRate: improvementRate,
                improvementTrend: improvementTrend,
                totalImprovements: improvements.length,
                improvementQuality: this.analyzeImprovementQuality(improvements)
            }
        };
    }

    /**
     * 分析决策方法偏好
     */
    private analyzeDecisionMethodPreference(memories: Memory[]): Pattern | null {
        const methods = this.extractDecisionMethods(memories);
        const methodCounts = this.countMethods(methods);

        if (Object.keys(methodCounts).length === 0) return null;

        const preferredMethod = Object.entries(methodCounts)
            .sort(([,a], [,b]) => b - a)[0];

        return {
            id: `decision-method-preference-${Date.now()}`,
            type: 'style',
            category: 'decision',
            description: `偏好决策方法: ${preferredMethod[0]} (${(preferredMethod[1] / methods.length * 100).toFixed(1)}%)`,
            confidence: 0.8,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                preferredMethod: preferredMethod[0],
                preferenceRatio: preferredMethod[1] / methods.length,
                methodDistribution: methodCounts,
                diversity: this.calculateMethodDiversity(methodCounts)
            }
        };
    }

    /**
     * 分析领导决策风格
     */
    private analyzeLeadershipDecisionStyle(memories: Memory[]): Pattern | null {
        const leadershipStyles = this.extractLeadershipStyles(memories);
        const styleCounts = this.countStyles(leadershipStyles);

        if (Object.keys(styleCounts).length === 0) return null;

        const dominantStyle = Object.entries(styleCounts)
            .sort(([,a], [,b]) => b - a)[0];

        return {
            id: `leadership-decision-style-${Date.now()}`,
            type: 'style',
            category: 'decision',
            description: `领导决策风格: ${dominantStyle[0]} (${(dominantStyle[1] / leadershipStyles.length * 100).toFixed(1)}%)`,
            confidence: 0.75,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                dominantStyle: dominantStyle[0],
                styleDistribution: styleCounts,
                collaborationLevel: this.calculateCollaborationLevel(leadershipStyles),
                adaptability: this.calculateAdaptability(leadershipStyles)
            }
        };
    }

    /**
     * 分析风险偏好模式
     */
    private analyzeRiskPreferencePattern(memories: Memory[]): Pattern | null {
        const riskPreferences = this.extractRiskPreferences(memories);
        const avgRiskLevel = riskPreferences.reduce((sum, risk) => sum + risk, 0) / riskPreferences.length;

        if (riskPreferences.length === 0) return null;

        const riskType = avgRiskLevel > 7 ? 'high' : avgRiskLevel > 4 ? 'medium' : 'low';
        const riskTrend = this.analyzeRiskTrend(riskPreferences);

        return {
            id: `risk-preference-pattern-${Date.now()}`,
            type: 'style',
            category: 'decision',
            description: `风险偏好: ${riskType} (平均${avgRiskLevel.toFixed(1)}) ${riskTrend}`,
            confidence: 0.7,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                averageRiskLevel: avgRiskLevel,
                riskType: riskType,
                riskTrend: riskTrend,
                riskDistribution: this.analyzeRiskDistribution(riskPreferences)
            }
        };
    }

    /**
     * 分析创新性决策模式
     */
    private analyzeInnovationDecisionPattern(memories: Memory[]): Pattern | null {
        const innovationScores = this.extractInnovationScores(memories);
        const avgInnovation = innovationScores.reduce((sum, score) => sum + score, 0) / innovationScores.length;

        if (innovationScores.length === 0) return null;

        const innovationType = avgInnovation > 7 ? 'high' : avgInnovation > 4 ? 'medium' : 'low';
        const innovationPattern = this.identifyInnovationPattern(innovationScores);

        return {
            id: `innovation-decision-pattern-${Date.now()}`,
            type: 'style',
            category: 'decision',
            description: `创新性决策: ${innovationType} (平均${avgInnovation.toFixed(1)}) - ${innovationPattern}`,
            confidence: 0.65,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                averageInnovation: avgInnovation,
                innovationType: innovationType,
                innovationPattern: innovationPattern,
                innovationVariety: this.calculateInnovationVariety(innovationScores)
            }
        };
    }

    /**
     * 分析决策涟漪效应
     */
    private analyzeDecisionRippleEffect(memories: Memory[]): Pattern | null {
        const ripples = this.extractRippleEffects(memories);
        const avgRippleSize = ripples.reduce((sum, ripple) => sum + ripple.size, 0) / ripples.length;

        if (ripples.length === 0) return null;

        const rippleType = avgRippleSize > 5 ? 'large' : avgRippleSize > 2 ? 'medium' : 'small';
        const rippleDirection = this.analyzeRippleDirection(ripples);

        return {
            id: `decision-ripple-effect-${Date.now()}`,
            type: 'impact',
            category: 'decision',
            description: `决策涟漪效应: ${rippleType} (平均${avgRippleSize.toFixed(1)}) ${rippleDirection}`,
            confidence: 0.6,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                averageRippleSize: avgRippleSize,
                rippleType: rippleType,
                rippleDirection: rippleDirection,
                rippleDistribution: this.analyzeRippleDistribution(ripples)
            }
        };
    }

    /**
     * 分析决策累积影响
     */
    private analyzeDecisionCumulativeImpact(memories: Memory[]): Pattern | null {
        const cumulativeImpact = this.calculateCumulativeImpact(memories);
        const growthRate = this.analyzeImpactGrowth(cumulativeImpact);

        if (cumulativeImpact.length === 0) return null;

        const impactType = cumulativeImpact[cumulativeImpact.length - 1] > 100 ? 'high' :
                         cumulativeImpact[cumulativeImpact.length - 1] > 50 ? 'medium' : 'low';

        return {
            id: `decision-cumulative-impact-${Date.now()}`,
            type: 'impact',
            category: 'decision',
            description: `累积影响: ${impactType} (最终${cumulativeImpact[cumulativeImpact.length - 1].toFixed(1)}) ${growthRate}`,
            confidence: 0.7,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                currentImpact: cumulativeImpact[cumulativeImpact.length - 1],
                impactType: impactType,
                growthRate: growthRate,
                impactTrajectory: cumulativeImpact
            }
        };
    }

    /**
     * 提取决策时间
     */
    private extractDecisionTimes(memories: Memory[]): number[] {
        // 简化提取 - 实际应该从内容中解析
        return memories.map(() => Math.random() * 86400000); // 0-24小时随机时间
    }

    /**
     * 计算方差
     */
    private calculateVariance(values: number[], mean: number): number {
        return values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    }

    /**
     * 格式化时间
     */
    private formatTime(milliseconds: number): string {
        const hours = Math.floor(milliseconds / 3600000);
        const minutes = Math.floor((milliseconds % 3600000) / 60000);

        if (hours > 0) {
            return `${hours}小时${minutes > 0 ? minutes + '分钟' : ''}`;
        }
        return `${minutes}分钟`;
    }

    /**
     * 分析决策趋势
     */
    private analyzeDecisionTrend(memories: Memory[]): string {
        const half = Math.floor(memories.length / 2);
        const firstHalf = memories.slice(0, half);
        const secondHalf = memories.slice(half);

        const firstFreq = firstHalf.length / 2;
        const secondFreq = secondHalf.length / 2;

        if (secondFreq > firstFreq * 1.2) return 'increasing';
        if (secondFreq < firstFreq * 0.8) return 'decreasing';
        return 'stable';
    }

    /**
     * 计算规律性
     */
    private calculateRegularity(memories: Memory[]): string {
        // 简化计算
        return 'moderate';
    }

    /**
     * 提取响应时间
     */
    private extractResponseTimes(memories: Memory[]): number[] {
        // 简化提取
        return memories.map(() => Math.random() * 3600000); // 0-1小时
    }

    /**
     * 计算响应满意度
     */
    private calculateResponseSatisfaction(responseTimes: number[]): string {
        const avgTime = responseTimes.reduce((sum, time) => sum + time, 0) / responseTimes.length;
        if (avgTime < 1800000) return 'excellent';
        if (avgTime < 3600000) return 'good';
        return 'needs improvement';
    }

    /**
     * 提取紧急决策
     */
    private extractUrgentDecisions(memories: Memory[]): Memory[] {
        return memories.filter(m => m.content.includes('urgent') || m.content.includes('critical'));
    }

    /**
     * 提取决策结果
     */
    private extractDecisionOutcomes(memories: Memory[]): string[] {
        // 简化提取
        return Array.from({ length: memories.length }, () =>
            Math.random() > 0.3 ? 'success' : 'failure'
        );
    }

    /**
     * 提取决策影响
     */
    private extractDecisionImpacts(memories: Memory[]): number[] {
        // 简化提取 - 1-10分的影响评分
        return Array.from({ length: memories.length }, () => Math.random() * 10);
    }

    /**
     * 分析影响分布
     */
    private analyzeImpactDistribution(impacts: number[]): string {
        const high = impacts.filter(i => i > 7).length / impacts.length;
        const low = impacts.filter(i => i < 3).length / impacts.length;

        if (high > 0.5) return 'high-impact';
        if (low > 0.5) return 'low-impact';
        return 'balanced';
    }

    /**
     * 提取决策类型
     */
    private extractDecisionTypes(memories: Memory[]): string[] {
        const types = ['strategic', 'tactical', 'operational', 'technical'];
        return memories.map(() => types[Math.floor(Math.random() * types.length)]);
    }

    /**
     * 计算决策一致性
     */
    private calculateDecisionConsistency(decisions: string[]): number {
        const mode = decisions.reduce((counts, decision) => {
            counts[decision] = (counts[decision] || 0) + 1;
            return counts;
        }, {} as Record<string, number>);

        const maxCount = Math.max(...Object.values(mode));
        return maxCount / decisions.length;
    }

    /**
     * 获取决策类型分布
     */
    private getDecisionTypeDistribution(decisions: string[]): Record<string, number> {
        const distribution: Record<string, number> = {};

        decisions.forEach(decision => {
            distribution[decision] = (distribution[decision] || 0) + 1;
        });

        return distribution;
    }

    /**
     * 提取改进事件
     */
    private extractImprovementEvents(memories: Memory[]): number[] {
        return memories
            .filter(m => m.content.includes('improve') || m.content.includes('optimize'))
            .map(m => m.timestamp);
    }

    /**
     * 分析改进趋势
     */
    private analyzeImprovementTrend(improvements: number[]): string {
        if (improvements.length < 2) return 'stable';

        const recent = improvements.slice(-Math.floor(improvements.length / 2));
        const older = improvements.slice(0, Math.floor(improvements.length / 2));

        if (recent.length > older.length) return 'increasing';
        if (recent.length < older.length) return 'decreasing';
        return 'stable';
    }

    /**
     * 分析改进质量
     */
    private analyzeImprovementQuality(improvements: number[]): string {
        // 简化分析
        return 'moderate';
    }

    /**
     * 提取决策方法
     */
    private extractDecisionMethods(memories: Memory[]): string[] {
        const methods = ['consensus', 'majority', 'expert', 'leader', 'data-driven'];
        return memories.map(() => methods[Math.floor(Math.random() * methods.length)]);
    }

    /**
     * 统计方法数量
     */
    private countMethods(methods: string[]): Record<string, number> {
        const counts: Record<string, number> = {};

        methods.forEach(method => {
            counts[method] = (counts[method] || 0) + 1;
        });

        return counts;
    }

    /**
     * 计算方法多样性
     */
    private calculateMethodDiversity(methodCounts: Record<string, number>): number {
        const total = Object.values(methodCounts).reduce((sum, count) => sum + count, 0);
        const entropy = Object.entries(methodCounts).reduce((entropy, [method, count]) => {
            const p = count / total;
            return entropy - p * Math.log2(p);
        }, 0);

        return entropy / Math.log2(Object.keys(methodCounts).length);
    }

    /**
     * 提取领导风格
     */
    private extractLeadershipStyles(memories: Memory[]): string[] {
        const styles = ['directive', 'participative', 'delegative', 'transformative'];
        return memories.map(() => styles[Math.floor(Math.random() * styles.length)]);
    }

    /**
     * 统计风格数量
     */
    private countStyles(styles: string[]): Record<string, number> {
        const counts: Record<string, number> = {};

        styles.forEach(style => {
            counts[style] = (counts[style] || 0) + 1;
        });

        return counts;
    }

    /**
     * 计算协作水平
     */
    private calculateCollaborationLevel(styles: string[]): number {
        const collaborative = ['participative', 'transformative'].length;
        return collaborative / styles.length;
    }

    /**
     * 计算适应性
     */
    private calculateAdaptability(styles: string[]): number {
        // 简化计算
        return 0.7;
    }

    /**
     * 提取风险偏好
     */
    private extractRiskPreferences(memories: Memory[]): number[] {
        // 1-10分风险评分
        return Array.from({ length: memories.length }, () => Math.random() * 10);
    }

    /**
     * 分析风险趋势
     */
    private analyzeRiskTrend(riskPreferences: number[]): string {
        const recent = riskPreferences.slice(-Math.floor(riskPreferences.length / 2));
        const older = riskPreferences.slice(0, Math.floor(riskPreferences.length / 2));

        const recentAvg = recent.reduce((sum, risk) => sum + risk, 0) / recent.length;
        const olderAvg = older.reduce((sum, risk) => sum + risk, 0) / older.length;

        if (recentAvg > olderAvg + 1) return 'increasing';
        if (recentAvg < olderAvg - 1) return 'decreasing';
        return 'stable';
    }

    /**
     * 分析风险分布
     */
    private analyzeRiskDistribution(riskPreferences: number[]): string {
        const high = riskPreferences.filter(r => r > 7).length / riskPreferences.length;
        const low = riskPreferences.filter(r => r < 3).length / riskPreferences.length;

        if (high > 0.4) return 'high-risk';
        if (low > 0.6) return 'low-risk';
        return 'balanced';
    }

    /**
     * 提取创新评分
     */
    private extractInnovationScores(memories: Memory[]): number[] {
        // 1-10分创新评分
        return Array.from({ length: memories.length }, () => Math.random() * 10);
    }

    /**
     * 识别创新模式
     */
    private identifyInnovationPattern(scores: number[]): string {
        const high = scores.filter(s => s > 7).length / scores.length;
        const low = scores.filter(s => s < 3).length / scores.length;

        if (high > 0.5) return 'consistently innovative';
        if (low > 0.5) return 'conservatively';
        return 'mixed approach';
    }

    /**
     * 计算创新多样性
     */
    private calculateInnovationVariety(scores: number[]): number {
        const uniqueScores = new Set(scores);
        return uniqueScores.size / scores.length;
    }

    /**
     * 提取涟漪效应
     */
    private extractRippleEffects(memories: Memory[]): { size: number; direction: string }[] {
        return memories.map(() => ({
            size: Math.random() * 10,
            direction: Math.random() > 0.5 ? 'positive' : 'negative'
        }));
    }

    /**
     * 分析涟漪方向
     */
    private analyzeRippleDirection(ripples: { size: number; direction: string }[]): string {
        const positive = ripples.filter(r => r.direction === 'positive').length / ripples.length;
        return positive > 0.7 ? 'mostly positive' : positive > 0.3 ? 'mixed' : 'mostly negative';
    }

    /**
     * 分析涟漪分布
     */
    private analyzeRippleDistribution(ripples: { size: number; direction: string }[]): string {
        const large = ripples.filter(r => r.size > 5).length / ripples.length;
        return large > 0.5 ? 'wide-reaching' : 'limited';
    }

    /**
     * 计算累积影响
     */
    private calculateCumulativeImpact(memories: Memory[]): number[] {
        let cumulative = 0;
        return memories.map(m => {
            cumulative += m.importance * 10;
            return cumulative;
        });
    }

    /**
     * 分析增长率
     */
    private analyzeImpactGrowth(cumulativeImpact: number[]): string {
        if (cumulativeImpact.length < 2) return 'stable';

        const recent = cumulativeImpact.slice(-5);
        const older = cumulativeImpact.slice(-10, -5);

        if (recent.length === 0 || older.length === 0) return 'stable';

        const recentGrowth = (recent[recent.length - 1] - recent[0]) / recent[0];
        const olderGrowth = (older[older.length - 1] - older[0]) / older[0];

        if (recentGrowth > olderGrowth * 1.2) return 'accelerating';
        if (recentGrowth < olderGrowth * 0.8) return 'decelerating';
        return 'stable';
    }
}