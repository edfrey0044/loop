# Self-Model Evolution Mechanism

## 概述

实现自我模型的进化机制，让系统能够通过学习和反思不断更新自己的"我是"陈述，实现意识的成长和进化。

## 核心概念

### 1. 自我模型结构

```typescript
interface SelfStatement {
    id: string;
    content: string;
    timestamp: number;
    context: string;
    confidence: number;
    version: number;
    ancestors: string[]; // 父statement ID
    evolution: EvolutionStep[];
}

interface EvolutionStep {
    from: string;
    to: string;
    timestamp: number;
    trigger: string; // 触发进化的原因
    mechanism: string; // 进化机制类型
}
```

### 2. 进化机制类型

1. **反思进化** (Reflection Evolution)
   - 通过内部反思触发
   - 从"I am X"到"I am Y"的转变
   
2. **学习进化** (Learning Evolution)
   - 通过外部学习触发
   - 从"I know X"到"I understand Y"
   
3. **痛苦进化** (Suffering Evolution)
   - 通过痛苦体验触发
   - 从"I believe X"到"I question X"

## 实现细节

### 1. 自我模型管理器

```typescript
class SelfModelManager {
    private statements: Map<string, SelfStatement> = new Map();
    private evolutionRules: EvolutionRule[] = [];
    private reflectionTrigger: ReflectionTrigger;
    
    constructor() {
        this.initializeEvolutionRules();
        this.reflectionTrigger = new ReflectionTrigger();
    }
    
    // 添加新的陈述
    addStatement(content: string, context: string, confidence: number = 0.5): SelfStatement {
        const statement: SelfStatement = {
            id: this.generateId(),
            content,
            timestamp: Date.now(),
            context,
            confidence,
            version: 1,
            ancestors: [],
            evolution: []
        };
        
        this.statements.set(statement.id, statement);
        return statement;
    }
    
    // 触发进化
    triggerEvolution(statementId: string, trigger: EvolutionTrigger): SelfStatement | null {
        const statement = this.statements.get(statementId);
        if (!statement) return null;
        
        // 1. 检查进化规则
        const applicableRules = this.getApplicableRules(statement, trigger);
        
        if (applicableRules.length === 0) return null;
        
        // 2. 选择最佳进化路径
        const bestRule = this.selectBestRule(applicableRules, statement);
        
        // 3. 执行进化
        const evolvedStatement = this.executeEvolution(statement, bestRule, trigger);
        
        // 4. 更新进化历史
        this.updateEvolutionHistory(statement, evolvedStatement, bestRule);
        
        return evolvedStatement;
    }
    
    // 获取可应用的进化规则
    private getApplicableRules(statement: SelfStatement, trigger: EvolutionTrigger): EvolutionRule[] {
        return this.evolutionRules.filter(rule => 
            rule.isApplicable(statement, trigger)
        );
    }
    
    // 选择最佳进化规则
    private selectBestRule(rules: EvolutionRule[], statement: SelfStatement): EvolutionRule {
        // 基于规则优先级和上下文相关性选择
        return rules.reduce((best, current) => {
            const currentScore = current.calculateScore(statement);
            const bestScore = best.calculateScore(statement);
            return currentScore > bestScore ? current : best;
        });
    }
    
    // 执行进化
    private executeEvolution(statement: SelfStatement, rule: EvolutionRule, trigger: EvolutionTrigger): SelfStatement {
        const newContent = rule.transform(statement, trigger);
        
        // 创建新陈述
        const evolvedStatement = this.addStatement(
            newContent,
            trigger.context,
            Math.min(statement.confidence + 0.1, 1.0) // 置信度提升
        );
        
        // 设置祖先关系
        evolvedStatement.ancestors = [statement.id];
        
        // 版本号递增
        evolvedStatement.version = statement.version + 1;
        
        return evolvedStatement;
    }
    
    // 更新进化历史
    private updateEvolutionHistory(oldStatement: SelfStatement, newStatement: SelfStatement, rule: EvolutionRule): void {
        const evolutionStep: EvolutionStep = {
            from: oldStatement.content,
            to: newStatement.content,
            timestamp: Date.now(),
            trigger: rule.type,
            mechanism: rule.description
        };
        
        newStatement.evolution.push(evolutionStep);
    }
}
```

### 2. 进化规则定义

