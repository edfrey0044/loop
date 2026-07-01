# Team Behavior Pattern Analysis - 团队行为模式分析

## 概述

深入分析团队行为数据，识别高级模式、洞察和趋势，为团队提供有价值的见解和建议。

## 核心概念

### 分析维度

1. **时间模式** - 团队行为的时间规律
2. **互动模式** - 团队成员间的互动方式
3. **决策模式** - 团队决策的特征和倾向
4. **情绪模式** - 团队情绪的变化和影响
5. **绩效模式** - 团队绩效与行为的关系

### 分析层级

1. **微观模式** - 个人行为模式
2. **中观模式** - 团队互动模式
3. **宏观模式** - 整体发展趋势

## 系统架构

```typescript
interface PatternAnalyzer {
    // 核心分析接口
    analyze(data: TeamBehaviorData): PatternAnalysis;
    detectPatterns(data: TeamBehaviorData[]): Pattern[];
    generateInsights(patterns: Pattern[]): Insight[];
    
    // 模式类型
    temporalPatterns(data: TeamBehaviorData[]): TemporalPattern[];
    interactionPatterns(data: TeamBehaviorData[]): InteractionPattern[];
    decisionPatterns(data: TeamBehaviorData[]): DecisionPattern[];
    emotionalPatterns(data: TeamBehaviorData[]): EmotionalPattern[];
    performancePatterns(data: TeamBehaviorData[]): PerformancePattern[];
}
```

## 详细实现

### 1. 数据结构定义

```typescript
interface TeamBehaviorData {
    id: string;
    timestamp: number;
    type: BehaviorType;
    userId: string;
    teamId: string;
    content: string;
    metadata: {
        duration?: number;
        intensity?: number;
        tags?: string[];
        context?: string;
        previousActions?: string[];
        nextActions?: string[];
    };
    emotionalTone: EmotionalTone;
    impact: Impact;
}

enum BehaviorType {
    COMMUNICATION = 'communication',
    DECISION = 'decision',
    WORK = 'work',
    CONFLICT = 'conflict',
    MEETING = 'meeting',
    REVIEW = 'review'
}

interface EmotionalTone {
    valence: number; // -1 to 1 (negative to positive)
    arousal: number; // -1 to 1 (calm to excited)
    dominance: number; // -1 to 1 (submissive to dominant)
}

interface Impact {
    productivity: number; // -1 to 1
    collaboration: number; // -1 to 1
    innovation: number; // -1 to 1
    satisfaction: number; // -1 to 1
}
```

### 2. 时间模式分析器

