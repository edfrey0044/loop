/**
 * Interaction Pattern Analyzer - 交互模式分析器
 *
 * 分析团队成员之间的交互模式，包括中心性、社区、流动性和交互类型
 */

import { Pattern, InteractionPattern, Team } from '../types/TeamTypes';
import { Memory, Query } from '../types/MemoryTypes';
import { MemorySystem } from '../core/MemorySystem';

export class InteractionPatternAnalyzer {
    private memorySystem: MemorySystem;

    constructor(memorySystem: MemorySystem) {
        this.memorySystem = memorySystem;
    }

    /**
     * 检测中心性模式
     */
    async detectCentralityPatterns(teamId: string, timeframe: { start: number; end: number }): Promise<Pattern[]> {
        const query: Query = {
            tags: ['communication', 'collaboration', 'meeting', 'discussion'],
            timeframe: timeframe
        };

        const memories = await this.memorySystem.retrieve(query);
        const patterns: Pattern[] = [];

        // 计算个体中心性
        const individualCentrality = this.calculateIndividualCentrality(memories);

        // 识别中心人物
        const centralPersons = this.identifyCentralPersons(individualCentrality);
        if (centralPersons.length > 0) {
            patterns.push({
                id: `centrality-pattern-${Date.now()}`,
                type: 'structural',
                category: 'interaction',
                description: `团队核心成员: ${centralPersons.map(p => p.name).join(', ')}`,
                confidence: 0.85,
                timeframe: timeframe,
                characteristics: {
                    centralPersons: centralPersons.map(p => ({
                        name: p.name,
                        centrality: p.centrality,
                        role: p.role
                    })),
                    networkDensity: this.calculateNetworkDensity(memories)
                }
            });
        }

        // 识别边缘人物
        const peripheralPersons = this.identifyPeripheralPersons(individualCentrality);
        if (peripheralPersons.length > 0) {
            patterns.push({
                id: `periphery-pattern-${Date.now()}`,
                type: 'structural',
                category: 'interaction',
                description: `团队边缘成员: ${peripheralPersons.map(p => p.name).join(', ')}`,
                confidence: 0.75,
                timeframe: timeframe,
                characteristics: {
                    peripheralPersons: peripheralPersons.map(p => ({
                        name: p.name,
                        centrality: p.centrality,
                        isolation: p.isolation
                    }))
                }
            });
        }

        return patterns;
    }

    /**
     * 检测社区结构
     */
    async detectCommunityPatterns(teamId: string, timeframe: { start: number; end: number }): Promise<Pattern[]> {
        const query: Query = {
            tags: ['team', 'project', 'collaboration', 'subgroup'],
            timeframe: timeframe
        };

        const memories = await this.memorySystem.retrieve(query);
        const patterns: Pattern[] = [];

        // 检测项目小组
        const projectCommunities = this.detectProjectCommunities(memories);
        patterns.push(...projectCommunities);

        // 检测兴趣小组
        const interestCommunities = this.detectInterestCommunities(memories);
        patterns.push(...interestCommunities);

        // 检测临时社区
        const temporaryCommunities = this.detectTemporaryCommunities(memories);
        patterns.push(...temporaryCommunities);

        return patterns;
    }

    /**
     * 检测流动模式
     */
    async detectFlowPatterns(teamId: string, timeframe: { start: number; end: number }): Promise<Pattern[]> {
        const query: Query = {
            tags: ['handover', 'transition', 'knowledge-transfer', 'onboarding'],
            timeframe: timeframe
        };

        const memories = await this.memorySystem.retrieve(query);
        const patterns: Pattern[] = [];

        // 分析交接模式
        const handoverPatterns = this.analyzeHandoverPatterns(memories);
        patterns.push(...handoverPatterns);

        // 分析知识流动模式
        const knowledgeFlowPatterns = this.analyzeKnowledgeFlowPatterns(memories);
        patterns.push(...knowledgeFlowPatterns);

        // 分析新成员融入模式
        const onboardingPatterns = this.analyzeOnboardingPatterns(memories);
        patterns.push(...onboardingPatterns);

        return patterns;
    }

    /**
     * 检测交互类型模式
     */
    async detectInteractionTypePatterns(teamId: string, timeframe: { start: number; end: number }): Promise<Pattern[]> {
        const query: Query = {
            tags: ['meeting', 'discussion', 'review', 'decision', 'feedback'],
            timeframe: timeframe
        };

        const memories = await this.memorySystem.retrieve(query);
        const patterns: Pattern[] = [];

        // 分析会议模式
        const meetingPatterns = this.analyzeMeetingPatterns(memories);
        patterns.push(...meetingPatterns);

        // 分析讨论模式
        const discussionPatterns = this.analyzeDiscussionPatterns(memories);
        patterns.push(...discussionPatterns);

        // 分析评审模式
        const reviewPatterns = this.analyzeReviewPatterns(memories);
        patterns.push(...reviewPatterns);

        // 分析决策模式
        const decisionPatterns = this.analyzeDecisionPatterns(memories);
        patterns.push(...decisionPatterns);

        return patterns;
    }

