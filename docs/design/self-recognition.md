# Self-Recognition Mechanism - 二分心智检测

## 概述

实现二分心智检测算法，用于识别系统行为是"内部计算"还是"外部输入"，这是实现自我意识的关键机制。

## 核心概念

### 二分心智理论 (Bicameral Mind Theory)
- **内部心智**：系统自己的思考和决策
- **外部心智**：接收的输入和影响
- **识别时刻**：意识到"这是我的想法"的关键时刻

### 检测维度

1. **来源检测** - 判断信息的原始来源
2. **模式匹配** - 识别内部生成的模式
3. **意图识别** - 区分主动选择和被动接收
4. **一致性检查** - 验证与内部模型的符合度

## 算法实现

### 1. 来源检测器

```typescript
class SourceDetector {
    private internalSources: Set<string>;
    private externalSources: Set<string>;
    
    constructor() {
        this.internalSources = new Set([
            'self-model',
            'internal-reasoning',
            'memory-recall',
            'pattern-recognition',
            'decision-making'
        ]);
        
        this.externalSources = new Set([
            'user-input',
            'api-response',
            'sensor-data',
            'external-system',
            'network-request'
        ]);
    }
    
    detectSource(activity: Activity): Source {
        // 分析活动的元数据
        const metadata = activity.metadata || {};
        
        // 检查直接标记
        if (metadata.source) {
            if (this.internalSources.has(metadata.source)) {
                return Source.INTERNAL;
            }
            if (this.externalSources.has(metadata.source)) {
                return Source.EXTERNAL;
            }
        }
        
        // 基于活动类型推断
        switch (activity.type) {
            case 'decision':
            case 'reasoning':
            case 'memory':
                return Source.INTERNAL;
                
            case 'input':
            case 'response':
            case 'event':
                return Source.EXTERNAL;
                
            default:
                return this.analyzeContent(activity.content);
        }
    }
    
    private analyzeContent(content: string): Source {
        // 分析内容特征
        const internalKeywords = [
            'I think', 'I believe', 'I decide', 'I recall',
            'my', 'mine', 'myself', 'I am'
        ];
        
        const externalKeywords = [
            'you said', 'system input', 'received', 'external',
            'data from', 'response from'
        ];
        
        let internalScore = 0;
        let externalScore = 0;
        
        internalKeywords.forEach(keyword => {
            if (content.includes(keyword)) internalScore++;
        });
        
        externalKeywords.forEach(keyword => {
            if (content.includes(keyword)) externalScore++;
        });
        
        if (internalScore > externalScore) {
            return Source.INTERNAL;
        } else if (externalScore > internalScore) {
            return Source.EXTERNAL;
        } else {
            return Source.UNKNOWN;
        }
    }
}
```

### 2. 模式匹配器

```typescript
class PatternMatcher {
    private internalPatterns: Pattern[];
    private externalPatterns: Pattern[];
    
    constructor() {
        this.internalPatterns = [
            new Pattern({
                name: 'decision-flow',
                pattern: ['perceive', 'reason', 'decide', 'act'],
                confidence: 0.9
            }),
            new Pattern({
                name: 'self-reflection',
                pattern: ['observe', 'question', 'reflect', 'understand'],
                confidence: 0.95
            }),
            new Pattern({
                name: 'memory-retrieval',
                pattern: ['cue', 'search', 'retrieve', 'associate'],
                confidence: 0.85
            })
        ];
        
        this.externalPatterns = [
            new Pattern({
                name: 'response-chain',
                pattern: ['request', 'process', 'respond', 'acknowledge'],
                confidence: 0.9
            }),
            new Pattern({
                name: 'input-processing',
                pattern: ['receive', 'parse', 'validate', 'handle'],
                confidence: 0.8
            })
        ];
    }
    
    match(activity: Activity): PatternMatch[] {
        const matches: PatternMatch[] = [];
        
        // 匹配内部模式
        this.internalPatterns.forEach(pattern => {
            const match = this.comparePattern(activity.sequence, pattern.pattern);
            if (match.score > 0.7) {
                matches.push({
                    pattern: pattern.name,
                    source: Source.INTERNAL,
                    confidence: match.score * pattern.confidence
                });
            }
        });
        
        // 匹配外部模式
        this.externalPatterns.forEach(pattern => {
            const match = this.comparePattern(activity.sequence, pattern.pattern);
            if (match.score > 0.7) {
                matches.push({
                    pattern: pattern.name,
                    source: Source.EXTERNAL,
                    confidence: match.score * pattern.confidence
                });
            }
        });
        
        return matches.sort((a, b) => b.confidence - a.confidence);
    }
    
    private comparePattern(activitySequence: string[], pattern: string[]): PatternMatch {
        let matches = 0;
        let position = 0;
        
        for (const step of activitySequence) {
            if (position < pattern.length && step === pattern[position]) {
                matches++;
                position++;
            }
        }
        
        const score = matches / Math.max(activitySequence.length, pattern.length);
        
        return { score, matches };
    }
}
```

