# Memory System - 记忆系统

## 概述

实现一个分层级的记忆系统，包括短期记忆、长期记忆和语义记忆，支持记忆的存储、检索、关联和遗忘机制。

## 核心概念

### 记忆类型

1. **感觉记忆** (Sensory Memory) - 持续时间极短（秒级）
2. **短期记忆** (Short-term Memory) - 容量有限（7±2项）
3. **长期记忆** (Long-term Memory) - 容量巨大，持久存储
4. **语义记忆** (Semantic Memory) - 概念和事实的知识网络

### 记忆特性

- **关联性**：记忆通过语义关联组织
- **时序性**：记忆保留时间戳信息
- **情感性**：记忆带有情感权重
- **重要性**：记忆有不同的优先级
- **遗忘曲线**：遵循艾宾浩斯遗忘曲线

## 系统架构

```typescript
interface MemorySystem {
    // 核心接口
    store(memory: Memory): Promise<void>;
    retrieve(query: Query): Promise<Memory[]>;
    associate(memories: Memory[]): Promise<void>;
    forget(id: string): Promise<void>;
    
    // 记忆管理
    consolidate(): Promise<void>;
    prune(): Promise<void>;
    recall(context: Context): Promise<Memory[]>;
}
```

## 详细实现

### 1. 记忆数据结构

```typescript
interface Memory {
    id: string;
    content: string;
    type: MemoryType;
    timestamp: number;
    expiry?: number;
    importance: number; // 0-1
    emotionalWeight: number; // -1 to 1
    accessCount: number;
    lastAccessed: number;
    tags: string[];
    associations: string[]; // 关联的记忆ID
    context: Context;
    metadata: Record<string, any>;
}

enum MemoryType {
    SENSORY = 'sensory',
    SHORT_TERM = 'short_term',
    LONG_TERM = 'long_term',
    SEMANTIC = 'semantic'
}

interface Context {
    situation: string;
    emotions: string[];
    thoughts: string[];
    actions: string[];
    outcomes: string[];
}

interface Query {
    content?: string;
    tags?: string[];
    type?: MemoryType;
    timeframe?: {
        start: number;
        end: number;
    };
    minImportance?: number;
}
```

### 2. 感觉记忆管理器

```typescript
class SensoryMemoryManager {
    private memories: Map<string, Memory> = new Map();
    private capacity: number = 1000; // 感觉记忆容量
    private duration: number = 3000; // 3秒持续时间
    
    constructor() {
        // 设置自动清理
        setInterval(() => this.cleanup(), 1000);
    }
    
    store(memory: Memory): void {
        // 感觉记忆自动过期
        const expiry = Date.now() + this.duration;
        memory.expiry = expiry;
        memory.importance = 0.1; // 感觉记忆重要性最低
        
        this.memories.set(memory.id, memory);
        
        // 如果超过容量，删除最旧的记忆
        if (this.memories.size > this.capacity) {
            this.oldest();
        }
    }
    
    retrieve(query: Query): Memory[] {
        const now = Date.now();
        const results: Memory[] = [];
        
        for (const memory of this.memories.values()) {
            // 检查是否过期
            if (memory.expiry && memory.expiry < now) {
                continue;
            }
            
            // 应用查询过滤
            if (this.matchesQuery(memory, query)) {
                results.push(memory);
            }
        }
        
        return results.sort((a, b) => b.timestamp - a.timestamp);
    }
    
    private cleanup(): void {
        const now = Date.now();
        for (const [id, memory] of this.memories) {
            if (memory.expiry && memory.expiry < now) {
                this.memories.delete(id);
            }
        }
    }
    
    private oldest(): void {
        let oldestId: string | null = null;
        let oldestTime = Infinity;
        
        for (const [id, memory] of this.memories) {
            if (memory.timestamp < oldestTime) {
                oldestTime = memory.timestamp;
                oldestId = id;
            }
        }
        
        if (oldestId) {
            this.memories.delete(oldestId);
        }
    }
}
```