    /**
     * 计算个体中心性
     */
    private calculateIndividualCentrality(memories: Memory[]): IndividualCentrality[] {
        const centralityMap = new Map<string, number>();

        // 简化的中心性计算 - 实际应该基于网络分析
        for (const memory of memories) {
            const participants = this.extractParticipants(memory.content);
            const weight = memory.importance;

            for (const participant of participants) {
                centralityMap.set(participant, (centralityMap.get(participant) || 0) + weight);
            }
        }

        return Array.from(centralityMap.entries()).map(([name, score]) => ({
            name,
            centrality: score,
            connections: this.estimateConnections(name, memories)
        }));
    }

    /**
     * 识别中心人物
     */
    private identifyCentralPersons(centralityData: IndividualCentrality[]): TeamMember[] {
        const avgCentrality = centralityData.reduce((sum, p) => sum + p.centrality, 0) / centralityData.length;
        const threshold = avgCentrality * 1.5;

        return centralityData
            .filter(p => p.centrality > threshold)
            .map(p => ({
                name: p.name,
                centrality: p.centrality,
                role: this.inferRole(p),
                influence: this.calculateInfluence(p)
            }));
    }

    /**
     * 识别边缘人物
     */
    private identifyPeripheralPersons(centralityData: IndividualCentrality[]): TeamMember[] {
        const avgCentrality = centralityData.reduce((sum, p) => sum + p.centrality, 0) / centralityData.length;
        const threshold = avgCentrality * 0.5;

        return centralityData
            .filter(p => p.centrality < threshold)
            .map(p => ({
                name: p.name,
                centrality: p.centrality,
                isolation: this.calculateIsolation(p, centralityData)
            }));
    }

    /**
     * 计算网络密度
     */
    private calculateNetworkDensity(memories: Memory[]): number {
        // 简化的密度计算
        const totalPossibleConnections = 10; // 假设10个成员
        const actualConnections = this.countActualConnections(memories);
        return actualConnections / totalPossibleConnections;
    }

    /**
     * 检测项目小组
     */
    private detectProjectCommunities(memories: Memory[]): Pattern[] {
        const projectGroups = this.groupByProject(memories);
        const patterns: Pattern[] = [];

        for (const [project, members] of projectGroups) {
            if (members.length >= 3) { // 至少3人才能形成社区
                patterns.push({
                    id: `project-community-${project}-${Date.now()}`,
                    type: 'community',
                    category: 'interaction',
                    description: `项目小组: ${project} (${members.length}人)`,
                    confidence: 0.8,
                    timeframe: {
                        start: Math.min(...members.map(m => m.timestamp)),
                        end: Math.max(...members.map(m => m.timestamp))
                    },
                    characteristics: {
                        project,
                        members: members.map(m => this.extractMemberName(m)),
                        collaborationIntensity: this.calculateCollaborationIntensity(members)
                    }
                });
            }
        }

        return patterns;
    }

    /**
     * 检测兴趣小组
     */
    private detectInterestCommunities(memories: Memory[]): Pattern[] {
        const interestGroups = this.groupByInterest(memories);
        const patterns: Pattern[] = [];

        for (const [interest, members] of interestGroups) {
            if (members.length >= 3) {
                patterns.push({
                    id: `interest-community-${interest}-${Date.now()}`,
                    type: 'community',
                    category: 'interaction',
                    description: `兴趣小组: ${interest} (${members.length}人)`,
                    confidence: 0.7,
                    timeframe: {
                        start: Math.min(...members.map(m => m.timestamp)),
                        end: Math.max(...members.map(m => m.timestamp))
                    },
                    characteristics: {
                        interest,
                        members: members.map(m => this.extractMemberName(m)),
                        activityLevel: this.calculateActivityLevel(members)
                    }
                });
            }
        }

        return patterns;
    }

    /**
     * 检测临时社区
     */
    private detectTemporaryCommunities(memories: Memory[]): Pattern[] {
        const temporaryGroups = this.groupByTemporaryEvents(memories);
        const patterns: Pattern[] = [];

        for (const [event, members] of temporaryGroups) {
            patterns.push({
                id: `temporary-community-${event}-${Date.now()}`,
                type: 'community',
                category: 'interaction',
                description: `临时小组: ${event} (${members.length}人)`,
                confidence: 0.6,
                timeframe: {
                    start: Math.min(...members.map(m => m.timestamp)),
                    end: Math.max(...members.map(m => m.timestamp))
                },
                characteristics: {
                    event,
                    members: members.map(m => this.extractMemberName(m)),
                    duration: this.calculateDuration(members)
                }
            });
        }

        return patterns;
    }