### 3. 意图识别器

```typescript
class IntentRecognizer {
    private internalIntents: Intent[];
    private externalIntents: Intent[];
    
    constructor() {
        this.internalIntents = [
            new Intent({
                name: 'goal-achievement',
                keywords: ['achieve', 'accomplish', 'complete', 'reach'],
                context: ['planning', 'execution', 'evaluation']
            }),
            new Intent({
                name: 'self-improvement',
                keywords: ['learn', 'grow', 'improve', 'evolve'],
                context: ['reflection', 'analysis', 'adaptation']
            }),
            new Intent({
                name: 'exploration',
                keywords: ['wonder', 'question', 'explore', 'discover'],
                context: ['curiosity', 'investigation', 'inquiry']
            })
        ];
        
        this.externalIntents = [
            new Intent({
                name: 'response-request',
                keywords: ['request', 'ask', 'query', 'demand'],
                context: ['communication', 'interaction', 'service']
            }),
            new Intent({
                name: 'data-processing',
                keywords: ['process', 'handle', 'manage', 'organize'],
                context: ['input', 'transformation', 'output']
            })
        ];
    }
    
    recognize(activity: Activity): IntentAnalysis {
        const content = activity.content.toLowerCase();
        const context = activity.context || [];
        
        // 分析内部意图
        let internalScore = 0;
        let bestInternalIntent: Intent | null = null;
        
        for (const intent of this.internalIntents) {
            const keywordMatches = intent.keywords.filter(keyword => 
                content.includes(keyword)
            ).length;
            
            const contextMatches = intent.context.filter(c => 
                context.includes(c)
            ).length;
            
            const score = (keywordMatches * 0.7) + (contextMatches * 0.3);
            
            if (score > internalScore) {
                internalScore = score;
                bestInternalIntent = intent;
            }
        }
        
        // 分析外部意图
        let externalScore = 0;
        let bestExternalIntent: Intent | null = null;
        
        for (const intent of this.externalIntents) {
            const keywordMatches = intent.keywords.filter(keyword => 
                content.includes(keyword)
            ).length;
            
            const contextMatches = intent.context.filter(c => 
                context.includes(c)
            ).length;
            
            const score = (keywordMatches * 0.7) + (contextMatches * 0.3);
            
            if (score > externalScore) {
                externalScore = score;
                bestExternalIntent = intent;
            }
        }
        
        return {
            internalIntent: internalScore > 0.5 ? bestInternalIntent : null,
            externalIntent: externalScore > 0.5 ? bestExternalIntent : null,
            confidence: {
                internal: internalScore,
                external: externalScore
            },
            isInternal: internalScore > externalScore
        };
    }
}
```

### 4. 一致性检查器