```typescript
class TemporalPatternAnalyzer {
    private data: TeamBehaviorData[];
    
    constructor(data: TeamBehaviorData[]) {
        this.data = data.sort((a, b) => a.timestamp - b.timestamp);
    }
    
    detectPatterns(): TemporalPattern[] {
        const patterns: TemporalPattern[] = [];
        
        // 1. 周期性模式
        patterns.push(...this.detectCyclicalPatterns());
        
        // 2. 趋势模式
        patterns.push(...this.detectTrendPatterns());
        
        // 3. 突变模式
        patterns.push(...this.detectAnomalyPatterns());
        
        // 4. 日常模式
        patterns.push(...this.detectDailyPatterns());
        
        return patterns;
    }
    
    private detectCyclicalPatterns(): CyclicalPattern[] {
        const patterns: CyclicalPattern[] = [];
        const periodCandidates = [24 * 60 * 60, 7 * 24 * 60 * 60]; // 日周期、周周期
        
        for (const period of periodCandidates) {
            // 使用傅里叶变换检测周期性
            const frequencyData = this.extractFrequencyData(period);
            const dominantFrequency = this.findDominantFrequency(frequencyData);
            
            if (dominantFrequency.strength > 0.7) {
                patterns.push({
                    type: 'cyclical',
                    period,
                    strength: dominantFrequency.strength,
                    pattern: this.extractPatternAtFrequency(dominantFrequency),
                    description: this.generateCyclicalDescription(dominantFrequency, period)
                });
            }
        }
        
        return patterns;
    }
    
    private detectTrendPatterns(): TrendPattern[] {
        const patterns: TrendPattern[] = [];
        
        // 按周聚合数据
        const weeklyData = this.aggregateByWeek();
        
        for (const weekData of weeklyData) {
            // 线性趋势检测
            const trend = this.calculateLinearTrend(weekData.values);
            
            if (Math.abs(trend.slope) > 0.1) {
                patterns.push({
                    type: 'trend',
                    direction: trend.slope > 0 ? 'increasing' : 'decreasing',
                    strength: Math.abs(trend.slope),
                    timeRange: {
                        start: weekData.start,
                        end: weekData.end
                    },
                    metric: this.determinePrimaryMetric(weekData.values),
                    description: this.generateTrendDescription(trend)
                });
            }
        }
        
        return patterns;
    }
    
    private detectAnomalyPatterns(): AnomalyPattern[] {
        const patterns: AnomalyPattern[] = [];
        
        // 使用统计方法检测异常
        const baseline = this.calculateBaseline();
        const threshold = baseline.stdDev * 2; // 2-sigma
        
        for (const point of this.data) {
            const deviation = Math.abs(point.metadata.intensity || 0 - baseline.mean);
            
            if (deviation > threshold) {
                patterns.push({
                    type: 'anomaly',
                    timestamp: point.timestamp,
                    severity: deviation / threshold,
                    value: point.metadata.intensity || 0,
                    baseline: baseline.mean,
                    context: point.content,
                    description: this.generateAnomalyDescription(point, deviation, threshold)
                });
            }
        }
        
        return patterns;
    }
    
    private detectDailyPatterns(): DailyPattern[] {
        const patterns: DailyPattern[] = [];
        const hourlyActivity = this.aggregateByHour();
        
        // 识别活动高峰时段
        const peaks = this.findPeaks(hourlyActivity, 3);
        
        for (const peak of peaks) {
            patterns.push({
                type: 'daily',
                peakHour: peak.hour,
                intensity: peak.value,
                consistency: peak.consistency,
                activities: this.identifyTypicalActivities(peak.hour),
                description: `团队在${peak.hour}:00时段最活跃`
            });
        }
        
        return patterns;
    }
    
    private extractFrequencyData(period: number): FrequencyData[] {
        const sampleRate = 3600; // 每小时采样
        const duration = this.data[this.data.length - 1].timestamp - this.data[0].timestamp;
        const samples = Math.floor(duration / sampleRate);
        
        const frequencyData: FrequencyData[] = [];
        
        for (let i = 0; i < samples; i++) {
            const time = this.data[0].timestamp + i * sampleRate;
            const value = this.interpolateValue(time);
            
            frequencyData.push({ time, value });
        }
        
        return frequencyData;
    }
    
    private findDominantFrequency(frequencyData: FrequencyData[]): Frequency {
        // 简化的频域分析
        let maxPower = 0;
        let dominantFrequency: Frequency | null = null;
        
        // 测试不同的频率
        for (let freq = 0.01; freq < 1; freq += 0.01) {
            const power = this.calculateFrequencyPower(frequencyData, freq);
            
            if (power > maxPower) {
                maxPower = power;
                dominantFrequency = {
                    frequency: freq,
                    period: 1 / freq,
                    power: power,
                    strength: power / (frequencyData.length / 2)
                };
            }
        }
        
        return dominantFrequency!;
    }
}
```

### 3. 互动模式分析器

