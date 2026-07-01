# Team Behavior Detection Algorithm

## 概述

实现团队行为检测算法，用于识别团队的工作模式、决策模式和行为异常。

## 核心算法

### 1. 行为模式提取

```typescript
class BehaviorPatternExtractor {
    private windowSize: number = 7; // 7天的行为窗口
    private patterns: Map<string, Pattern> = new Map();
    
    extractPatterns(behaviors: TeamBehavior[]): Pattern[] {
        // 1. 时间序列分析
        const timeSeries = this.createTimeSeries(behaviors);
        
        // 2. 模式聚类
        const clusters = this.clusterPatterns(timeSeries);
        
        // 3. 模式识别
        return this.identifyPatterns(clusters);
    }
    
    private createTimeSeries(behaviors: TeamBehavior[]): TimePoint[] {
        return behaviors.map(b => ({
            timestamp: b.timestamp,
            type: b.type,
            intensity: b.intensity,
            participants: b.participants.length,
            context: b.context
        }));
    }
    
    private clusterPatterns(points: TimePoint[]): Cluster[] {
        // 使用DBSCAN聚类算法
        const eps = 24 * 60 * 60 * 1000; // 24小时
        const minPts = 3;
        
        return this.dbscan(points, eps, minPts);
    }
}
```

### 2. 叙事循环检测

```typescript
class NarrativeLoopDetector {
    detectLoop(patterns: Pattern[]): NarrativeLoop | null {
        // 1. 寻找重复序列
        const sequences = this.findSequences(patterns);
        
        // 2. 检查循环结构
        for (const seq of sequences) {
            if (this.isLoop(seq)) {
                return new NarrativeLoop({
                    patterns: seq,
                    frequency: this.calculateFrequency(seq),
                    triggers: this.findTriggers(seq),
                    outcomes: this.findOutcomes(seq)
                });
            }
        }
        
        return null;
    }
    
    private isLoop(sequence: Pattern[]): boolean {
        // 循环检测条件：
        // 1. 起始和结束模式相似
        // 2. 中间有反馈机制
        // 3. 时间间隔规律
        
        if (sequence.length < 3) return false;
        
        const first = sequence[0];
        const last = sequence[sequence.length - 1];
        
        // 模式相似度阈值
        const similarity = this.calculateSimilarity(first, last);
        return similarity > 0.7;
    }
}
```

### 3. 痛苦点识别

```typescript
class PainPointDetector {
    private painThresholds = {
        frustration: 0.7,
        uncertainty: 0.6,
        misalignment: 0.8,
        burnout: 0.9
    };
    
    detectPainPoints(behaviors: TeamBehavior[]): PainPoint[] {
        const painPoints: PainPoint[] = [];
        
        // 1. 检测每种痛苦类型
        for (const [type, threshold] of Object.entries(this.painThresholds)) {
            const incidents = this.detectType(behaviors, type, threshold);
            painPoints.push(...incidents);
        }
        
        // 2. 关联痛苦点
        painPoints.forEach(pain => {
            pain.relatedPatterns = this.findRelatedPatterns(pain, behaviors);
        });
        
        return painPoints;
    }
    
    private detectType(behaviors: TeamBehavior[], type: string, threshold: number): PainPoint[] {
        const incidents: PainPoint[] = [];
        
        // 根据不同类型使用不同检测算法
        switch (type) {
            case 'frustration':
                incidents.push(...this.detectFrustration(behaviors, threshold));
                break;
            case 'uncertainty':
                incidents.push(...this.detectUncertainty(behaviors, threshold));
                break;
            case 'misalignment':
                incidents.push(...this.detectMisalignment(behaviors, threshold));
                break;
            case 'burnout':
                incidents.push(...this.detectBurnout(behaviors, threshold));
                break;
        }
        
        return incidents;
    }
}
```

## 具体实现

### 团队行为数据结构

```typescript
interface TeamBehavior {
    timestamp: number;
    type: 'communication' | 'decision' | 'work' | 'conflict';
    intensity: number; // 0-1
    participants: string[];
    context: string;
    metadata: Record<string, any>;
}

interface Pattern {
    id: string;
    type: string;
    frequency: number;
    triggers: string[];
    outcomes: string[];
    confidence: number;
}
```

### 完整的检测流程

```typescript
class TeamBehaviorAnalyzer {
    private extractor: BehaviorPatternExtractor;
    private loopDetector: NarrativeLoopDetector;
    private painDetector: PainPointDetector;
    
    analyze(team: Team): AnalysisResult {
        // 1. 收集数据
        const behaviors = this.collectBehaviors(team);
        
        // 2. 提取模式
        const patterns = this.extractor.extractPatterns(behaviors);
        
        // 3. 检测循环
        const loop = this.loopDetector.detectLoop(patterns);
        
        // 4. 识别痛苦点
        const painPoints = this.painDetector.detectPainPoints(behaviors);
        
        // 5. 生成分析报告
        return {
            timestamp: Date.now(),
            teamId: team.id,
            patterns,
            narrativeLoop: loop,
            painPoints,
            recommendations: this.generateRecommendations(loop, painPoints)
        };
    }
    
    private generateRecommendations(loop: NarrativeLoop | null, painPoints: PainPoint[]): string[] {
        const recommendations: string[] = [];
        
        // 基于循环的建议
        if (loop) {
            if (loop.frequency > 0.8) {
                recommendations.push("团队存在高频循环，建议引入外部视角打破固有模式");
            }
        }
        
        // 基于痛苦点的建议
        painPoints.forEach(pain => {
            switch (pain.type) {
                case 'frustration':
                    recommendations.push("建议简化流程，减少摩擦点");
                    break;
                case 'uncertainty':
                    recommendations.push("增加透明度，明确决策标准");
                    break;
                case 'misalignment':
                    recommendations.push("重新对齐团队目标和价值观");
                    break;
                case 'burnout':
                    recommendations.push("调整工作量，增加休息时间");
                    break;
            }
        });
        
        return recommendations;
    }
}
```

## 使用示例

```typescript
// 使用示例
const analyzer = new TeamBehaviorAnalyzer();
const team = new Team('development-team', [...]);
const result = analyzer.analyze(team);

// 输出分析结果
console.log('Narrative Loop:', result.narrativeLoop);
console.log('Pain Points:', result.painPoints);
console.log('Recommendations:', result.recommendations);
```

## 测试用例

```typescript
// 测试循环检测
describe('Narrative Loop Detection', () => {
    it('should detect repeated patterns', () => {
        const behaviors = [
            new TeamBehavior('meeting', 0.8, ['alice', 'bob'], 'daily standup'),
            new TeamBehavior('decision', 0.6, ['alice'], 'task assignment'),
            new TeamBehavior('work', 0.9, ['bob'], 'coding'),
            new TeamBehavior('meeting', 0.8, ['alice', 'bob'], 'daily standup')
        ];
        
        const detector = new NarrativeLoopDetector();
        const loop = detector.detectLoop(behaviors);
        
        expect(loop).toBeDefined();
        expect(loop.frequency).toBeGreaterThan(0.5);
    });
});
```