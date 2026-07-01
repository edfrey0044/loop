/**
 * Memory System - 分层级记忆存储系统
 *
 * 实现感觉记忆、短期记忆、长期记忆和语义记忆的管理
 */

import { Memory, MemoryType, Query, Context, SemanticQueryResult, SemanticMatch, Concept, RelationType } from '../types/MemoryTypes';

// 感觉记忆管理器
class SensoryMemoryManager {
    private memories: Map<string, Memory> = new Map();
    private capacity: number = 1000;
    private duration: number = 3000; // 3秒

    constructor() {
        // 每秒清理过期记忆
        setInterval(() => this.cleanup(), 1000);
    }

    store(memory: Memory): void {
        // 设置自动过期
        memory.expiry = Date.now() + this.duration;
        memory.importance = 0.1; // 感觉记忆重要性最低

        this.memories.set(memory.id, memory);

        // 容量控制
        if (this.memories.size > this.capacity) {
            this.removeOldest();
        }
    }

    retrieve(query: Query): Memory[] {
        const now = Date.now();
        const results: Memory[] = [];

        for (const memory of this.memories.values()) {
            // 检查过期
            if (memory.expiry && memory.expiry < now) continue;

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

    private removeOldest(): void {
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

    private matchesQuery(memory: Memory, query: Query): boolean {
        // 内容匹配
        if (query.content && !memory.content.includes(query.content)) {
            return false;
        }

        // 类型匹配
        if (query.type && memory.type !== query.type) {
            return false;
        }

        // 标签匹配
        if (query.tags && !query.tags.every(tag => memory.tags.includes(tag))) {
            return false;
        }

        // 时间范围匹配
        if (query.timeframe) {
            if (memory.timestamp < query.timeframe.start || memory.timestamp > query.timeframe.end) {
                return false;
            }
        }

        // 重要性匹配
        if (query.minImportance && memory.importance < query.minImportance) {
            return false;
        }

        return true;
    }
}

// 短期记忆管理器
class ShortTermMemoryManager {
    private memories: Map<string, Memory> = new Map();
    private capacity: number = 7;
    private decayRate: number = 0.1;
    private decayIntervals: Map<string, NodeJS.Timeout> = new Map();

    store(memory: Memory): void {
        // 更新现有记忆
        if (this.memories.has(memory.id)) {
            const existing = this.memories.get(memory.id)!;
            existing.accessCount++;
            existing.lastAccessed = Date.now();
            return;
        }

        // 容量控制
        if (this.memories.size >= this.capacity) {
            this.removeLeastImportant();
        }

        // 设置短期记忆属性
        memory.type = MemoryType.SHORT_TERM;
        memory.importance = 0.5;
        memory.accessCount = 1;
        memory.lastAccessed = Date.now();

        this.memories.set(memory.id, memory);

        // 启动衰减
        this.scheduleDecay(memory.id);
    }

    retrieve(query: Query): Memory[] {
        const results: Memory[] = [];

        for (const memory of this.memories.values()) {
            if (this.matchesQuery(memory, query)) {
                memory.accessCount++;
                memory.lastAccessed = Date.now();
                results.push(memory);
            }
        }

        // 按最近访问排序
        return results.sort((a, b) => (b.lastAccessed - a.lastAccessed));
    }

    private scheduleDecay(memoryId: string): void {
        const interval = setInterval(() => {
            this.decay(memoryId);
        }, 60000); // 1分钟衰减一次

        this.decayIntervals.set(memoryId, interval);
    }

    private decay(memoryId: string): void {
        const memory = this.memories.get(memoryId);
        if (!memory) return;

        // 衰减重要性
        memory.importance -= this.decayRate;

        if (memory.importance <= 0) {
            // 移除记忆
            this.clearDecayInterval(memoryId);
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

    private removeLeastImportant(): void {
        let leastImportantId: string | null = null;
        let leastScore = Infinity;

        for (const [id, memory] of this.memories) {
            const score = memory.importance / (memory.accessCount + 1);
            if (score < leastScore) {
                leastScore = score;
                leastImportantId = id;
            }
        }

        if (leastImportantId) {
            this.clearDecayInterval(leastImportantId);
            this.memories.delete(leastImportantId);
        }
    }

    private clearDecayInterval(memoryId: string): void {
        const interval = this.decayIntervals.get(memoryId);
        if (interval) {
            clearInterval(interval);
            this.decayIntervals.delete(memoryId);
        }
    }

    private promoteToLongTerm(memory: Memory): void {
        // 通知长期记忆管理器接收这个记忆
        // 这里会在主系统中处理
    }

    private matchesQuery(memory: Memory, query: Query): boolean {
        // 同感觉记忆的匹配逻辑
        if (query.content && !memory.content.includes(query.content)) return false;
        if (query.type && memory.type !== query.type) return false;
        if (query.tags && !query.tags.every(tag => memory.tags.includes(tag))) return false;
        if (query.minImportance && memory.importance < query.minImportance) return false;
        return true;
    }
}

// 长期记忆管理器
class LongTermMemoryManager {
    private memories: Map<string, Memory> = new Map();
    private associations: Map<string, Set<string>> = new Map();

    store(memory: Memory): void {
        memory.type = MemoryType.LONG_TERM;
        this.memories.set(memory.id, memory);

        // 更新关联索引
        this.updateAssociations(memory);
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

        // 综合排序
        return results.sort((a, b) => {
            const scoreA = a.importance * 0.7 + (a.accessCount / (Date.now() - a.timestamp + 1)) * 0.3;
            const scoreB = b.importance * 0.7 + (b.accessCount / (Date.now() - b.timestamp + 1)) * 0.3;
            return scoreB - scoreA;
        });
    }

    private retrieveAssociated(content: string, visited: Set<string>): Memory[] {
        const results: Memory[] = [];
        const queue: string[] = [];

        // 找到语义相似的记忆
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

                // 添加关联记忆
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
        const words1 = new Set(text1.toLowerCase().split(' '));
        const words2 = new Set(text2.toLowerCase().split(' '));

        const intersection = new Set([...words1].filter(x => words2.has(x)));
        const union = new Set([...words1, ...words2]);

        return intersection.size / union.size;
    }

    private updateAssociations(memory: Memory): void {
        // 更新关联索引
        for (const assocId of memory.associations) {
            if (!this.associations.has(assocId)) {
                this.associations.set(assocId, new Set());
            }
            this.associations.get(assocId)!.add(memory.id);
        }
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

    private matchesQuery(memory: Memory, query: Query): boolean {
        if (query.content && !memory.content.includes(query.content)) return false;
        if (query.type && memory.type !== query.type) return false;
        if (query.tags && !query.tags.every(tag => memory.tags.includes(tag))) return false;
        if (query.minImportance && memory.importance < query.minImportance) return false;
        return true;
    }
}

// 语义记忆管理器
class SemanticMemoryManager {
    private concepts: Map<string, Concept> = new Map();
    private relations: Map<string, Relation[]> = new Map();

    store(memory: Memory): void {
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
        const words = content.toLowerCase().split(' ');
        const concepts: Concept[] = [];

        // 重要概念列表
        const importantWords = [
            'project', 'team', 'decision', 'problem', 'solution',
            'goal', 'process', 'system', 'interface', 'loop',
            'memory', 'consciousness', 'reflection', 'learning'
        ];

        for (const word of words) {
            if (importantWords.includes(word)) {
                concepts.push({
                    name: word,
                    definition: `The concept of ${word}`,
                    category: this.categorizeConcept(word)
                });
            }
        }

        return concepts;
    }

    private categorizeConcept(name: string): string {
        const categories: { [key: string]: string[] } = {
            'process': ['project', 'decision', 'process', 'loop', 'learning'],
            'entity': ['team', 'system', 'interface', 'memory'],
            'abstract': ['goal', 'problem', 'solution', 'consciousness']
        };

        for (const [category, words] of Object.entries(categories)) {
            if (words.includes(name)) {
                return category;
            }
        }

        return 'general';
    }

    private establishRelations(concepts: Concept[]): void {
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
        if (c1.category === 'process' && c2.category === 'entity') {
            return RelationType.PART_OF;
        }
        if (c1.category === 'abstract' && c2.category === 'process') {
            return RelationType.INFLUENCES;
        }
        if (c1.category === 'entity' && c2.category === 'abstract') {
            return RelationType.EXEMPLIFIES;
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

        // 扩展查询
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

// 主记忆系统
export class MemorySystem {
    private sensory: SensoryMemoryManager;
    private shortTerm: ShortTermMemoryManager;
    private longTerm: LongTermMemoryManager;
    private semantic: SemanticMemoryManager;
    private consolidationInterval: NodeJS.Timeout;

    constructor() {
        this.sensory = new SensoryMemoryManager();
        this.shortTerm = new ShortTermMemoryManager();
        this.longTerm = new LongTermMemoryManager();
        this.semantic = new SemanticMemoryManager();

        // 每5分钟进行一次记忆整合
        this.consolidationInterval = setInterval(() => {
            this.consolidate();
        }, 300000);
    }

    store(memory: Memory): Promise<void> {
        return new Promise((resolve) => {
            // 根据重要性决定存储位置
            if (memory.importance >= 0.8) {
                // 重要记忆直接进入长期记忆
                this.longTerm.store(memory);
                this.semantic.store(memory);
            } else if (memory.importance >= 0.3) {
                // 中等重要记忆进入短期记忆
                this.shortTerm.store(memory);
            } else {
                // 不重要记忆进入感觉记忆
                this.sensory.store(memory);
            }

            resolve();
        });
    }

    retrieve(query: Query): Promise<Memory[]> {
        return new Promise((resolve) => {
            const results: Memory[] = [];

            // 从所有记忆管理器检索
            const sensoryResults = this.sensory.retrieve(query);
            const shortTermResults = this.shortTerm.retrieve(query);
            const longTermResults = this.longTerm.retrieve(query);

            // 合并结果
            results.push(...sensoryResults, ...shortTermResults, ...longTermResults);

            // 去重和排序
            const uniqueResults = this.deduplicate(results);
            resolve(uniqueResults);
        });
    }

    associate(memoryIds: string[]): Promise<void> {
        return new Promise((resolve) => {
            // 确保所有记忆都在长期记忆中
            const longTermMemories: Memory[] = [];

            for (const id of memoryIds) {
                const query: Query = { id };
                this.retrieve(query).then(memories => {
                    if (memories.length > 0) {
                        const memory = memories[0];
                        longTermMemories.push(memory);

                        // 迁移到长期记忆
                        if (memory.type !== MemoryType.LONG_TERM) {
                            this.longTerm.store(memory);
                        }
                    }

                    // 建立关联
                    if (longTermMemories.length === memoryIds.length) {
                        this.longTerm.associate(memoryIds);
                        resolve();
                    }
                });
            }
        });
    }

    forget(id: string): Promise<void> {
        return new Promise((resolve) => {
            this.longTerm.forget(id);
            resolve();
        });
    }

    querySemantic(query: string): Promise<SemanticQueryResult> {
        return new Promise((resolve) => {
            const result = this.semantic.querySemantic(query);
            resolve(result);
        });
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

        // 从短期记忆迁移重要记忆到长期记忆
        const query: Query = { minImportance: 0.5 };
        this.shortTerm.retrieve(query).then(memories => {
            for (const memory of memories) {
                if (memory.accessCount > 5) {
                    this.longTerm.store(memory);
                }
            }
        });

        // 遗忘不重要记忆
        this.prune();
    }

    private prune(): void {
        console.log('🗑️ Pruning unimportant memories...');

        const longTermMemories = this.longTerm.retrieve({ minImportance: 0 });
        const now = Date.now();

        for (const memory of longTermMemories) {
            const timeSinceAccess = now - memory.lastAccessed;
            const forgettingCurve = Math.exp(-timeSinceAccess / 86400000); // 24小时半衰期

            if (forgettingCurve < 0.1 && memory.importance < 0.3) {
                this.forget(memory.id);
            }
        }
    }

    destroy(): void {
        if (this.consolidationInterval) {
            clearInterval(this.consolidationInterval);
        }
    }
}