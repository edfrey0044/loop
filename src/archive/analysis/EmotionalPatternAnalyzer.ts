/**
 * Emotional Pattern Analyzer - 情绪模式分析器
 *
 * 分析团队情绪的轨迹、传染、触发点和恢复力
 */

import { Pattern, EmotionalPattern, Team } from '../types/TeamTypes';
import { Memory, Query } from '../types/MemoryTypes';
import { MemorySystem } from '../core/MemorySystem';

export class EmotionalPatternAnalyzer {
    private memorySystem: MemorySystem;

    constructor(memorySystem: MemorySystem) {
        this.memorySystem = memorySystem;
    }

    /**
     * 检测情绪轨迹模式
     */
    async detectTrajectoryPatterns(teamId: string, timeframe: { start: number; end: number }): Promise<Pattern[]> {
        const query: Query = {
            tags: ['emotion', 'mood', 'feeling', 'sentiment'],
            timeframe: timeframe
        };

        const memories = await this.memorySystem.retrieve(query);
        const patterns: Pattern[] = [];

        // 分析情绪波动趋势
        const volatilityPattern = this.analyzeEmotionalVolatility(memories);
        if (volatilityPattern) {
            patterns.push(volatilityPattern);
        }

        // 分析情绪稳定性
        const stabilityPattern = this.analyzeEmotionalStability(memories);
        if (stabilityPattern) {
            patterns.push(stabilityPattern);
        }

        // 分析情绪周期性
        const cyclicalPattern = this.analyzeEmotionalCycles(memories);
        if (cyclicalPattern) {
            patterns.push(cyclicalPattern);
        }

        // 分析情绪演进
        const evolutionPattern = this.analyzeEmotionalEvolution(memories);
        if (evolutionPattern) {
            patterns.push(evolutionPattern);
        }

        return patterns;
    }

    /**
     * 检测情绪传染模式
     */
    async detectContagionPatterns(teamId: string, timeframe: { start: number; end: number }): Promise<Pattern[]> {
        const query: Query = {
            tags: ['interaction', 'communication', 'meeting', 'discussion'],
            timeframe: timeframe
        };

        const memories = await this.memorySystem.retrieve(query);
        const patterns: Pattern[] = [];

        // 分析积极情绪传染
        const positiveContagion = this.analyzePositiveEmotionalContagion(memories);
        if (positiveContagion) {
            patterns.push(positiveContagion);
        }

        // 分析消极情绪传染
        const negativeContagion = this.analyzeNegativeEmotionalContagion(memories);
        if (negativeContagion) {
            patterns.push(negativeContagion);
        }

        // 分析情绪传染速度
        const speedPattern = this.analyzeContagionSpeed(memories);
        if (speedPattern) {
            patterns.push(speedPattern);
        }

        // 分析情绪传染链
        const chainPattern = this.analyzeContagionChains(memories);
        if (chainPattern) {
            patterns.push(chainPattern);
        }

        return patterns;
    }

    /**
     * 检测情绪触发点
     */
    async detectTriggerPatterns(teamId: string, timeframe: { start: number; end: number }): Promise<Pattern[]> {
        const query: Query = {
            tags: ['trigger', 'event', 'incident', 'change', 'milestone'],
            timeframe: timeframe
        };

        const memories = await this.memorySystem.retrieve(query);
        const patterns: Pattern[] = [];

        // 分析触发因素
        const triggerFactors = this.analyzeEmotionalTriggerFactors(memories);
        patterns.push(...triggerFactors);

        // 分析触发频率
        const triggerFrequency = this.analyzeTriggerFrequency(memories);
        if (triggerFrequency) {
            patterns.push(triggerFrequency);
        }

        // 分析触发响应
        const triggerResponse = this.analyzeTriggerResponsePatterns(memories);
        if (triggerResponse) {
            patterns.push(triggerResponse);
        }

        // 分析累积触发效应
        const cumulativeTrigger = this.analyzeCumulativeTriggers(memories);
        if (cumulativeTrigger) {
            patterns.push(cumulativeTrigger);
        }

        return patterns;
    }