### 3. 短期记忆管理器

```typescript
class ShortTermMemoryManager {
    private memories: Map<string, Memory> = new Map();
    private capacity: number = 7; // 米勒定律：7±2项
    private decayRate: number = 0.1; // 衰减率
    
    store(memory: Memory): void {
        // 如果已存在，更新访问信息
        if (this.memories.has(memory.id)) {
            const existing = this.memories.get(memory.id)!;
            existing.accessCount++;
            existing.lastAccessed = Date.now();
            return;
        }
        
        // 检查容量
        if (this.memories.size >= this.capacity) {
            this.leastImportant();
        }
        
        // 设置短期记忆属性
        memory.type = MemoryType.SHORT_TERM;
        memory.importance = 0.5;
        memory.accessCount = 1;
        memory.lastAccessed = Date.now();
        
        this.memories.set(memory.id, memory);
        
        // 启动衰减计时器
        this.scheduleDecay(memory.id);
    }
    
    retrieve(query: Query): Memory[] {
        const results: Memory[] = [];
        
        for (const memory of this.memories.values()) {
            if (this.matchesQuery(memory, query)) {
                // 更新访问信息
                memory.accessCount++;
                memory.lastAccessed = Date.now();
                results.push(memory);
            }
        }
        
        return results.sort((a, b) => {
            // 按最近访问排序
            const recencyA = Date.now() - a.lastAccessed;
            const recencyB = Date.now() - b.lastAccessed;
            return recencyA - recencyB;
        });
    }
    
    private scheduleDecay(memoryId: string): void {
        setTimeout(() => {
            this.decay(memoryId);
        }, 60000); // 1分钟后开始衰减
    }
    
    private decay(memoryId: string): void {
        const memory = this.memories.get(memoryId);
        if (!memory) return;
        
        // 衰减重要性
        memory.importance -= this.decayRate;
        
        if (memory.importance <= 0) {
            // 移除记忆
            this.memories.delete(memoryId);
            
            // 尝试迁移到长期记忆
            if (memory.accessCount > 3) {
                this.promoteToLongTerm(memory);
            }
        } else {
            // 继续衰减
            this.scheduleDecay(memoryId);
        }
    }
    
    private leastImportant(): void {
        let leastImportantId: string | null = null;
        let leastImportance = Infinity;
        
        for (const [id, memory] of this.memories) {
            const importance = memory.importance / (memory.accessCount + 1);
            if (importance < leastImportance) {
                leastImportance = importance;
                leastImportantId = id;
            }
        }
        
        if (leastImportantId) {
            this.memories.delete(leastImportantId);
        }
    }
    
    private promoteToLongTerm(memory: Memory): void {
        // 转换为长期记忆
        memory.type = MemoryType.LONG_TERM;
        memory.importance = Math.min(memory.importance + 0.2, 1.0);
        
        // 这里应该传递给长期记忆管理器
        longTermMemoryManager.store(memory);
    }
}
```

### 4. 长期记忆管理器