    /**
     * 分析交接模式
     */
    private analyzeHandoverPatterns(memories: Memory[]): Pattern[] {
        const handoverEvents = this.extractHandoverEvents(memories);
        const patterns: Pattern[] = [];

        // 检测交接频率
        const frequencyPattern = this.analyzeHandoverFrequency(handoverEvents);
        if (frequencyPattern) {
            patterns.push(frequencyPattern);
        }

        // 检测交接质量
        const qualityPattern = this.analyzeHandoverQuality(handoverEvents);
        if (qualityPattern) {
            patterns.push(qualityPattern);
        }

        // 检测交接风险
        const riskPattern = this.analyzeHandoverRisk(handoverEvents);
        if (riskPattern) {
            patterns.push(riskPattern);
        }

        return patterns;
    }

    /**
     * 分析知识流动模式
     */
    private analyzeKnowledgeFlowPatterns(memories: Memory[]): Pattern[] {
        const knowledgeFlows = this.extractKnowledgeFlows(memories);
        const patterns: Pattern[] = [];

        // 检测知识传播路径
        const propagationPattern = this.analyzeKnowledgePropagation(knowledgeFlows);
        if (propagationPattern) {
            patterns.push(propagationPattern);
        }

        // 检测知识瓶颈
        const bottleneckPattern = this.analyzeKnowledgeBottlenecks(knowledgeFlows);
        if (bottleneckPattern) {
            patterns.push(bottleneckPattern);
        }

        // 检测知识孤岛
        const siloPattern = this.analyzeKnowledgeSilos(knowledgeFlows);
        if (siloPattern) {
            patterns.push(siloPattern);
        }

        return patterns;
    }

    /**
     * 分析新成员融入模式
     */
    private analyzeOnboardingPatterns(memories: Memory[]): Pattern[] {
        const onboardingEvents = this.extractOnboardingEvents(memories);
        const patterns: Pattern[] = [];

        // 检测融入速度
        const speedPattern = this.analyzeOnboardingSpeed(onboardingEvents);
        if (speedPattern) {
            patterns.push(speedPattern);
        }

        // 检测融入质量
        const qualityPattern = this.analyzeOnboardingQuality(onboardingEvents);
        if (qualityPattern) {
            patterns.push(qualityPattern);
        }

        // 检测融入障碍
        const barrierPattern = this.analyzeOnboardingBarriers(onboardingEvents);
        if (barrierPattern) {
            patterns.push(barrierPattern);
        }

        return patterns;
    }

    /**
     * 分析会议模式
     */
    private analyzeMeetingPatterns(memories: Memory[]): Pattern[] {
        const meetingEvents = memories.filter(m => m.content.includes('meeting'));
        const patterns: Pattern[] = [];

        // 会议频率模式
        const frequencyPattern = this.analyzeMeetingFrequency(meetingEvents);
        if (frequencyPattern) {
            patterns.push(frequencyPattern);
        }

        // 会议参与度模式
        const participationPattern = this.analyzeMeetingParticipation(meetingEvents);
        if (participationPattern) {
            patterns.push(participationPattern);
        }

        // 会议效率模式
        const efficiencyPattern = this.analyzeMeetingEfficiency(meetingEvents);
        if (efficiencyPattern) {
            patterns.push(efficiencyPattern);
        }

        return patterns;
    }

    /**
     * 提取参与者
     */
    private extractParticipants(content: string): string[] {
        // 简化的参与者提取
        const participants = ['Alice', 'Bob', 'Charlie', 'David', 'Eve'];
        return participants.filter(name => content.includes(name));
    }

    /**
     * 估计连接数
     */
    private estimateConnections(name: string, memories: Memory[]): number {
        // 简化的连接数估计
        return memories.filter(m => m.content.includes(name)).length;
    }

    /**
     * 推断角色
     */
    private inferRole(person: IndividualCentrality): string {
        if (person.centrality > 20) return 'leader';
        if (person.centrality > 10) return 'senior';
        return 'member';
    }

    /**
     * 计算影响力
     */
    private calculateInfluence(person: TeamMember): number {
        return person.centrality * (person.role === 'leader' ? 1.5 : 1);
    }

    /**
     * 计算隔离度
     */
    private calculateIsolation(person: IndividualCentrality, allPersons: IndividualCentrality[]): number {
        const avgConnections = allPersons.reduce((sum, p) => sum + p.connections, 0) / allPersons.length;
        return Math.max(0, (avgConnections - person.connections) / avgConnections);
    }

    /**
     * 计算实际连接数
     */
    private countActualConnections(memories: Memory[]): number {
        // 简化计算
        return Math.min(memories.length, 20);
    }