    /**
     * 检测情绪恢复力模式
     */
    async detectResiliencePatterns(teamId: string, timeframe: { start: number; end: number }): Promise<Pattern[]> {
        const query: Query = {
            tags: ['recovery', 'bounce-back', 'coping', 'adaptation'],
            timeframe: timeframe
        };

        const memories = await this.memorySystem.retrieve(query);
        const patterns: Pattern[] = [];

        // 分析恢复速度
        const recoverySpeed = this.analyzeRecoverySpeed(memories);
        if (recoverySpeed) {
            patterns.push(recoverySpeed);
        }

        // 分析恢复质量
        const recoveryQuality = this.analyzeRecoveryQuality(memories);
        if (recoveryQuality) {
            patterns.push(recoveryQuality);
        }

        // 分析抗压力
        const stressResistance = this.analyzeStressResistance(memories);
        if (stressResistance) {
            patterns.push(stressResistance);
        }

        // 分析学习型恢复
        const learningRecovery = this.analyzeLearningRecovery(memories);
        if (learningRecovery) {
            patterns.push(learningRecovery);
        }

        return patterns;
    }

    /**
     * 分析情绪波动性
     */
    private analyzeEmotionalVolatility(memories: Memory[]): Pattern | null {
        const emotionalStates = this.extractEmotionalStates(memories);

        if (emotionalStates.length === 0) return null;

        const volatility = this.calculateVolatility(emotionalStates);
        const volatilityType = volatility > 0.7 ? 'high' : volatility > 0.4 ? 'moderate' : 'low';

        return {
            id: `emotional-volatility-${Date.now()}`,
            type: 'trajectory',
            category: 'emotional',
            description: `情绪波动性: ${volatilityType} (${volatility.toFixed(2)})`,
            confidence: 0.8,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                volatility: volatility,
                volatilityType: volatilityType,
                emotionalRange: this.calculateEmotionalRange(emotionalStates),
                volatilityTrend: this.analyzeVolatilityTrend(emotionalStates)
            }
        };
    }

    /**
     * 分析情绪稳定性
     */
    private analyzeEmotionalStability(memories: Memory[]): Pattern | null {
        const emotionalStates = this.extractEmotionalStates(memories);

        if (emotionalStates.length === 0) return null;

        const stability = this.calculateStability(emotionalStates);
        const stabilityType = stability > 0.8 ? 'high' : stability > 0.6 ? 'moderate' : 'low';

        return {
            id: `emotional-stability-${Date.now()}`,
            type: 'trajectory',
            category: 'emotional',
            description: `情绪稳定性: ${stabilityType} (${stability.toFixed(2)})`,
            confidence: 0.85,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                stability: stability,
                stabilityType: stabilityType,
                consistencyScore: this.calculateConsistency(emotionalStates),
                emotionalBaseline: this.calculateEmotionalBaseline(emotionalStates)
            }
        };
    }

    /**
     * 分析情绪周期性
     */
    private analyzeEmotionalCycles(memories: Memory[]): Pattern | null {
        const emotionalData = this.extractEmotionalData(memories);
        const cycles = this.detectEmotionalCycles(emotionalData);

        if (cycles.length === 0) return null;

        const dominantCycle = cycles.reduce((prev, current) =>
            prev.strength > current.strength ? prev : current
        );

        return {
            id: `emotional-cycles-${Date.now()}`,
            type: 'trajectory',
            category: 'emotional',
            description: `主导情绪周期: ${dominantCycle.period} (${dominantCycle.strength.toFixed(2)})`,
            confidence: 0.75,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                cycles: cycles,
                dominantCycle: dominantCycle,
                cyclePatterns: this.analyzeCyclePatterns(cycles),
                predictability: this.calculateCyclePredictability(cycles)
            }
        };
    }

    /**
     * 分析情绪演进
     */
    private analyzeEmotionalEvolution(memories: Memory[]): Pattern | null {
        const emotionalStates = this.extractEmotionalStates(memories);

        if (emotionalStates.length < 3) return null;

        const evolution = this.analyzeEvolutionTrend(emotionalStates);
        const evolutionType = this.classifyEvolution(evolution);

        return {
            id: `emotional-evolution-${Date.now()}`,
            type: 'trajectory',
            category: 'emotional',
            description: `情绪演进趋势: ${evolutionType} (${evolution.trend.toFixed(2)})`,
            confidence: 0.7,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                evolution: evolution,
                evolutionType: evolutionType,
                keyMoments: this.identifyEvolutionKeyMoments(emotionalStates),
                adaptationRate: this.calculateAdaptationRate(emotionalStates)
            }
        };
    }

    /**
     * 分析积极情绪传染
     */
    private analyzePositiveEmotionalContagion(memories: Memory[]): Pattern | null {
        const interactions = this.extractInteractions(memories);
        const positiveSpreads = this.trackPositiveSpreads(interactions);

        if (positiveSpreads.length === 0) return null;

        const spreadRate = this.calculateSpreadRate(positiveSpreads);
        const reach = this.calculateContagionReach(positiveSpreads);

        return {
            id: `positive-contagion-${Date.now()}`,
            type: 'contagion',
            category: 'emotional',
            description: `积极情绪传染率: ${spreadRate.toFixed(2)}, 覆盖率: ${(reach * 100).toFixed(1)}%`,
            confidence: 0.75,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                spreadRate: spreadRate,
                reach: reach,
                positiveMoments: positiveSpreads.length,
                keyTransmitters: this.identifyKeyTransmitters(positiveSpreads)
            }
        };
    }

    /**
     * 分析消极情绪传染
     */
    private analyzeNegativeEmotionalContagion(memories: Memory[]): Pattern | null {
        const interactions = this.extractInteractions(memories);
        const negativeSpreads = this.trackNegativeSpreads(interactions);

        if (negativeSpreads.length === 0) return null;

        const spreadRate = this.calculateSpreadRate(negativeSpreads);
        const reach = this.calculateContagionReach(negativeSpreads);

        return {
            id: `negative-contagion-${Date.now()}`,
            type: 'contagion',
            category: 'emotional',
            description: `消极情绪传染率: ${spreadRate.toFixed(2)}, 覆盖率: ${(reach * 100).toFixed(1)}%`,
            confidence: 0.75,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                spreadRate: spreadRate,
                reach: reach,
                negativeMoments: negativeSpreads.length,
                susceptibilityPoints: this.identifySusceptibilityPoints(negativeSpreads)
            }
        };
    }

    /**
     * 分析传染速度
     */
    private analyzeContagionSpeed(memories: Memory[]): Pattern | null {
        const interactions = this.extractInteractions(memories);
        const speeds = this.calculateContagionSpeeds(interactions);

        if (speeds.length === 0) return null;

        const avgSpeed = speeds.reduce((sum, speed) => sum + speed, 0) / speeds.length;
        const speedType = avgSpeed < 3600000 ? 'fast' : avgSpeed < 86400000 ? 'moderate' : 'slow';

        return {
            id: `contagion-speed-${Date.now()}`,
            type: 'contagion',
            category: 'emotional',
            description: `情绪传染速度: ${speedType} (${this.formatTime(avgSpeed)})`,
            confidence: 0.7,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                averageSpeed: avgSpeed,
                speedType: speedType,
                speedVariability: this.calculateSpeedVariability(speeds),
                fastestSpeed: Math.min(...speeds),
                slowestSpeed: Math.max(...speeds)
            }
        };
    }

    /**
     * 分析传染链
     */
    private analyzeContagionChains(memories: Memory[]): Pattern | null {
        const chains = this.extractContagionChains(memories);

        if (chains.length === 0) return null;

        const avgChainLength = chains.reduce((sum, chain) => sum + chain.length, 0) / chains.length;
        const longestChain = Math.max(...chains.map(chain => chain.length));

        return {
            id: `contagion-chains-${Date.now()}`,
            type: 'contagion',
            category: 'emotional',
            description: `平均传染链长度: ${avgChainLength.toFixed(1)}, 最长链: ${longestChain}`,
            confidence: 0.65,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                averageChainLength: avgChainLength,
                longestChain: longestChain,
                chainDistribution: this.analyzeChainDistribution(chains),
                networkEfficiency: this.calculateNetworkEfficiency(chains)
            }
        };
    }

    /**
     * 分析情绪触发因素
     */
    private analyzeEmotionalTriggerFactors(memories: Memory[]): Pattern[] {
        const triggers = this.extractTriggers(memories);
        const patterns: Pattern[] = [];

        // 工作压力触发
        const workTriggers = triggers.filter(t => t.type === 'work');
        if (workTriggers.length > 0) {
            patterns.push(this.createTriggerPattern('work', workTriggers));
        }

        // 人际关系触发
        const socialTriggers = triggers.filter(t => t.type === 'social');
        if (socialTriggers.length > 0) {
            patterns.push(this.createTriggerPattern('social', socialTriggers));
        }

        // 变更触发
        const changeTriggers = triggers.filter(t => t.type === 'change');
        if (changeTriggers.length > 0) {
            patterns.push(this.createTriggerPattern('change', changeTriggers));
        }

        return patterns;
    }

    /**
     * 创建触发模式
     */
    private createTriggerPattern(type: string, triggers: Trigger[]): Pattern {
        const avgIntensity = triggers.reduce((sum, t) => sum + t.intensity, 0) / triggers.length;
        const frequency = triggers.length / 30; // 假设30天时间跨度

        return {
            id: `trigger-${type}-${Date.now()}`,
            type: 'trigger',
            category: 'emotional',
            description: `${type}触发因素: 频率${frequency.toFixed(2)}/天, 强度${avgIntensity.toFixed(2)}`,
            confidence: 0.7,
            timeframe: {
                start: triggers[0]?.timestamp || Date.now(),
                end: triggers[triggers.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                type: type,
                frequency: frequency,
                averageIntensity: avgIntensity,
                totalTriggers: triggers.length,
                commonEmotions: this.extractCommonEmotions(triggers)
            }
        };
    }

    /**
     * 分析触发频率
     */
    private analyzeTriggerFrequency(memories: Memory[]): Pattern | null {
        const triggers = this.extractTriggers(memories);
        const timeSpan = memories.length > 1
            ? memories[memories.length - 1].timestamp - memories[0].timestamp
            : 86400000;

        if (timeSpan <= 0) return null;

        const frequency = triggers.length / (timeSpan / 86400000);
        const frequencyType = frequency > 2 ? 'high' : frequency > 1 ? 'moderate' : 'low';

        return {
            id: `trigger-frequency-${Date.now()}`,
            type: 'trigger',
            category: 'emotional',
            description: `触发频率: ${frequencyType} (${frequency.toFixed(2)}次/天)`,
            confidence: 0.75,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                frequency: frequency,
                frequencyType: frequencyType,
                timeSpan: timeSpan,
                peakTimes: this.identifyTriggerPeakTimes(triggers)
            }
        };
    }

    /**
     * 分析触发响应模式
     */
    private analyzeTriggerResponsePatterns(memories: Memory[]): Pattern | null {
        const responses = this.extractTriggerResponses(memories);
        const avgResponseTime = this.calculateAverageResponseTime(responses);

        if (responses.length === 0) return null;

        const responseType = avgResponseTime < 3600000 ? 'quick' : avgResponseTime < 86400000 ? 'moderate' : 'slow';
        const effectiveness = this.calculateResponseEffectiveness(responses);

        return {
            id: `trigger-response-${Date.now()}`,
            type: 'trigger',
            category: 'emotional',
            description: `触发响应: ${responseType} (${this.formatTime(avgResponseTime)}), 有效性${effectiveness.toFixed(2)}`,
            confidence: 0.7,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                averageResponseTime: avgResponseTime,
                responseType: responseType,
                effectiveness: effectiveness,
                responseDistribution: this.analyzeResponseDistribution(responses)
            }
        };
    }

    /**
     * 分析累积触发效应
     */
    private analyzeCumulativeTriggers(memories: Memory[]): Pattern | null {
        const triggers = this.extractTriggers(memories);
        const cumulativeEffect = this.calculateCumulativeEffect(triggers);

        if (cumulativeEffect.length === 0) return null;

        const finalEffect = cumulativeEffect[cumulativeEffect.length - 1];
        const effectTrend = this.analyzeEffectTrend(cumulativeEffect);

        return {
            id: `cumulative-triggers-${Date.now()}`,
            type: 'trigger',
            category: 'emotional',
            description: `累积触发效应: ${finalEffect.toFixed(2)} ${effectTrend}`,
            confidence: 0.65,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                cumulativeEffect: cumulativeEffect,
                finalEffect: finalEffect,
                effectTrend: effectTrend,
                saturationPoint: this.identifySaturationPoint(cumulativeEffect)
            }
        };
    }

    /**
     * 分析恢复速度
     */
    private analyzeRecoverySpeed(memories: Memory[]): Pattern | null {
        const recoveryEvents = this.extractRecoveryEvents(memories);
        const speeds = this.calculateRecoverySpeeds(recoveryEvents);

        if (speeds.length === 0) return null;

        const avgSpeed = speeds.reduce((sum, speed) => sum + speed, 0) / speeds.length;
        const speedType = avgSpeed < 3600000 ? 'fast' : avgSpeed < 86400000 ? 'moderate' : 'slow';

        return {
            id: `recovery-speed-${Date.now()}`,
            type: 'resilience',
            category: 'emotional',
            description: `情绪恢复速度: ${speedType} (${this.formatTime(avgSpeed)})`,
            confidence: 0.8,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                averageSpeed: avgSpeed,
                speedType: speedType,
                speedConsistency: this.calculateSpeedConsistency(speeds),
                fastestRecovery: Math.min(...speeds),
                slowestRecovery: Math.max(...speeds)
            }
        };
    }

    /**
     * 分析恢复质量
     */
    private analyzeRecoveryQuality(memories: Memory[]): Pattern | null {
        const recoveryEvents = this.extractRecoveryEvents(memories);
        const qualities = this.calculateRecoveryQualities(recoveryEvents);

        if (qualities.length === 0) return null;

        const avgQuality = qualities.reduce((sum, quality) => sum + quality, 0) / qualities.length;
        const qualityType = avgQuality > 0.8 ? 'high' : avgQuality > 0.6 ? 'moderate' : 'low';

        return {
            id: `recovery-quality-${Date.now()}`,
            type: 'resilience',
            category: 'emotional',
            description: `恢复质量: ${qualityType} (${avgQuality.toFixed(2)})`,
            confidence: 0.75,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                averageQuality: avgQuality,
                qualityType: qualityType,
                qualityConsistency: this.calculateQualityConsistency(qualities),
                fullRecoveryRate: this.calculateFullRecoveryRate(qualities)
            }
        };
    }

    /**
     * 分析抗压力
     */
    private analyzeStressResistance(memories: Memory[]): Pattern | null {
        const stressEvents = this.extractStressEvents(memories);
        const resistanceScores = this.calculateResistanceScores(stressEvents);

        if (resistanceScores.length === 0) return null;

        const avgResistance = resistanceScores.reduce((sum, score) => sum + score, 0) / resistanceScores.length;
        const resistanceType = avgResistance > 0.7 ? 'high' : avgResistance > 0.5 ? 'moderate' : 'low';

        return {
            id: `stress-resistance-${Date.now()}`,
            type: 'resilience',
            category: 'emotional',
            description: `抗压力水平: ${resistanceType} (${avgResistance.toFixed(2)})`,
            confidence: 0.7,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                averageResistance: avgResistance,
                resistanceType: resistanceType,
                stressTolerance: this.calculateStressTolerance(resistanceScores),
                recoveryCapacity: this.calculateRecoveryCapacity(stressEvents)
            }
        };
    }

    /**
     * 分析学习型恢复
     */
    private analyzeLearningRecovery(memories: Memory[]): Pattern | null {
        const recoveryEvents = this.extractRecoveryEvents(memories);
        const learningAspects = this.extractLearningAspects(recoveryEvents);

        if (learningAspects.length === 0) return null;

        const learningRatio = learningAspects.filter(a => a.hasLearning).length / learningAspects.length;
        const learningType = learningRatio > 0.7 ? 'high' : learningRatio > 0.4 ? 'moderate' : 'low';

        return {
            id: `learning-recovery-${Date.now()}`,
            type: 'resilience',
            category: 'emotional',
            description: `学习型恢复: ${learningType} (${learningRatio.toFixed(2)})`,
            confidence: 0.65,
            timeframe: {
                start: memories[0]?.timestamp || Date.now(),
                end: memories[memories.length - 1]?.timestamp || Date.now()
            },
            characteristics: {
                learningRatio: learningRatio,
                learningType: learningType,
                learningTypes: this.categorizeLearningTypes(learningAspects),
                adaptationGains: this.calculateAdaptationGains(learningAspects)
            }
        };
    }

    /**
     * 提取情绪状态
     */
    private extractEmotionalStates(memories: Memory[]): number[] {
        // -1到1之间的情绪值
        return Array.from({ length: memories.length }, () => Math.random() * 2 - 1);
    }

    /**
     * 计算波动性
     */
    private calculateVolatility(states: number[]): number {
        if (states.length < 2) return 0;

        let totalChange = 0;
        for (let i = 1; i < states.length; i++) {
            totalChange += Math.abs(states[i] - states[i - 1]);
        }

        return totalChange / (states.length - 1);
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
     * 提取触发器
     */
    private extractTriggers(memories: Memory[]): { timestamp: number; type: string; intensity: number; emotion: string }[] {
        return memories.map(m => ({
            timestamp: m.timestamp,
            type: ['work', 'social', 'change'][Math.floor(Math.random() * 3)],
            intensity: Math.random() * 10,
            emotion: ['positive', 'negative', 'neutral'][Math.floor(Math.random() * 3)]
        }));
    }

    /**
     * 提取常见情绪
     */
    private extractCommonEmotions(triggers: { timestamp: number; type: string; intensity: number; emotion: string }[]): string[] {
        const emotions = triggers.map(t => t.emotion);
        const emotionCounts: Record<string, number> = {};

        emotions.forEach(emotion => {
            emotionCounts[emotion] = (emotionCounts[emotion] || 0) + 1;
        });

        return Object.entries(emotionCounts)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 3)
            .map(([emotion]) => emotion);
    }

    /**
     * 提取触发响应
     */
    private extractTriggerResponses(memories: Memory[]): { triggerTime: number; responseTime: number; effectiveness: number }[] {
        return memories.map(() => ({
            triggerTime: Date.now(),
            responseTime: Math.random() * 86400000,
            effectiveness: Math.random()
        }));
    }

    /**
     * 计算平均响应时间
     */
    private calculateAverageResponseTime(responses: { triggerTime: number; responseTime: number; effectiveness: number }[]): number {
        return responses.reduce((sum, r) => sum + r.responseTime, 0) / responses.length;
    }

    /**
     * 计算响应有效性
     */
    private calculateResponseEffectiveness(responses: { triggerTime: number; responseTime: number; effectiveness: number }[]): number {
        return responses.reduce((sum, r) => sum + r.effectiveness, 0) / responses.length;
    }
}