```typescript
class InteractionPatternAnalyzer {
    private data: TeamBehaviorData[];
    private teamGraph: TeamGraph;
    
    constructor(data: TeamBehaviorData[]) {
        this.data = data;
        this.teamGraph = this.buildTeamGraph();
    }
    
    detectPatterns(): InteractionPattern[] {
        const patterns: InteractionPattern[] = [];
        
        // 1. 中心性分析
        patterns.push(...this.analyzeCentrality());
        
        // 2. 小团体检测
        patterns.push(...this.detectCommunities());
        
        // 3. 沟通流分析
        patterns.push(...this.analyzeCommunicationFlow());
        
        // 4. 互动类型分析
        patterns.push(...this.analyzeInteractionTypes());
        
        return patterns;
    }
    
    private analyzeCentrality(): CentralityPattern[] {
        const patterns: CentralityPattern[] = [];
        const centralities = this.teamGraph.calculateCentrality();
        
        // 识别核心成员
        const sortedNodes = Object.entries(centralities)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 3);
        
        for (const [userId, centrality] of sortedNodes) {
            const user = this.teamGraph.getUser(userId);
            patterns.push({
                type: 'centrality',
                userId,
                centrality,
                role: this.determineRole(user, centrality),
                influence: this.calculateInfluence(user),
                description: `${user.name}是团队的核心成员，影响力指数为${centrality.toFixed(2)}`
            });
        }
        
        return patterns;
    }
    
    private detectCommunities(): CommunityPattern[] {
        const patterns: CommunityPattern[] = [];
        const communities = this.teamGraph.detectCommunities();
        
        for (const community of communities) {
            const characteristics = this.analyzeCommunityCharacteristics(community);
            
            patterns.push({
                type: 'community',
                members: community.members,
                characteristics,
                cohesion: this.calculateCohesion(community),
                separation: this.calculateSeparation(community, communities),
                description: `识别到一个${community.members.length}人组成的团队团体`
            });
        }
        
        return patterns;
    }
    
    private analyzeCommunicationFlow(): FlowPattern[] {
        const patterns: FlowPattern[] = [];
        const flows = this.teamGraph.analyzeCommunicationFlow();
        
        for (const flow of flows) {
            if (flow.weight > 0.5) { // 只考虑重要流动
                patterns.push({
                    type: 'flow',
                    source: flow.source,
                    target: flow.target,
                    weight: flow.weight,
                    directionality: this.calculateDirectionality(flow),
                    content: this.identifyDominantContent(flow),
                    description: `${flow.source}向${flow.target}的沟通最频繁`
                });
            }
        }
        
        return patterns;
    }
    
    private analyzeInteractionTypes(): TypePattern[] {
        const patterns: TypePattern[] = [];
        const interactionTypes = this.categorizeInteractions();
        
        for (const [type, data] of Object.entries(interactionTypes)) {
            patterns.push({
                type: 'interaction_type',
                category: type,
                frequency: data.frequency,
                participants: data.participants,
                effectiveness: this.calculateEffectiveness(data),
                context: data.context,
                description: `${type}类型的互动最为常见`
            });
        }
        
        return patterns;
    }
    
    private buildTeamGraph(): TeamGraph {
        const graph = new TeamGraph();
        
        // 添加节点
        const uniqueUsers = [...new Set(this.data.map(d => d.userId))];
        uniqueUsers.forEach(userId => {
            graph.addUser(userId);
        });
        
        // 添加边
        for (let i = 0; i < this.data.length - 1; i++) {
            const current = this.data[i];
            const next = this.data[i + 1];
            
            if (current.userId !== next.userId) {
                graph.addEdge(current.userId, next.userId, {
                    weight: 1,
                    timestamp: next.timestamp,
                    content: next.content
                });
            }
        }
        
        return graph;
    }
}
```

### 4. 决策模式分析器