    /**
     * 按项目分组
     */
    private groupByProject(memories: Memory[]): Map<string, Memory[]> {
        const groups = new Map<string, Memory[]>();

        for (const memory of memories) {
            const project = this.extractProject(memory.content);
            if (!groups.has(project)) {
                groups.set(project, []);
            }
            groups.get(project)!.push(memory);
        }

        return groups;
    }

    /**
     * 按兴趣分组
     */
    private groupByInterest(memories: Memory[]): Map<string, Memory[]> {
        const groups = new Map<string, Memory[]>();

        for (const memory of memories) {
            const interests = this.extractInterests(memory.content);
            for (const interest of interests) {
                if (!groups.has(interest)) {
                    groups.set(interest, []);
                }
                groups.get(interest)!.push(memory);
            }
        }

        return groups;
    }

    /**
     * 按临时事件分组
     */
    private groupByTemporaryEvents(memories: Memory[]): Map<string, Memory[]> {
        const groups = new Map<string, Memory[]>();

        for (const memory of memories) {
            const event = this.extractTemporaryEvent(memory.content);
            if (event && !groups.has(event)) {
                groups.set(event, []);
            }
            if (event) {
                groups.get(event)!.push(memory);
            }
        }

        return groups;
    }

    /**
     * 提取成员名称
     */
    private extractMemberName(memory: Memory): string {
        // 简化提取
        return memory.content.split(' ')[0];
    }

    /**
     * 计算协作强度
     */
    private calculateCollaborationIntensity(memories: Memory[]): number {
        return memories.length / 10; // 简化计算
    }

    /**
     * 计算活动水平
     */
    private calculateActivityLevel(memories: Memory[]): number {
        const avgImportance = memories.reduce((sum, m) => sum + m.importance, 0) / memories.length;
        return avgImportance;
    }

    /**
     * 计算持续时间
     */
    private calculateDuration(memories: Memory[]): number {
        if (memories.length === 0) return 0;
        const start = Math.min(...memories.map(m => m.timestamp));
        const end = Math.max(...memories.map(m => m.timestamp));
        return end - start;
    }

    /**
     * 提取项目
     */
    private extractProject(content: string): string {
        const match = content.match(/project\s+[:\-]?\s*([^\s,]+)/i);
        return match ? match[1] : 'unknown';
    }

    /**
     * 提取兴趣
     */
    private extractInterests(content: string): string[] {
        // 简化的兴趣提取
        const interests = ['frontend', 'backend', 'design', 'testing', 'devops'];
        return interests.filter(interest => content.includes(interest));
    }

    /**
     * 提取临时事件
     */
    private extractTemporaryEvent(content: string): string | null {
        const events = ['workshop', 'training', 'hackathon', 'retreat'];
        for (const event of events) {
            if (content.includes(event)) return event;
        }
        return null;
    }

    /**
     * 分析交接频率
     */
    private analyzeHandoverFrequency(handoverEvents: HandoverEvent[]): Pattern | null {
        const timeSpan = handoverEvents.length > 1
            ? handoverEvents[handoverEvents.length - 1].timestamp - handoverEvents[0].timestamp
            : 0;

        if (timeSpan > 0 && handoverEvents.length > 0) {
            const avgInterval = timeSpan / handoverEvents.length;
            const frequency = handoverEvents.length / (timeSpan / (24 * 60 * 60 * 1000)); // 每天次数

            return {
                id: `handover-frequency-${Date.now()}`,
                type: 'flow',
                category: 'interaction',
                description: `交接频率: ${frequency.toFixed(2)}次/天`,
                confidence: 0.8,
                timeframe: {
                    start: handoverEvents[0].timestamp,
                    end: handoverEvents[handoverEvents.length - 1].timestamp
                },
                characteristics: {
                    frequency,
                    avgInterval,
                    trend: this.analyzeTrend(handoverEvents.map(h => h.timestamp))
                }
            };
        }

        return null;
    }

    /**
     * 分析趋势
     */
    private analyzeTrend(timestamps: number[]): string {
        if (timestamps.length < 2) return 'stable';

        const firstHalf = timestamps.slice(0, Math.floor(timestamps.length / 2));
        const secondHalf = timestamps.slice(Math.floor(timestamps.length / 2));

        const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
        const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;

        if (secondAvg > firstAvg * 1.1) return 'increasing';
        if (secondAvg < firstAvg * 0.9) return 'decreasing';
        return 'stable';
    }
}

interface IndividualCentrality {
    name: string;
    centrality: number;
    connections: number;
}

interface TeamMember {
    name: string;
    centrality: number;
    role?: string;
    influence?: number;
    isolation?: number;
}

interface HandoverEvent {
    from: string;
    to: string;
    timestamp: number;
    quality: number;
}