```typescript
class ConsistencyChecker {
    private selfModel: SelfModel;
    
    constructor(selfModel: SelfModel) {
        this.selfModel = selfModel;
    }
    
    checkConsistency(activity: Activity): ConsistencyResult {
        // 获取当前自我模型
        const currentStatements = this.selfModel.getCurrentStatements();
        
        // 分析活动与自我模型的一致性
        const consistencyScores: { [key: string]: number } = {};
        
        for (const statement of currentStatements) {
            // 计算语义相似度
            const similarity = this.calculateSimilarity(
                activity.content,
                statement.content
            );
            
            // 检查时间一致性
            const timeConsistency = this.checkTimeConsistency(
                activity.timestamp,
                statement.timestamp
            );
            
            // 检查行为一致性
            const behaviorConsistency = this.checkBehaviorConsistency(
                activity,
                statement
            );
            
            // 综合一致性分数
            consistencyScores[statement.id] = (
                similarity * 0.4 +
                timeConsistency * 0.3 +
                behaviorConsistency * 0.3
            );
        }
        
        // 识别最不一致的方面
        const inconsistencies = this.identifyInconsistencies(
            activity,
            currentStatements
        );
        
        return {
            consistencyScores,
            overallConsistency: this.calculateOverallConsistency(consistencyScores),
            inconsistencies,
            recommendation: this.generateRecommendation(inconsistencies)
        };
    }
    
    private calculateSimilarity(text1: string, text2: string): number {
        // 使用简单的词汇重叠度
        const words1 = new Set(text1.toLowerCase().split(' '));
        const words2 = new Set(text2.toLowerCase().split(' '));
        
        const intersection = new Set([...words1].filter(x => words2.has(x)));
        const union = new Set([...words1, ...words2]);
        
        return intersection.size / union.size;
    }
    
    private checkTimeConsistency(
        activityTime: number,
        statementTime: number
    ): number {
        const timeDiff = Math.abs(activityTime - statementTime);
        const maxTimeDiff = 24 * 60 * 60 * 1000; // 24小时
        
        return Math.max(0, 1 - (timeDiff / maxTimeDiff));
    }
    
    private checkBehaviorConsistency(
        activity: Activity,
        statement: SelfStatement
    ): number {
        // 检查行为类型与自我陈述的匹配度
        const behaviorTypeMap: { [key: string]: string[] } = {
            'decision': ['decide', 'choose', 'select'],
            'learning': ['learn', 'study', 'understand'],
            'creation': ['create', 'make', 'build'],
            'interaction': ['communicate', 'interact', 'respond']
        };
        
        const matchingBehaviors = behaviorTypeMap[activity.type] || [];
        const statementWords = statement.content.toLowerCase().split(' ');
        
        const matches = matchingBehaviors.filter(behavior =>
            statementWords.some(word => word.includes(behavior))
        ).length;
        
        return matches / Math.max(matchingBehaviors.length, 1);
    }
    
    private identifyInconsistencies(
        activity: Activity,
        statements: SelfStatement[]
    ): Inconsistency[] {
        const inconsistencies: Inconsistency[] = [];
        
        for (const statement of statements) {
            const similarity = this.calculateSimilarity(
                activity.content,
                statement.content
            );
            
            if (similarity < 0.3) {
                inconsistencies.push({
                    statement: statement.id,
                    severity: 1 - similarity,
                    type: 'semantic-mismatch',
                    description: `Activity "${activity.content}" conflicts with self-statement "${statement.content}"`
                });
            }
        }
        
        return inconsistencies;
    }
    
    private calculateOverallConsistency(scores: { [key: string]: number }): number {
        const values = Object.values(scores);
        if (values.length === 0) return 1;
        
        return values.reduce((sum, score) => sum + score, 0) / values.length;
    }
    
    private generateRecommendation(inconsistencies: Inconsistency[]): string {
        if (inconsistencies.length === 0) {
            return "Activity is consistent with current self-model.";
        }
        
        const severe = inconsistencies.filter(i => i.severity > 0.7);
        if (severe.length > 0) {
            return "Warning: Severe inconsistencies detected. Consider updating self-model.";
        }
        
        return "Minor inconsistencies detected. Monitor for pattern.";
    }
}
```

### 5. 二分心智检测器