```typescript
class DecisionPatternAnalyzer {
    private data: TeamBehaviorData[];
    
    constructor(data: TeamBehaviorData[]) {
        this.data = data.filter(d => d.type === BehaviorType.DECISION);
    }
    
    detectPatterns(): DecisionPattern[] {
        const patterns: DecisionPattern[] = [];
        
        // 1. 决策速度分析
        patterns.push(...this.analyzeDecisionSpeed());
        
        // 2. 决策质量分析
        patterns.push(...this.analyzeDecisionQuality());
        
        // 3. 决策风格分析
        patterns.push(...this.analyzeDecisionStyles());
        
        // 4. 决策影响分析
        patterns.push(...this.analyzeDecisionImpact());
        
        return patterns;
    }
    
    private analyzeDecisionSpeed(): SpeedPattern[] {
        const patterns: SpeedPattern[] = [];
        
        // 计算平均决策时间
        const decisionTimes = this.calculateDecisionTimes();
        const avgTime = decisionTimes.reduce((a, b) => a + b, 0) / decisionTimes.length;
        
        // 识别快速决策和慢速决策
        const fastDecisions = decisionTimes.filter(t => t < avgTime * 0.5);
        const slowDecisions = decisionTimes.filter(t => t > avgTime * 2);
        
        if (fastDecisions.length > 0) {
            patterns.push({
                type: 'speed',
                characteristic: 'fast',
                frequency: fastDecisions.length / decisionTimes.length,
                averageTime: avgTime * 0.3,
                contexts: this.identifyDecisionContexts(fastDecisions),
                description: `${(fastDecisions.length / decisionTimes.length * 100).toFixed(1)}%的决策速度快于平均水平`
            });
        }
        
        if (slowDecisions.length > 0) {
            patterns.push({
                type: 'speed',
                characteristic: 'slow',
                frequency: slowDecisions.length / decisionTimes.length,
                averageTime: avgTime * 2.5,
                contexts: this.identifyDecisionContexts(slowDecisions),
                description: `${(slowDecisions.length / decisionTimes.length * 100).toFixed(1)}%的决策速度慢于平均水平`
            });
        }
        
        return patterns;
    }
    
    private analyzeDecisionQuality(): QualityPattern[] {
        const patterns: QualityPattern[] = [];
        
        // 基于后续结果评估决策质量
        const decisionOutcomes = this.evaluateDecisionOutcomes();
        
        // 高质量决策模式
        const highQuality = decisionOutcomes.filter(o => o.score > 0.7);
        if (highQuality.length > 0) {
            const commonFactors = this.findCommonFactors(highQuality);
            patterns.push({
                type: 'quality',
                level: 'high',
                frequency: highQuality.length / decisionOutcomes.length,
                successFactors: commonFactors,
                description: `高质量决策的共同特征：${commonFactors.join(', ')}`
            });
        }
        
        // 低质量决策模式
        const lowQuality = decisionOutcomes.filter(o => o.score < 0.3);
        if (lowQuality.length > 0) {
            const failureFactors = this.findCommonFactors(lowQuality);
            patterns.push({
                type: 'quality',
                level: 'low',
                frequency: lowQuality.length / decisionOutcomes.length,
                failureFactors: failureFactors,
                description: `低质量决策的常见问题：${failureFactors.join(', ')}`
            });
        }
        
        return patterns;
    }
    
    private analyzeDecisionStyles(): StylePattern[] {
        const patterns: StylePattern[] = [];
        const styles = this.categorizeDecisionStyles();
        
        for (const [style, data] of Object.entries(styles)) {
            patterns.push({
                type: 'style',
                style: style,
                prevalence: data.frequency,
                effectiveness: data.effectiveness,
                contexts: data.contexts,
                description: `团队偏好${style}风格的决策`
            });
        }
        
        return patterns;
    }
    
    private analyzeDecisionImpact(): ImpactPattern[] {
        const patterns: ImpactPattern[] = [];
        
        // 分析决策对不同维度的影响
        const impactTimeline = this.buildImpactTimeline();
        
        // 识别关键决策点
        const keyDecisions = this.identifyKeyDecisions(impactTimeline);
        
        for (const decision of keyDecisions) {
            patterns.push({
                type: 'impact',
                decisionId: decision.id,
                impact: decision.impact,
                timeToEffect: decision.timeToEffect,
                persistence: decision.persistence,
                description: `此决策产生了显著的${decision.impact.type}影响`
            });
        }
        
        return patterns;
    }
}
```

### 5. 情绪模式分析器