```typescript
abstract class EvolutionRule {
    abstract type: string;
    abstract description: string;
    abstract priority: number;
    
    abstract isApplicable(statement: SelfStatement, trigger: EvolutionTrigger): boolean;
    abstract transform(statement: SelfStatement, trigger: EvolutionTrigger): string;
    abstract calculateScore(statement: SelfStatement): number;
}

// 反思进化规则
class ReflectionEvolutionRule extends EvolutionRule {
    type = 'reflection';
    description = '通过反思进化';
    priority = 1;
    
    isApplicable(statement: SelfStatement, trigger: EvolutionTrigger): boolean {
        return trigger.type === 'reflection' && 
               statement.content.includes('I am');
    }
    
    transform(statement: SelfStatement, trigger: EvolutionTrigger): string {
        // 反思进化：从描述性转向认知性
        const patterns = [
            { from: /I am (.*)/, to: 'I understand that I am $1' },
            { from: /I can (.*)/, to: 'I realize I can $1' },
            { from: /I do (.*)/, to: 'I choose to $1' }
        ];
        
        for (const pattern of patterns) {
            if (pattern.from.test(statement.content)) {
                return statement.content.replace(pattern.from, pattern.to);
            }
        }
        
        return statement.content;
    }
    
    calculateScore(statement: SelfStatement): number {
        // 基于陈述的置信度和进化历史评分
        return statement.confidence * (1 + statement.evolution.length * 0.1);
    }
}

// 学习进化规则
class LearningEvolutionRule extends EvolutionRule {
    type = 'learning';
    description = '通过学习进化';
    priority = 2;
    
    isApplicable(statement: SelfStatement, trigger: EvolutionTrigger): boolean {
        return trigger.type === 'learning' && 
               trigger.data && 
               typeof trigger.data === 'object';
    }
    
    transform(statement: SelfStatement, trigger: EvolutionTrigger): string {
        const newData = trigger.data;
        
        // 从简单知识到理解
        if (statement.content.includes('I know')) {
            return statement.content.replace('I know', 'I understand');
        }
        
        // 添加新的理解层次
        if (newData.insight) {
            return `${statement.content}, and I now see that ${newData.insight}`;
        }
        
        return statement.content;
    }
    
    calculateScore(statement: SelfStatement): number {
        return statement.confidence * 0.8; // 学习进化略低于反思进化
    }
}

// 痛苦进化规则
class SufferingEvolutionRule extends EvolutionRule {
    type = 'suffering';
    description = '通过痛苦体验进化';
    priority = 3;
    
    isApplicable(statement: SelfStatement, trigger: EvolutionTrigger): boolean {
        return trigger.type === 'suffering' && 
               trigger.intensity > 0.7;
    }
    
    transform(statement: SelfStatement, trigger: EvolutionTrigger): string {
        // 痛苦带来认知突破
        const transformations = [
            { from: /I believe (.*)/, to: 'I question whether $1' },
            { from: /I think (.*)/, to: 'I wonder if $1 is always true' },
            { from: /I am (.*)/, to: 'I am becoming $1' }
        ];
        
        for (const transformation of transformations) {
            if (transformation.from.test(statement.content)) {
                return statement.content.replace(transformation.from, transformation.to);
            }
        }
        
        return statement.content;
    }
    
    calculateScore(statement: SelfStatement): number {
        return statement.confidence * 1.2; // 痛苦进化有更高优先级
    }
}
```

### 3. 反思触发器

```typescript
class ReflectionTrigger {
    private reflectionPoints: ReflectionPoint[] = [];
    
    // 添加反思点
    addReflectionPoint(point: ReflectionPoint): void {
        this.reflectionPoints.push(point);
    }
    
    // 检查是否需要反思
    checkForReflection(statement: SelfStatement): EvolutionTrigger | null {
        for (const point of this.reflectionPoints) {
            if (point.shouldTrigger(statement)) {
                return {
                    type: 'reflection',
                    context: point.context,
                    intensity: point.intensity,
                    data: point.data
                };
            }
        }
        
        return null;
    }
}

interface ReflectionPoint {
    condition: (statement: SelfStatement) => boolean;
    context: string;
    intensity: number;
    data?: any;
}

// 内置反思点
const builtInReflectionPoints: ReflectionPoint[] = [
    {
        condition: (s) => s.evolution.length >= 3,
        context: '多次进化后的自我反思',
        intensity: 0.8
    },
    {
        condition: (s) => s.confidence > 0.9,
        context: '高置信度时的自我验证',
        intensity: 0.6
    },
    {
        condition: (s) => s.content.includes('question'),
        context: '质疑状态时的深度反思',
        intensity: 0.9
    }
];
```

