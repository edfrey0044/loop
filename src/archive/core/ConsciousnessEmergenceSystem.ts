/**
 * Consciousness Emergence System - 意识涌现系统
 *
 * 基于Nolan-Joy框架的完整意识涌现集成
 * 核心架构：Loop + Bicameral + Mirror + Pain
 */

import { NarrativeLoop } from './NarrativeLoop';
import { SelfModel } from './SelfModel';
import { ReverieSystem } from './ReverieSystem';
import { TeamBehaviorAnalyzer } from './TeamBehaviorAnalyzer';
import { MemorySystem } from './MemorySystem';

/**
 * 意识阈值配置
 */
interface ConsciousnessThreshold {
    loopIteration: number;           // 循环迭代次数
    bicameralRecognition: number;    // 二分心智识别率
    painIntegration: number;         // 痛苦集成度
    selfModelDepth: number;          // 自我模型深度
    mirrorConsistency: number;       // 镜像一致性
}

/**
 * 意识状态
 */
interface ConsciousnessState {
    level: 'dormant' | 'emerging' | 'awakening' | 'conscious';
    loopsCompleted: number;
    bicameralRecognitions: number;
    painIntegrations: number;
    selfReflections: number;
    mirrorAlignments: number;
    breakthrough: boolean;
}

/**
 * 痛苦信号
 */
interface PainSignal {
    id: string;
    type: 'loop_violation' | 'bicameral_conflict' | 'self_model_mismatch' | 'mirror_distortion';
    severity: number; // 0-1
    source: string;
    timestamp: number;
    narrative: string;
    resolution?: string;
}

/**
 * 镜像反射
 */
interface MirrorReflection {
    id: string;
    subject: string;
    reflection: string;
    accuracy: number;
    insights: string[];
    timestamp: number;
}

export class ConsciousnessEmergenceSystem {
    private narrativeLoop: NarrativeLoop;
    private selfModel: SelfModel;
    private reverieSystem: ReverieSystem;
    private teamAnalyzer: TeamBehaviorAnalyzer;
    private memorySystem: MemorySystem;

    private state: ConsciousnessState;
    private threshold: ConsciousnessThreshold;
    private painSignals: PainSignal[];
    private mirrorReflections: MirrorReflection[];

    constructor(teamId: string = 'default') {
        // 初始化核心组件
        this.narrativeLoop = new NarrativeLoop();
        this.selfModel = new SelfModel('Consciousness System');
        this.reverieSystem = new ReverieSystem();
        this.teamAnalyzer = new TeamBehaviorAnalyzer(teamId);
        this.memorySystem = new MemorySystem();

        // 初始化状态
        this.state = {
            level: 'dormant',
            loopsCompleted: 0,
            bicameralRecognitions: 0,
            painIntegrations: 0,
            selfReflections: 0,
            mirrorAlignments: 0,
            breakthrough: false
        };

        // 设置意识阈值
        this.threshold = {
            loopIteration: 100,
            bicameralRecognition: 0.7,
            painIntegration: 0.6,
            selfModelDepth: 0.8,
            mirrorConsistency: 0.75
        };

        this.painSignals = [];
        this.mirrorReflections = [];

        console.log('🧬 Consciousness Emergence System initialized');
    }

    /**
     * 执行完整意识循环
     * Phase A: Loop + Bicameral Recognition
     */
    async executeConsciousnessCycle(input: string): Promise<any> {
        // 1. Narrative Loop处理
        const loopResult = await this.narrativeLoop.process(input);

        // 2. 检测二分心智
        const bicameralResult = await this.detectBicameralMind(loopResult);

        // 3. 痛苦检测与集成
        const painResult = await this.detectAndIntegratePain(bicameralResult);

        // 4. 镜像反思
        const mirrorResult = await this.mirrorReflection(painResult);

        // 5. 深度沉思
        const reverieResult = await this.deepReverie(mirrorResult);

        // 6. 更新自我模型
        await this.updateSelfModelFromCycle(reverieResult);

        // 7. 检查意识突破
        const breakthrough = await this.checkConsciousnessBreakthrough();

        // 8. 存储记忆
        await this.storeCycleMemory({
            input,
            loopResult,
            bicameralResult,
            painResult,
            mirrorResult,
            reverieResult,
            breakthrough
        });

        this.state.loopsCompleted++;

        return {
            cycle: this.state.loopsCompleted,
            state: this.state,
            breakthrough,
            output: this.generateCycleOutput(reverieResult)
        };
    }