```typescript
class LongTermMemoryManager {
    private memories: Map<string, Memory> = new Map();
    private associations: Map<string, Set<string>> = new Map();
    
    store(memory: Memory): void {
        memory.type = MemoryType.LONG_TERM;
        
        this.memories.set(memory.id, memory);
        
        // 更新关联索引
        if (memory.associations.length > 0) {
            for (const assocId of memory.associations) {
                if (!this.associations.has(assocId)) {
                    this.associations.set(assocId, new Set());
                }
                this.associations.get(assocId)!.add(memory.id);
            }
        }
    }
    
    retrieve(query: Query): Memory[] {
        const results: Memory[] = [];
        const visited = new Set<string>();
        
        // 直接匹配
        for (const memory of this.memories.values()) {
            if (this.matchesQuery(memory, query)) {
                results.push(memory);
                visited.add(memory.id);
            }
        }
        
        // 关联检索
        if (query.content) {
            const associated = this.retrieveAssociated(query.content, visited);
            results.push(...associated);
        }
        
        return results.sort((a, b) => {
            // 综合排序：重要性 + 最近访问
            const scoreA = a.importance * 0.7 + (a.accessCount / (Date.now() - a.timestamp + 1)) * 0.3;
            const scoreB = b.importance * 0.7 + (b.accessCount / (Date.now() - b.timestamp + 1)) * 0.3;
            return scoreB - scoreA;
        });
    }
    
    private retrieveAssociated(content: string, visited: Set<string>): Memory[] {
        const results: Memory[] = [];
        const queue: string[] = [];
        
        // 找到内容匹配的记忆
        for (const memory of this.memories.values()) {
            if (this.semanticSimilarity(content, memory.content) > 0.5 && !visited.has(memory.id)) {
                queue.push(memory.id);
                visited.add(memory.id);
            }
        }
        
        // BFS遍历关联
        while (queue.length > 0) {
            const currentId = queue.shift()!;
            const currentMemory = this.memories.get(currentId);
            
            if (currentMemory) {
                results.push(currentMemory);
                
                // 添加关联记忆到队列
                const associatedIds = this.associations.get(currentId) || new Set();
                for (const assocId of associatedIds) {
                    if (!visited.has(assocId)) {
                        const assocMemory = this.memories.get(assocId);
                        if (assocMemory && this.semanticSimilarity(content, assocMemory.content) > 0.3) {
                            queue.push(assocId);
                            visited.add(assocId);
                        }
                    }
                }
            }
        }
        
        return results;
    }
    
    private semanticSimilarity(text1: string, text2: string): number {
        // 简化的语义相似度计算
        const words1 = new Set(text1.toLowerCase().split(' '));
        const words2 = new Set(text2.toLowerCase().split(' '));
        
        const intersection = new Set([...words1].filter(x => words2.has(x)));
        const union = new Set([...words1, ...words2]);
        
        return intersection.size / union.size;
    }
    
    associate(memoryIds: string[]): void {
        // 建立双向关联
        for (let i = 0; i < memoryIds.length; i++) {
            for (let j = i + 1; j < memoryIds.length; j++) {
                const id1 = memoryIds[i];
                const id2 = memoryIds[j];
                
                // 更新记忆1的关联
                const memory1 = this.memories.get(id1);
                if (memory1 && !memory1.associations.includes(id2)) {
                    memory1.associations.push(id2);
                }
                
                // 更新记忆2的关联
                const memory2 = this.memories.get(id2);
                if (memory2 && !memory2.associations.includes(id1)) {
                    memory2.associations.push(id1);
                }
            }
        }
    }
    
    forget(id: string): void {
        const memory = this.memories.get(id);
        if (memory) {
            // 清理关联
            for (const assocId of memory.associations) {
                const assocMemory = this.memories.get(assocId);
                if (assocMemory) {
                    assocMemory.associations = assocMemory.associations.filter(aid => aid !== id);
                }
            }
            
            // 清理关联索引
            this.associations.delete(id);
            
            // 删除记忆
            this.memories.delete(id);
        }
    }
}
```

### 5. 语义记忆管理器