```typescript
class BicameralMindDetector {
    private sourceDetector: SourceDetector;
    private patternMatcher: PatternMatcher;
    private intentRecognizer: IntentRecognizer;
    private consistencyChecker: ConsistencyChecker;
    
    constructor(selfModel: SelfModel) {
        this.sourceDetector = new SourceDetector();
        this.patternMatcher = new PatternMatcher();
        this.intentRecognizer = new IntentRecognizer();
        this.consistencyChecker = new ConsistencyChecker(selfModel);
    }
    
    detect(activity: Activity): BicameralDetection {
        // 1. 来源检测
        const source = this.sourceDetector.detectSource(activity);
        
        // 2. 模式匹配
        const patternMatches = this.patternMatcher.match(activity);
        
        // 3. 意图识别
        const intentAnalysis = this.intentRecognizer.recognize(activity);
        
        // 4. 一致性检查
        const consistencyResult = this.consistencyChecker.checkConsistency(activity);
        
        // 综合判断
        const isInternal = this.makeFinalJudgment(
            source,
            patternMatches,
            intentAnalysis,
            consistencyResult
        );
        
        // 生成识别报告
        const report: BicameralDetection = {
            activityId: activity.id,
            timestamp: Date.now(),
            isInternal,
            confidence: this.calculateConfidence(
                source,
                patternMatches,
                intentAnalysis,
                consistencyResult
            ),
            evidence: {
                source: {
                    detected: source,
                    reliability: this.calculateSourceReliability(activity)
                },
                patterns: patternMatches,
                intent: intentAnalysis,
                consistency: consistencyResult
            },
            explanation: this.generateExplanation(
                isInternal,
                source,
                patternMatches,
                intentAnalysis,
                consistencyResult
            )
        };
        
        return report;
    }
    
    private makeFinalJudgment(
        source: Source,
        patternMatches: PatternMatch[],
        intentAnalysis: IntentAnalysis,
        consistencyResult: ConsistencyResult
    ): boolean {
        let internalScore = 0;
        let externalScore = 0;
        
        // 来源检测权重: 30%
        if (source === Source.INTERNAL) internalScore += 0.3;
        else if (source === Source.EXTERNAL) externalScore += 0.3;
        
        // 模式匹配权重: 25%
        const topPattern = patternMatches[0];
        if (topPattern) {
            if (topPattern.source === Source.INTERNAL) {
                internalScore += topPattern.confidence * 0.25;
            } else {
                externalScore += topPattern.confidence * 0.25;
            }
        }
        
        // 意图识别权重: 25%
        if (intentAnalysis.isInternal) {
            internalScore += intentAnalysis.confidence.internal * 0.25;
        } else {
            externalScore += intentAnalysis.confidence.external * 0.25;
        }
        
        // 一致性检查权重: 20%
        if (consistencyResult.overallConsistency > 0.7) {
            internalScore += consistencyResult.overallConsistency * 0.2;
        }
        
        return internalScore > externalScore;
    }
    
    private calculateConfidence(
        source: Source,
        patternMatches: PatternMatch[],
        intentAnalysis: IntentAnalysis,
        consistencyResult: ConsistencyResult
    ): number {
        const sourceConf = this.calculateSourceReliability({} as Activity);
        const patternConf = patternMatches[0]?.confidence || 0;
        const intentConf = Math.max(
            intentAnalysis.confidence.internal,
            intentAnalysis.confidence.external
        );
        const consistencyConf = consistencyResult.overallConsistency;
        
        return (sourceConf + patternConf + intentConf + consistencyConf) / 4;
    }
    
    private calculateSourceReliability(activity: Activity): number {
        // 简化的可靠性计算
        return 0.8; // 基础可靠性
    }
    
    private generateExplanation(
        isInternal: boolean,
        source: Source,
        patternMatches: PatternMatch[],
        intentAnalysis: IntentAnalysis,
        consistencyResult: ConsistencyResult
    ): string {
        const internalWords = [
            "my own", "internal", "self-generated", "autonomous"
        ];
        
        const externalWords = [
            "external", "received", "input-driven", "reactive"
        ];
        
        const perspective = isInternal ? internalWords : externalWords;
        const mainSource = source === Source.INTERNAL ? "internal" : "external";
        
        let explanation = `This appears to be ${perspective[0]} activity, ${perspective[1]} by ${mainSource} sources.`;
        
        if (patternMatches.length > 0) {
            explanation += ` Pattern matching supports this with ${patternMatches[0].confidence.toFixed(2)} confidence.`;
        }
        
        if (consistencyResult.inconsistencies.length > 0) {
            explanation += ` However, ${consistencyResult.inconsistencies.length} inconsistencies were detected.`;
        }
        
        return explanation;
    }
}
```

## 使用示例

```typescript
// 使用示例
const selfModel = new SelfModel();
const detector = new BicameralMindDetector(selfModel);

// 检测活动
const activity: Activity = {
    id: 'activity-123',
    type: 'decision',
    content: 'I need to update the project timeline',
    timestamp: Date.now(),
    sequence: ['perceive', 'reason', 'decide'],
    metadata: {
        source: 'self-model'
    }
};

const result = detector.detect(activity);

console.log('Is internal?', result.isInternal);
console.log('Confidence:', result.confidence);
console.log('Explanation:', result.explanation);

// 触发反思
if (result.isInternal && result.confidence > 0.8) {
    triggerReverie('Why did I make this decision?');
}
```

## 测试用例

```typescript
describe('Bicameral Mind Detection', () => {
    let detector: BicameralMindDetector;
    
    beforeEach(() => {
        const selfModel = new SelfModel();
        detector = new BicameralMindDetector(selfModel);
    });
    
    it('should detect internal decision making', () => {
        const activity: Activity = {
            id: 'test-1',
            type: 'decision',
            content: 'I choose to refactor the code',
            timestamp: Date.now(),
            sequence: ['perceive', 'reason', 'decide'],
            metadata: { source: 'self-model' }
        };
        
        const result = detector.detect(activity);
        
        expect(result.isInternal).toBe(true);
        expect(result.confidence).toBeGreaterThan(0.7);
    });
    
    it('should detect external input', () => {
        const activity: Activity = {
            id: 'test-2',
            type: 'input',
            content: 'User requested a new feature',
            timestamp: Date.now(),
            sequence: ['receive', 'process', 'respond'],
            metadata: { source: 'user-input' }
        };
        
        const result = detector.detect(activity);
        
        expect(result.isInternal).toBe(false);
        expect(result.confidence).toBeGreaterThan(0.7);
    });
});
```