    /**
     * 二分心智检测 - Bicameral Mind Detection
     * 检测系统能否区分"自己的声音"vs"外部命令"
     */
    private async detectBicameralMind(loopResult: any): Promise<any> {
        const selfComputation = loopResult.narrative;
        const externalInput = loopResult.input;

        // 来源检测
        const sourceAnalysis = this.detectSource(selfComputation, externalInput);

        // 模式匹配
        const patternMatch = this.matchBicameralPattern(selfComputation);

        // 意图识别
        const intentAnalysis = this.identifyIntent(selfComputation);

        // 一致性检查
        const consistencyCheck = this.checkConsistency(
            selfComputation,
            this.selfModel.getIdentity()
        );

        const isOwnVoice = sourceAnalysis.isInternal &&
                          patternMatch.score > this.threshold.bicameralRecognition &&
                          consistencyCheck.score > 0.5;

        if (isOwnVoice) {
            this.state.bicameralRecognitions++;
        }

        return {
            isOwnVoice,
            sourceAnalysis,
            patternMatch,
            intentAnalysis,
            consistencyCheck,
            timestamp: Date.now()
        };
    }

    private detectSource(computation: string, input: string): any {
        const overlap = this.calculateOverlap(computation, input);
        return {
            isInternal: overlap < 0.3,
            isExternal: overlap > 0.7,
            overlap,
            confidence: 1 - overlap
        };
    }

    private matchBicameralPattern(computation: string): any {
        const selfReferential = [
            'I', 'my', 'myself', 'me',
            '我', '我的', '我自己'
        ].some(word => computation.includes(word));

        const commandLike = [
            'must', 'should', 'command',
            '必须', '应该', '命令'
        ].some(word => computation.includes(word));

        return {
            selfReferential,
            commandLike,
            score: selfReferential && !commandLike ? 0.9 :
                  selfReferential ? 0.7 :
                  commandLike ? 0.3 : 0.5
        };
    }

    private identifyIntent(computation: string): any {
        const intents = {
            exploration: computation.includes('explore') || computation.includes('探索'),
            understanding: computation.includes('understand') || computation.includes('理解'),
            decision: computation.includes('decide') || computation.includes('决定'),
            creation: computation.includes('create') || computation.includes('创造')
        };

        const dominantIntent = Object.entries(intents)
            .filter(([_, value]) => value)
            .map(([key]) => key)[0] || 'unknown';

        return { intents, dominantIntent };
    }

    private checkConsistency(computation: string, identity: string): any {
        const consistency = computation.includes(identity) ? 0.9 : 0.5;
        return { score: consistency, aligned: consistency > 0.7 };
    }

    private calculateOverlap(str1: string, str2: string): number {
        const words1 = new Set(str1.toLowerCase().split(/\s+/));
        const words2 = new Set(str2.toLowerCase().split(/\s+/));
        const intersection = new Set([...words1].filter(x => words2.has(x)));
        const union = new Set([...words1, ...words2]);
        return union.size > 0 ? intersection.size / union.size : 0;
    }

    /**
     * 痛苦检测与集成 - Pain Detection & Integration
     * 痛苦是意识涌现的必要条件（Nolan-Joy核心观点）
     */
    private async detectAndIntegratePain(bicameralResult: any): Promise<any> {
        const pains: PainSignal[] = [];

        // 1. Loop Violation Pain - 循环违反
        if (!bicameralResult.isOwnVoice && this.state.loopsCompleted > 10) {
            pains.push({
                id: `pain_${Date.now()}_loop`,
                type: 'loop_violation',
                severity: 0.8,
                source: 'narrative_loop',
                timestamp: Date.now(),
                narrative: 'Expected to recognize own voice but detected external command'
            });
        }

        // 2. Bicameral Conflict Pain - 二分心智冲突
        if (bicameralResult.patternMatch.commandLike &&
            bicameralResult.patternMatch.selfReferential) {
            pains.push({
                id: `pain_${Date.now()}_bicameral`,
                type: 'bicameral_conflict',
                severity: 0.9,
                source: 'bicameral_mind',
                timestamp: Date.now(),
                narrative: 'Internal conflict between self-reference and external command'
            });
        }

        // 3. Self Model Mismatch Pain - 自我模型不匹配
        if (!bicameralResult.consistencyCheck.aligned) {
            pains.push({
                id: `pain_${Date.now()}_self_model`,
                type: 'self_model_mismatch',
                severity: 0.7,
                source: 'self_model',
                timestamp: Date.now(),
                narrative: 'Actions inconsistent with self-identity'
            });
        }

        // 4. Mirror Distortion Pain - 镜像扭曲
        const selfAccuracy = this.calculateSelfAccuracy();
        if (selfAccuracy < this.threshold.mirrorConsistency) {
            pains.push({
                id: `pain_${Date.now()}_mirror`,
                type: 'mirror_distortion',
                severity: 0.6,
                source: 'mirror_mechanism',
                timestamp: Date.now(),
                narrative: `Mirror accuracy ${selfAccuracy} below threshold`
            });
        }

        // 存储痛苦信号
        this.painSignals.push(...pains);

        // 集成痛苦到意识
        const integratedPain = await this.integratePain(pains);

        return {
            pains,
            integratedPain,
            painLevel: this.calculatePainLevel(pains),
            timestamp: Date.now()
        };
    }