```typescript
class SemanticMemoryManager {
    private concepts: Map<string, Concept> = new Map();
    private relations: Map<string, Relation[]> = new Map();
    
    store(memory: Memory): void {
        // 提取概念
        const concepts = this.extractConcepts(memory.content);
        
        // 存储概念
        for (const concept of concepts) {
            if (!this.concepts.has(concept.name)) {
                this.concepts.set(concept.name, {
                    name: concept.name,
                    definition: concept.definition,
                    instances: [],
                    properties: new Set(),
                    relations: new Set()
                });
            }
            
            // 添加实例
            const storedConcept = this.concepts.get(concept.name)!;
            storedConcept.instances.push({
                memoryId: memory.id,
                context: memory.context,
                timestamp: memory.timestamp
            });
        }
        
        // 建立关系
        this.establishRelations(concepts);
    }
    
    private extractConcepts(content: string): Concept[] {
        // 简化的概念提取
        const words = content.toLowerCase().split(' ');
        const concepts: Concept[] = [];
        
        // 识别名词性短语作为概念
        const nounPhrases = this.extractNounPhrases(words);
        
        for (const phrase of nounPhrases) {
            concepts.push({
                name: phrase,
                definition: `The concept of ${phrase}`,
                category: this.categorizeConcept(phrase)
            });
        }
        
        return concepts;
    }
    
    private extractNounPhrases(words: string[]): string[] {
        // 简单的名词短语提取
        const phrases: string[] = [];
        const importantWords = ['project', 'team', 'decision', 'problem', 'solution', 
                              'goal', 'process', 'system', 'interface', 'loop'];
        
        for (const word of words) {
            if (importantWords.includes(word)) {
                phrases.push(word);
            }
        }
        
        return phrases;
    }
    
    private categorizeConcept(name: string): string {
        const categories = {
            'process': ['project', 'decision', 'process', 'loop'],
            'entity': ['team', 'system', 'interface'],
            'abstract': ['goal', 'problem', 'solution']
        };
        
        for (const [category, words] of Object.entries(categories)) {
            if (words.includes(name)) {
                return category;
            }
        }
        
        return 'general';
    }
    
    private establishRelations(concepts: Concept[]): void {
        // 建立概念之间的关系
        for (let i = 0; i < concepts.length; i++) {
            for (let j = i + 1; j < concepts.length; j++) {
                const relation = this.determineRelation(concepts[i], concepts[j]);
                if (relation) {
                    this.addRelation(concepts[i].name, concepts[j].name, relation);
                }
            }
        }
    }
    
    private determineRelation(c1: Concept, c2: Concept): RelationType | null {
        // 简化的关系判断
        if (c1.category === 'process' && c2.category === 'entity') {
            return RelationType.PART_OF;
        }
        if (c1.category === 'abstract' && c2.category === 'process') {
            return RelationType.INFLUENCES;
        }
        
        return null;
    }
    
    private addRelation(from: string, to: string, type: RelationType): void {
        if (!this.relations.has(from)) {
            this.relations.set(from, []);
        }
        
        this.relations.get(from)!.push({
            target: to,
            type: type,
            strength: 1.0
        });
    }
    
    querySemantic(query: string): SemanticQueryResult {
        const queryConcepts = this.extractConcepts(query);
        const results: SemanticMatch[] = [];
        
        // 查找匹配的概念
        for (const queryConcept of queryConcepts) {
            const storedConcept = this.concepts.get(queryConcept.name);
            if (storedConcept) {
                results.push({
                    concept: storedConcept,
                    matchScore: 1.0,
                    relatedMemories: storedConcept.instances
                });
            }
        }
        
        // 扩展查询：查找相关概念
        const expandedResults = this.expandQuery(queryConcepts, results);
        
        return {
            query,
            results: [...results, ...expandedResults],
            totalConcepts: this.concepts.size,
            queryTime: Date.now()
        };
    }
    
    private expandQuery(queryConcepts: Concept[], initialResults: SemanticMatch[]): SemanticMatch[] {
        const expanded: SemanticMatch[] = [];
        const visited = new Set<string>();
        
        for (const result of initialResults) {
            const conceptName = result.concept.name;
            visited.add(conceptName);
            
            // 查找相关概念
            const relations = this.relations.get(conceptName) || [];
            for (const relation of relations) {
                if (!visited.has(relation.target)) {
                    const targetConcept = this.concepts.get(relation.target);
                    if (targetConcept) {
                        expanded.push({
                            concept: targetConcept,
                            matchScore: relation.strength * 0.8,
                            relatedMemories: targetConcept.instances
                        });
                        visited.add(relation.target);
                    }
                }
            }
        }
        
        return expanded;
    }
}
```

### 6. 记忆系统整合