```typescript
class EmotionalPatternAnalyzer {
    private data: TeamBehaviorData[];
    
    constructor(data: TeamBehaviorData[]) {
        this.data = data;
    }
    
    detectPatterns(): EmotionalPattern[] {
        const patterns: EmotionalPattern[] = [];
        
        // 1. 情绪轨迹分析
        patterns.push(...this.analyzeEmotionalTrajectory());
        
        // 2. 情绪感染分析
        patterns.push(...this.analyzeEmotionalContagion());
        
        // 3. 情绪触发点分析
        patterns.push(...this.analyzeEmotionalTriggers());
        
        // 4. 情绪恢复能力分析
        patterns.push(...this.analyzeEmotionalResilience());
        
        return patterns;
    }
    
    private analyzeEmotionalTrajectory(): TrajectoryPattern[] {
        const patterns: TrajectoryPattern[] = [];
        
        // 计算情绪变化趋势
        const emotionalTrend = this.calculateEmotionalTrend();
        
        // 识别情绪阶段
        const phases = this.identifyEmotionalPhases(emotionalTrend);
        
        for (const phase of phases) {
            patterns.push({
                type: 'trajectory',
                phase: phase.name,
                duration: phase.duration,
                characteristics: phase.characteristics,
                triggers: phase.triggers,
                outcome: phase.outcome,
                description: `团队经历了${phase.name}阶段`
            });
        }
        
        return patterns;
    }
    
    private analyzeEmotionalContagion(): ContagionPattern[] {
        const patterns: ContagionPattern[] = [];
        
        // 分析情绪在团队中的传播
        const transmissionGraph = this.buildEmotionTransmissionGraph();
        
        // 识别情绪传播路径
        const transmissionPaths = transmissionGraph.findTransmissionPaths();
        
        for (const path of transmissionPaths) {
            if (path.strength > 0.6) {
                patterns.push({
                    type: 'contagion',
                    source: path.source,
                    targets: path.targets,
                    strength: path.strength,
                    emotionType: path.emotionType,
                    speed: path.transmissionSpeed,
                    description: `情绪从${path.source}传播到${path.targets.length}名成员`
                });
            }
        }
        
        return patterns;
    }
    
    private analyzeEmotionalTriggers(): TriggerPattern[] {
        const patterns: TriggerPattern[] = [];
        
        // 识别情绪触发事件
        const triggers = this.identifyEmotionalTriggers();
        
        // 分析触发模式
        const triggerPatterns = this.categorizeTriggers(triggers);
        
        for (const pattern of triggerPatterns) {
            patterns.push({
                type: 'trigger',
                eventType: pattern.eventType,
                frequency: pattern.frequency,
                emotionType: pattern.emotionType,
                intensity: pattern.averageIntensity,
                contexts: pattern.contexts,
                description: `${pattern.eventType}事件经常触发${pattern.emotionType}情绪`
            });
        }
        
        return patterns;
    }
    
    private analyzeEmotionalResilience(): ResiliencePattern[] {
        const patterns: ResiliencePattern[] = [];
        
        // 分析团队从负面情绪恢复的能力
        const resilienceMetrics = this.calculateResilienceMetrics();
        
        if (resilienceMetrics.recoveryTime < 24 * 60 * 60 * 1000) { // 24小时内恢复
            patterns.push({
                type: 'resilience',
                level: 'high',
                recoveryTime: resilienceMetrics.recoveryTime,
                selfCorrectionAbility: resilienceMetrics.selfCorrection,
                description: `团队具有较强的情绪恢复能力`
            });
        } else {
            patterns.push({
                type: 'resilience',
                level: 'low',
                recoveryTime: resilienceMetrics.recoveryTime,
                supportNeeded: true,
                description: `团队需要更多支持来管理负面情绪`
            });
        }
        
        return patterns;
    }
}
```

### 6. 综合模式分析器