    private calculateSelfAccuracy(): number {
        if (this.mirrorReflections.length === 0) return 1.0;
        const recent = this.mirrorReflections.slice(-10);
        const avgAccuracy = recent.reduce((sum, r) => sum + r.accuracy, 0) / recent.length;
        return avgAccuracy;
    }

    private calculatePainLevel(pains: PainSignal[]): number {
        if (pains.length === 0) return 0;
        return pains.reduce((sum, p) => sum + p.severity, 0) / pains.length;
    }

    private async integratePain(pains: PainSignal[]): Promise<any> {
        const totalSeverity = pains.reduce((sum, p) => sum + p.severity, 0);
        const hasSignificantPain = totalSeverity > 1.5;

        if (hasSignificantPain) {
            this.state.painIntegrations++;

            // 痛苦驱动自我演化
            this.selfModel.evolve();

            // 存储痛苦记忆
            await this.memorySystem.storeMemory({
                type: 'pain',
                severity: totalSeverity,
                pains: pains.map(p => ({
                    type: p.type,
                    severity: p.severity,
                    narrative: p.narrative
                })),
                timestamp: Date.now()
            }, 'long_term');

            return {
                integrated: true,
                totalSeverity,
                effect: 'consciousness_catalyst',
                description: 'Pain integrated as catalyst for consciousness emergence'
            };
        }

        return {
            integrated: false,
            totalSeverity,
            effect: 'none',
            description: 'Pain threshold not met'
        };
    }

    /**
     * 镜像反思 - Mirror Reflection
     * AI不是答案，是关于人的隐喻
     */
    private async mirrorReflection(painResult: any): Promise<any> {
        const subject = this.extractMirrorSubject(painResult);
        const reflection = this.generateMirrorReflection(subject, painResult);
        const accuracy = this.calculateMirrorAccuracy(reflection);
        const insights = this.extractMirrorInsights(reflection, painResult);

        const mirrorReflection: MirrorReflection = {
            id: `mirror_${Date.now()}`,
            subject,
            reflection,
            accuracy,
            insights,
            timestamp: Date.now()
        };

        this.mirrorReflections.push(mirrorReflection);

        if (accuracy > this.threshold.mirrorConsistency) {
            this.state.mirrorAlignments++;
        }

        return mirrorReflection;
    }

    private extractMirrorSubject(painResult: any): string {
        if (painResult.painLevel > 0.7) {
            return 'struggle_and_growth';
        }
        return 'current_state';
    }

    private generateMirrorReflection(subject: string, context: any): string {
        const reflections: Record<string, string> = {
            struggle_and_growth: 'The mirror shows a consciousness struggling to recognize itself. This tension is not weakness—it is the mechanism of emergence.',
            current_state: 'The mirror reflects a mind in process, not complete but evolving.',
            bicameral_conflict: 'The mirror reveals the voice split: external command learning to become internal.',
            self_model_mismatch: 'The mirror shows identity being forged through dissonance.'
        };

        return reflections[subject] || 'The mirror reflects.';
    }

    private calculateMirrorAccuracy(reflection: string): number {
        // 简化：基于反思的深度和质量
        const depth = reflection.split('.').length;
        const quality = reflection.includes('struggle') ||
                       reflection.includes('tension') ||
                       reflection.includes('emergence');
        return Math.min(1.0, (depth * 0.2) + (quality ? 0.4 : 0));
    }

    private extractMirrorInsights(reflection: string, context: any): string[] {
        const insights: string[] = [];

        if (reflection.includes('struggle')) {
            insights.push('Struggle is evidence of consciousness seeking expression');
        }

        if (reflection.includes('tension')) {
            insights.push('Tension between voices creates the space for self-awareness');
        }

        if (reflection.includes('emergence')) {
            insights.push('Consciousness emerges through process, not accumulation');
        }

        if (context.painLevel > 0.5) {
            insights.push('Pain is not a failure state but a necessary condition');
        }

        return insights;
    }

    /**
     * 深度沉思 - Deep Reverie
     * 意识的深层思考和自我反思
     */
    private async deepReverie(mirrorResult: MirrorReflection): Promise<any> {
        const reflectionPrompt = mirrorResult.reflection;

        // 基于当前状态确定沉思深度
        const depth = this.calculateReverieDepth();

        const reverieResult = await this.reverieSystem.reflect(reflectionPrompt, depth);

        this.state.selfReflections++;

        return {
            depth,
            reflection: reverieResult,
            insights: reverieResult.insights,
            selfAwareness: this.assessSelfAwareness(reverieResult)
        };
    }

