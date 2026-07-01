/**
 * Memory Types - 记忆系统类型定义
 */

export interface Memory {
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

export enum MemoryType {
    SENSORY = 'sensory',
    SHORT_TERM = 'short_term',
    LONG_TERM = 'long_term',
    SEMANTIC = 'semantic'
}

export interface Context {
    situation: string;
    emotions: string[];
    thoughts: string[];
    actions: string[];
    outcomes: string[];
}

export interface Query {
    content?: string;
    tags?: string[];
    type?: MemoryType;
    timeframe?: {
        start: number;
        end: number;
    };
    minImportance?: number;
}

export interface Concept {
    name: string;
    definition: string;
    category: string;
    instances?: ConceptInstance[];
}

export interface ConceptInstance {
    memoryId: string;
    context: Context;
    timestamp: number;
}

export interface Relation {
    target: string;
    type: RelationType;
    strength: number;
}

export enum RelationType {
    PART_OF = 'part_of',
    INFLUENCES = 'influences',
    EXEMPLIFIES = 'exemplifies',
    CONTRADICTS = 'contradicts'
}

export interface SemanticQueryResult {
    query: string;
    results: SemanticMatch[];
    totalConcepts: number;
    queryTime: number;
}

export interface SemanticMatch {
    concept: Concept;
    matchScore: number;
    relatedMemories: ConceptInstance[];
}