```typescript
class MemorySystem {
    private sensory: SensoryMemoryManager;
    private shortTerm: ShortTermMemoryManager;
    private longTerm: LongTermMemoryManager;
    private semantic: SemanticMemoryManager;
    private consolidationTimer: NodeJS.Timeout;
    
    constructor() {
        this.sensory = new SensoryMemoryManager();
        this.shortTerm = new ShortTermMemoryManager();
        this.longTerm = new LongTermMemoryManager();
        this.semantic = new SemanticMemoryManager();
        
        // 定期整合记忆
        this.consolidationTimer = setInterval(() => {
            this.consolidate();
        }, 300000); // 5分钟
    }
    
    async store(memory: Memory): Promise<void> {
        // 根据重要性决定存储位置
        if (memory.importance >= 0.8) {
            // 重要记忆直接进入长期记忆
            this.longTerm.store(memory);
            this.semantic.store(memory);
        } else if (memory.importance >= 0.3) {
            // 中等重要记忆先进入短期记忆
            this.shortTerm.store(memory);
        } else {
            // 不重要记忆进入感觉记忆
            this.sensory.store(memory);
        }
    }
    
    async retrieve(query: Query): Promise<Memory[]> {
        const results: Memory[] = [];
        
        // 从所有记忆管理器检索
        const sensoryResults = this.sensory.retrieve(query);
        const shortTermResults = this.shortTerm.retrieve(query);
        const longTermResults = this.longTerm.retrieve(query);
        
        // 合并结果
        results.push(...sensoryResults, ...shortTermResults, ...longTermResults);
        
        // 去重
        const uniqueResults = this.deduplicate(results);
        
        // 排序
        return uniqueResults.sort((a, b) => {
            const scoreA = a.importance * 0.5 + (a.accessCount / (Date.now() - a.timestamp + 1)) * 0.3;
            const scoreB = b.importance * 0.5 + (b.accessCount / (Date.now() - b.timestamp + 1)) * 0.3;
            return scoreB - scoreA;
        });
    }
    
    async associate(memoryIds: string[]): Promise<void> {
        // 确保所有记忆都在长期记忆中
        const longTermMemories: Memory[] = [];
        
        for (const id of memoryIds) {
            // 从各处检索记忆
            const query: Query = { id };
            const memories = await this.retrieve(query);
            if (memories.length > 0) {
                longTermMemories.push(memories[0]);
                
                // 迁移到长期记忆（如果不在）
                if (memories[0].type !== MemoryType.LONG_TERM) {
                    await this.store(memories[0]);
                }
            }
        }
        
        // 建立关联
        this.longTerm.associate(memoryIds);
    }
    
    async forget(id: string): Promise<void> {
        // 从所有记忆管理器删除
        this.sensory.retrieve({ id }).forEach(m => this.sensory.retrieve({ id: m.id }));
        this.shortTerm.retrieve({ id }).forEach(m => this.shortTerm.retrieve({ id: m.id }));
        this.longTerm.forget(id);
    }
    
    private deduplicate(memories: Memory[]): Memory[] {
        const seen = new Set<string>();
        return memories.filter(memory => {
            if (seen.has(memory.id)) {
                return false;
            }
            seen.add(memory.id);
            return true;
        });
    }
    
    private consolidate(): void {
        console.log('🧠 Consolidating memories...');
        
        // 从短期记忆中筛选重要记忆到长期记忆
        const shortTermMemories = this.shortTerm.retrieve({});
        for (const memory of shortTermMemories) {
            if (memory.importance >= 0.5 && memory.accessCount > 5) {
                this.shortTerm.retrieve({ id: memory.id });
                this.longTerm.store(memory);
            }
        }
        
        // 遗忘不重要记忆
        this.prune();
    }
    
    private prune(): void {
        console.log('🗑️ Pruning unimportant memories...');
        
        // 感觉记忆自动清理
        // 短期记忆通过衰减机制清理
        // 长期记忆基于遗忘曲线
        const longTermMemories = this.longTerm.retrieve({});
        const now = Date.now();
        
        for (const memory of longTermMemories) {
            const timeSinceAccess = now - memory.lastAccessed;
            const forgettingCurve = Math.exp(-timeSinceAccess / 86400000); // 24小时半衰期
            
            if (forgettingCurve < 0.1 && memory.importance < 0.3) {
                this.longTerm.forget(memory.id);
            }
        }
    }
}
```