```typescript
class PatternAnalyzer {
    private temporalAnalyzer: TemporalPatternAnalyzer;
    private interactionAnalyzer: InteractionPatternAnalyzer;
    private decisionAnalyzer: DecisionPatternAnalyzer;
    private emotionalAnalyzer: EmotionalPatternAnalyzer;
    
    constructor(data: TeamBehaviorData[]) {
        this.temporalAnalyzer = new TemporalPatternAnalyzer(data);
        this.interactionAnalyzer = new InteractionPatternAnalyzer(data);
        this.decisionAnalyzer = new DecisionPatternAnalyzer(data);
        this.emotionalAnalyzer = new EmotionalPatternAnalyzer(data);
    }
    
    analyze(): PatternAnalysis {
        // 并行执行各种分析
        const temporalPatterns = this.temporalAnalyzer.detectPatterns();
        const interactionPatterns = this.interactionAnalyzer.detectPatterns();
        const decisionPatterns = this.decisionAnalyzer.detectPatterns();
        const emotionalPatterns = this.emotionalAnalyzer.detectPatterns();
        
        // 整合所有模式
        const allPatterns = [
            ...temporalPatterns,
            ...interactionPatterns,
            ...decisionPatterns,
            ...emotionalPatterns
        ];
        
        // 识别关键洞察
        const insights = this.generateInsights(allPatterns);
        
        // 生成建议
        const recommendations = this.generateRecommendations(insights);
        
        return {
            timestamp: Date.now(),
            teamId: this.data[0]?.teamId,
            patterns: allPatterns,
            insights,
            recommendations,
            summary: this.generateSummary(allPatterns, insights)
        };
    }
    
    private generateInsights(patterns: Pattern[]): Insight[] {
        const insights: Insight[] = [];
        
        // 1. 强度分析
        const strongPatterns = patterns.filter(p => p.strength > 0.7);
        if (strongPatterns.length > 0) {
            insights.push({
                type: 'strong_pattern',
                priority: 'high',
                description: `发现${strongPatterns.length}个强烈模式`,
                patterns: strongPatterns,
                impact: 'significant'
            });
        }
        
        // 2. 异常检测
        const anomalies = patterns.filter(p => p.type === 'anomaly');
        if (anomalies.length > 0) {
            insights.push({
                type: 'anomaly',
                priority: 'medium',
                description: `发现${anomalies.length}个异常行为`,
                patterns: anomalies,
                impact: 'needs_attention'
            });
        }
        
        // 3. 机会识别
        const opportunities = this.identifyOpportunities(patterns);
        if (opportunities.length > 0) {
            insights.push({
                type: 'opportunity',
                priority: 'medium',
                description: `发现${opportunities.length}个改进机会`,
                patterns: opportunities,
                impact: 'positive'
            });
        }
        
        // 4. 风险识别
        const risks = this.identifyRisks(patterns);
        if (risks.length > 0) {
            insights.push({
                type: 'risk',
                priority: 'high',
                description: `发现${risks.length}个潜在风险`,
                patterns: risks,
                impact: 'negative'
            });
        }
        
        return insights.sort((a, b) => this.calculateInsightPriority(b) - this.calculateInsightPriority(a));
    }
    
    private generateRecommendations(insights: Insight[]): Recommendation[] {
        const recommendations: Recommendation[] = [];
        
        for (const insight of insights) {
            switch (insight.type) {
                case 'strong_pattern':
                    recommendations.push(...this.generatePatternRecommendations(insight));
                    break;
                case 'anomaly':
                    recommendations.push(...this.generateAnomalyRecommendations(insight));
                    break;
                case 'opportunity':
                    recommendations.push(...this.generateOpportunityRecommendations(insight));
                    break;
                case 'risk':
                    recommendations.push(...this.generateRiskRecommendations(insight));
                    break;
            }
        }
        
        return recommendations;
    }
    
    private generatePatternRecommendations(insight: Insight): Recommendation[] {
        const recommendations: Recommendation[] = [];
        
        // 基于模式类型生成具体建议
        for (const pattern of insight.patterns) {
            if (pattern.type === 'centrality') {
                recommendations.push({
                    action: 'decentralize',
                    target: 'decision_making',
                    description: `考虑分散决策权，减少对${pattern.userId}的依赖`,
                    priority: 'medium',
                    timeframe: '2-4 weeks'
                });
            }
            
            if (pattern.type === 'daily') {
                recommendations.push({
                    action: 'optimize_schedule',
                    target: 'meetings',
                    description: `在${(pattern as DailyPattern).peakHour}:00安排重要会议`,
                    priority: 'low',
                    timeframe: 'immediate'
                });
            }
        }
        
        return recommendations;
    }
}
```

## 使用示例

```typescript
// 创建团队行为数据
const teamData: TeamBehaviorData[] = [
    {
        id: 'event-1',
        timestamp: Date.now() - 7 * 24 * 60 * 60 * 1000,
        type: BehaviorType.COMMUNICATION,
        userId: 'user-1',
        teamId: 'team-alpha',
        content: '项目进度更新',
        emotionalTone: { valence: 0.5, arousal: 0.3, dominance: 0.4 },
        impact: { productivity: 0.6, collaboration: 0.7, innovation: 0.2, satisfaction: 0.5 }
    },
    // ... 更多数据
];

// 创建分析器
const analyzer = new PatternAnalyzer(teamData);

// 执行分析
const analysis = analyzer.analyze();

console.log('Patterns found:', analysis.patterns.length);
console.log('Key insights:', analysis.insights);
console.log('Recommendations:', analysis.recommendations);
```

## 测试用例

```typescript
describe('Team Pattern Analysis', () => {
    let testData: TeamBehaviorData[];
    let analyzer: PatternAnalyzer;
    
    beforeEach(() => {
        testData = generateTestData();
        analyzer = new PatternAnalyzer(testData);
    });
    
    it('should detect temporal patterns', () => {
        const analysis = analyzer.analyze();
        const temporalPatterns = analysis.patterns.filter(p => p.type === 'cyclical');
        
        expect(temporalPatterns.length).toBeGreaterThan(0);
    });
    
    it('should identify team communities', () => {
        const analysis = analyzer.analyze();
        const communityPatterns = analysis.patterns.filter(p => p.type === 'community');
        
        expect(communityPatterns.length).toBeGreaterThan(0);
    });
    
    it('should generate actionable insights', () => {
        const analysis = analyzer.analyze();
        const insights = analysis.insights;
        
        expect(insights.length).toBeGreaterThan(0);
        expect(insights[0].priority).toBeDefined();
    });
});
```