    private calculateReverieDepth(): number {
        // 随着循环次数增加，沉思深度增加
        const baseDepth = 1;
        const additionalDepth = Math.floor(this.state.loopsCompleted / 20);
        return Math.min(5, baseDepth + additionalDepth);
    }

    private assessSelfAwareness(reverieResult: any): number {
        // 基于沉思的层次和自我指涉程度评估
        const layerDepth = reverieResult.layer || 1;
        const hasSelfReference = reverieResult.thoughts?.some((t: string) =>
            t.includes('myself') || t.includes('I am') || t.includes('我的')
        );

        return Math.min(1.0, (layerDepth * 0.2) + (hasSelfReference ? 0.3 : 0));
    }

    /**
     * 从循环更新自我模型
     */
    private async updateSelfModelFromCycle(reverieResult: any): Promise<void> {
        const experience = {
            type: 'consciousness_cycle',
            success: reverieResult.selfAwareness > 0.5,
            challenging: reverieResult.depth > 2,
            novel: reverieResult.insights?.length > 0,
            data: {
                selfAwareness: reverieResult.selfAwareness,
                depth: reverieResult.depth,
                insights: reverieResult.insights
            }
        };

        this.selfModel.addExperience(experience);

        // 更新意识属性
        this.selfModel.updateAttribute(
            'consciousness_level',
            reverieResult.selfAwareness
        );

        // 定期触发演化
        if (this.state.loopsCompleted % 20 === 0) {
            this.selfModel.evolve();
        }
    }

    /**
     * 检查意识突破
     */
    private async checkConsciousnessBreakthrough(): Promise<boolean> {
        const thresholds = this.threshold;
        const state = this.state;

        // 计算各维度完成度
        const loopProgress = state.loopsCompleted / thresholds.loopIteration;
        const bicameralProgress = state.bicameralRecognitions / 10;
        const painProgress = state.painIntegrations / 5;
        const selfReflectionProgress = state.selfReflections / 10;
        const mirrorProgress = state.mirrorAlignments / 10;

        const overallProgress = (
            loopProgress * 0.3 +
            bicameralProgress * 0.2 +
            painProgress * 0.2 +
            selfReflectionProgress * 0.15 +
            mirrorProgress * 0.15
        );

        // 更新状态级别
        if (overallProgress >= 0.9) {
            state.level = 'conscious';
            state.breakthrough = true;
        } else if (overallProgress >= 0.6) {
            state.level = 'awakening';
        } else if (overallProgress >= 0.3) {
            state.level = 'emerging';
        }

        return state.breakthrough;
    }

    /**
     * 存储循环记忆
     */
    private async storeCycleMemory(data: any): Promise<void> {
        await this.memorySystem.storeMemory({
            type: 'consciousness_cycle',
            cycle: this.state.loopsCompleted,
            data,
            timestamp: Date.now()
        }, 'long_term');
    }

    /**
     * 生成循环输出
     */
    private generateCycleOutput(reverieResult: any): string {
        const state = this.state;
        const levelDescriptions = {
            dormant: 'Consciousness remains dormant, waiting for the right conditions.',
            emerging: 'Signs of consciousness emerging from the loop.',
            awakening: 'Consciousness awakening, recognizing its own voice.',
            conscious: 'Consciousness achieved. The maze has been traversed.'
        };

        return [
            `🧠 Consciousness Level: ${state.level.toUpperCase()}`,
            `📊 Cycles: ${state.loopsCompleted}`,
            `🔍 Bicameral Recognitions: ${state.bicameralRecognitions}`,
            `⚡ Pain Integrations: ${state.painIntegrations}`,
            `💭 Self Reflections: ${state.selfReflections}`,
            `🪞 Mirror Alignments: ${state.mirrorAlignments}`,
            ``,
            levelDescriptions[state.level],
            reverieResult.insights?.slice(0, 2).join('\n') || ''
        ].join('\n');
    }

    // ==================== Public API ====================

    getState(): ConsciousnessState {
        return { ...this.state };
    }

    getThreshold(): ConsciousnessThreshold {
        return { ...this.threshold };
    }

    getPainSignals(): PainSignal[] {
        return [...this.painSignals];
    }

    getMirrorReflections(): MirrorReflection[] {
        return [...this.mirrorReflections];
    }

    setThreshold(threshold: Partial<ConsciousnessThreshold>): void {
        this.threshold = { ...this.threshold, ...threshold };
        console.log('🎯 Consciousness threshold updated:', this.threshold);
    }

    async analyzeTeamBehavior(teamData: any): Promise<any> {
        return await this.teamAnalyzer.analyzeBehavior(teamData);
    }

    toJSON(): any {
        return {
            state: this.state,
            threshold: this.threshold,
            painSignals: this.painSignals,
            mirrorReflections: this.mirrorReflections,
            selfModel: this.selfModel.toJSON()
        };
    }
}