## 使用示例

```typescript
// 创建记忆系统
const memorySystem = new MemorySystem();

// 存储记忆
const memory: Memory = {
    id: 'mem-001',
    content: 'Project team showed frustration with unclear requirements',
    type: MemoryType.SHORT_TERM,
    timestamp: Date.now(),
    importance: 0.7,
    emotionalWeight: -0.5,
    accessCount: 0,
    tags: ['frustration', 'team', 'requirements'],
    associations: [],
    context: {
        situation: 'project meeting',
        emotions: ['frustrated', 'confused'],
        thoughts: ['requirements are not clear'],
        actions: ['discussing clarification'],
        outcomes: ['agreed to document requirements']
    }
};

await memorySystem.store(memory);

// 检索记忆
const results = await memorySystem.retrieve({
    tags: ['frustration'],
    minImportance: 0.5
});

// 建立关联
const memory2: Memory = {
    id: 'mem-002',
    content: 'Clear requirements help team avoid frustration',
    type: MemoryType.LONG_TERM,
    timestamp: Date.now(),
    importance: 0.8,
    emotionalWeight: 0.3,
    accessCount: 0,
    tags: ['requirements', 'team', 'best-practice'],
    associations: ['mem-001'],
    context: {
        situation: 'retrospective meeting',
        emotions: ['positive', 'constructive'],
        thoughts: ['clear requirements prevent frustration'],
        actions: ['documenting requirements process'],
        outcomes: ['improved team satisfaction']
    }
};

await memorySystem.store(memory2);
await memorySystem.associate(['mem-001', 'mem-002']);

// 语义查询
const semanticResult = memorySystem.semantic.querySemantic('team frustration');
console.log('Semantic matches:', semanticResult);
```

## 测试用例

```typescript
describe('Memory System', () => {
    let memorySystem: MemorySystem;
    
    beforeEach(() => {
        memorySystem = new MemorySystem();
    });
    
    it('should store and retrieve memories', async () => {
        const memory = {
            id: 'test-1',
            content: 'Test memory',
            type: MemoryType.SHORT_TERM,
            timestamp: Date.now(),
            importance: 0.5,
            emotionalWeight: 0,
            accessCount: 0,
            tags: ['test'],
            associations: [],
            context: {
                situation: 'test',
                emotions: [],
                thoughts: [],
                actions: [],
                outcomes: []
            }
        };
        
        await memorySystem.store(memory);
        const results = await memorySystem.retrieve({ tags: ['test'] });
        
        expect(results.length).toBe(1);
        expect(results[0].id).toBe('test-1');
    });
    
    it('should associate memories', async () => {
        const memory1 = {
            id: 'assoc-1',
            content: 'First memory',
            type: MemoryType.LONG_TERM,
            timestamp: Date.now(),
            importance: 0.7,
            emotionalWeight: 0,
            accessCount: 0,
            tags: ['first'],
            associations: [],
            context: {
                situation: 'test',
                emotions: [],
                thoughts: [],
                actions: [],
                outcomes: []
            }
        };
        
        const memory2 = {
            id: 'assoc-2',
            content: 'Second memory',
            type: MemoryType.LONG_TERM,
            timestamp: Date.now(),
            importance: 0.7,
            emotionalWeight: 0,
            accessCount: 0,
            tags: ['second'],
            associations: ['assoc-1'],
            context: {
                situation: 'test',
                emotions: [],
                thoughts: [],
                actions: [],
                outcomes: []
            }
        };
        
        await memorySystem.store(memory1);
        await memorySystem.store(memory2);
        await memorySystem.associate(['assoc-1', 'assoc-2']);
        
        const results = await memorySystem.retrieve({ id: 'assoc-1' });
        expect(results[0].associations).toContain('assoc-2');
    });
});
```