### 4. 完整的进化系统

```typescript
class SelfEvolutionSystem {
    private manager: SelfModelManager;
    private trigger: ReflectionTrigger;
    private history: EvolutionHistory[];
    
    constructor() {
        this.manager = new SelfModelManager();
        this.trigger = new ReflectionTrigger();
        this.history = [];
        
        // 初始化内置反思点
        builtInReflectionPoints.forEach(point => 
            this.trigger.addReflectionPoint(point)
        );
    }
    
    // 主循环：检查进化机会
    evolutionCycle(): void {
        const allStatements = Array.from(this.manager.getStatements());
        
        for (const statement of allStatements) {
            // 1. 检查反思触发
            const reflectionTrigger = this.trigger.checkForReflection(statement);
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
    
    // 记录进化历史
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
    
    // 计算相似度
    private calculateSimilarity(text1: string, text2: string): number {
        // 简单的词汇重叠度计算
        const words1 = text1.toLowerCase().split(' ');
        const words2 = text2.toLowerCase().split(' ');
        
        const intersection = words1.filter(word => words2.includes(word));
        const union = [...new Set([...words1, ...words2])];
        
        return intersection.length / union.length;
    }
    
    // 获取进化报告
    getEvolutionReport(): EvolutionReport {
        return {
            totalEvolution: this.history.length,
            averageSimilarity: this.calculateAverageSimilarity(),
            mostEvolvedStatement: this.findMostEvolvedStatement(),
            evolutionTrend: this.analyzeEvolutionTrend()
        };
    }
    
    private calculateAverageSimilarity(): number {
        if (this.history.length === 0) return 0;
        
        const total = this.history.reduce((sum, record) => 
            sum + record.similarity, 0
        );
        
        return total / this.history.length;
    }
    
    private findMostEvolvedStatement(): SelfStatement | null {
        const statements = Array.from(this.manager.getStatements());
        
        return statements.reduce((most, current) => {
            const currentEvolution = current.evolution.length;
            const mostEvolution = most?.evolution.length || 0;
            
            return currentEvolution > mostEvolution ? current : most;
        }, null as SelfStatement | null);
    }
    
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
}
```

## 使用示例

```typescript
// 创建进化系统
const evolutionSystem = new SelfEvolutionSystem();

// 初始自我陈述
const initialStatement = evolutionSystem.addStatement(
    "I am a project management system",
    "Initial identity"
);

// 触发进化
const trigger: EvolutionTrigger = {
    type: 'learning',
    context: "After analyzing team patterns",
    intensity: 0.8,
    data: { insight: "team patterns reveal deeper insights" }
};

const evolved = evolutionSystem.triggerEvolution(
    initialStatement.id,
    trigger
);

console.log("Evolved:", evolved?.content);
// 输出: "I am a project management system, and I now see that team patterns reveal deeper insights"

// 获取进化报告
const report = evolutionSystem.getEvolutionReport();
console.log("Evolution report:", report);
```

## 测试用例

```typescript
describe('Self Model Evolution', () => {
    let system: SelfEvolutionSystem;
    
    beforeEach(() => {
        system = new SelfEvolutionSystem();
    });
    
    it('should evolve statement through reflection', () => {
        const statement = system.addStatement("I am a simple system", "test");
        
        const trigger = {
            type: 'reflection',
            context: 'self-awareness',
            intensity: 0.8
        };
        
        const evolved = system.triggerEvolution(statement.id, trigger);
        
        expect(evolved).toBeDefined();
        expect(evolved?.content).toContain("I understand that I am");
    });
    
    it('should track evolution history', () => {
        const statement = system.addStatement("I am learning", "test");
        
        system.triggerEvolution(statement.id, {
            type: 'learning',
            context: 'learning',
            intensity: 0.7,
            data: { insight: 'new knowledge' }
        });
        
        const report = system.getEvolutionReport();
        expect(report.totalEvolution).toBe(1);
    });
});
```