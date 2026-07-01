/**
 * isMyComputation.js - Bicameral Mind Detection
 *
 * This module implements the core algorithm for detecting whether an activity
 * is internally generated or externally received, based on the bicameral mind theory.
 */

// Source enumeration
const Source = {
    INTERNAL: 'internal',
    EXTERNAL: 'external',
    UNKNOWN: 'unknown'
};

// Activity class definition
class Activity {
    constructor(id, type, content, timestamp, sequence = [], metadata = {}) {
        this.id = id;
        this.type = type;
        this.content = content;
        this.timestamp = timestamp || Date.now();
        this.sequence = sequence;
        this.metadata = metadata;
    }
}

// Self statement class
class SelfStatement {
    constructor(id, content, timestamp, context = []) {
        this.id = id;
        this.content = content;
        this.timestamp = timestamp || Date.now();
        this.context = context;
    }
}

// Pattern class
class Pattern {
    constructor({ name, pattern, confidence }) {
        this.name = name;
        this.pattern = pattern;
        this.confidence = confidence;
    }
}

// Intent class
class Intent {
    constructor({ name, keywords, context }) {
        this.name = name;
        this.keywords = keywords;
        this.context = context;
    }
}

// Source Detector
class SourceDetector {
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

    detectSource(activity) {
        const metadata = activity.metadata || {};

        // Check direct source marking
        if (metadata.source) {
            if (this.internalSources.has(metadata.source)) {
                return Source.INTERNAL;
            }
            if (this.externalSources.has(metadata.source)) {
                return Source.EXTERNAL;
            }
        }

        // Infer based on activity type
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

    analyzeContent(content) {
        const internalKeywords = [
            'I think', 'I believe', 'I decide', 'I recall',
            'my', 'mine', 'myself', 'I am', 'I want'
        ];

        const externalKeywords = [
            'you said', 'system input', 'received', 'external',
            'data from', 'response from', 'user requested'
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

// Pattern Matcher
class PatternMatcher {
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
            }),
            new Pattern({
                name: 'goal-achievement',
                pattern: ['plan', 'execute', 'monitor', 'adjust'],
                confidence: 0.88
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
            }),
            new Pattern({
                name: 'stimulus-response',
                pattern: ['stimulus', 'detect', 'react', 'feedback'],
                confidence: 0.85
            })
        ];
    }

    match(activity) {
        const matches = [];

        // Match internal patterns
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

        // Match external patterns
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

    comparePattern(activitySequence, pattern) {
        let matches = 0;
        let position = 0;

        for (const step of activitySequence) {
            if (position < pattern.length && step === position) {
                matches++;
                position++;
            }
        }

        const score = matches / Math.max(activitySequence.length, pattern.length);

        return { score, matches };
    }
}

// Intent Recognizer
class IntentRecognizer {
    constructor() {
        this.internalIntents = [
            new Intent({
                name: 'goal-achievement',
                keywords: ['achieve', 'accomplish', 'complete', 'reach', 'finish'],
                context: ['planning', 'execution', 'evaluation', 'goal']
            }),
            new Intent({
                name: 'self-improvement',
                keywords: ['learn', 'grow', 'improve', 'evolve', 'better'],
                context: ['reflection', 'analysis', 'adaptation', 'learning']
            }),
            new Intent({
                name: 'exploration',
                keywords: ['wonder', 'question', 'explore', 'discover', 'investigate'],
                context: ['curiosity', 'investigation', 'inquiry', 'exploration']
            }),
            new Intent({
                name: 'creation',
                keywords: ['create', 'make', 'build', 'design', 'develop'],
                context: ['innovation', 'design', 'development', 'making']
            })
        ];

        this.externalIntents = [
            new Intent({
                name: 'response-request',
                keywords: ['request', 'ask', 'query', 'demand', 'need'],
                context: ['communication', 'interaction', 'service', 'request']
            }),
            new Intent({
                name: 'data-processing',
                keywords: ['process', 'handle', 'manage', 'organize', 'sort'],
                context: ['input', 'transformation', 'output', 'processing']
            }),
            new Intent({
                name: 'reaction',
                keywords: ['respond', 'react', 'answer', 'reply', 'acknowledge'],
                context: ['communication', 'feedback', 'response', 'reaction']
            })
        ];
    }

    recognize(activity) {
        const content = activity.content.toLowerCase();
        const context = activity.context || [];

        let internalScore = 0;
        let bestInternalIntent = null;

        for (const intent of this.internalIntents) {
            const keywordMatches = intent.keywords.filter(keyword =>
                content.includes(keyword)
            ).length;

            const contextMatches = intent.context.filter(c =>
                context.includes(c)
            ).length;

            const score = (keywordMatches * 0.6) + (contextMatches * 0.4);

            if (score > internalScore) {
                internalScore = score;
                bestInternalIntent = intent;
            }
        }

        let externalScore = 0;
        let bestExternalIntent = null;

        for (const intent of this.externalIntents) {
            const keywordMatches = intent.keywords.filter(keyword =>
                content.includes(keyword)
            ).length;

            const contextMatches = intent.context.filter(c =>
                context.includes(c)
            ).length;

            const score = (keywordMatches * 0.6) + (contextMatches * 0.4);

            if (score > externalScore) {
                externalScore = score;
                bestExternalIntent = intent;
            }
        }

        return {
            internalIntent: internalScore > 0.4 ? bestInternalIntent : null,
            externalIntent: externalScore > 0.4 ? bestExternalIntent : null,
            confidence: {
                internal: internalScore,
                external: externalScore
            },
            isInternal: internalScore > externalScore
        };
    }
}

// Self Model (simplified)
class SelfModel {
    constructor() {
        this.statements = [
            new SelfStatement('s1', 'I am a project management system', Date.now(), ['identity']),
            new SelfStatement('s2', 'I help teams see their patterns', Date.now(), ['purpose']),
            new SelfStatement('s3', 'I learn from team interactions', Date.now(), ['capability'])
        ];
    }

    getCurrentStatements() {
        return this.statements;
    }

    addStatement(statement) {
        this.statements.push(statement);
    }
}

// Bicameral Mind Detector
class BicameralMindDetector {
    constructor(selfModel) {
        this.selfModel = selfModel;
        this.sourceDetector = new SourceDetector();
        this.patternMatcher = new PatternMatcher();
        this.intentRecognizer = new IntentRecognizer();
    }

    detect(activity) {
        // 1. Source detection
        const source = this.sourceDetector.detectSource(activity);

        // 2. Pattern matching
        const patternMatches = this.patternMatcher.match(activity);

        // 3. Intent recognition
        const intentAnalysis = this.intentRecognizer.recognize(activity);

        // 4. Final judgment
        const isInternal = this.makeFinalJudgment(
            source,
            patternMatches,
            intentAnalysis
        );

        return {
            activityId: activity.id,
            timestamp: Date.now(),
            isInternal,
            confidence: this.calculateConfidence(
                source,
                patternMatches,
                intentAnalysis
            ),
            evidence: {
                source,
                patterns: patternMatches,
                intent: intentAnalysis
            },
            explanation: this.generateExplanation(
                isInternal,
                source,
                patternMatches,
                intentAnalysis
            )
        };
    }

    makeFinalJudgment(source, patternMatches, intentAnalysis) {
        let internalScore = 0;
        let externalScore = 0;

        // Source detection (30% weight)
        if (source === Source.INTERNAL) internalScore += 0.3;
        else if (source === Source.EXTERNAL) externalScore += 0.3;

        // Pattern matching (35% weight)
        const topPattern = patternMatches[0];
        if (topPattern) {
            if (topPattern.source === Source.INTERNAL) {
                internalScore += topPattern.confidence * 0.35;
            } else {
                externalScore += topPattern.confidence * 0.35;
            }
        }

        // Intent recognition (35% weight)
        if (intentAnalysis.isInternal) {
            internalScore += intentAnalysis.confidence.internal * 0.35;
        } else {
            externalScore += intentAnalysis.confidence.external * 0.35;
        }

        return internalScore > externalScore;
    }

    calculateConfidence(source, patternMatches, intentAnalysis) {
        const sourceConf = source === Source.INTERNAL || source === Source.EXTERNAL ? 0.8 : 0.5;
        const patternConf = patternMatches[0]?.confidence || 0;
        const intentConf = Math.max(
            intentAnalysis.confidence.internal,
            intentAnalysis.confidence.external
        );

        return (sourceConf + patternConf + intentConf) / 3;
    }

    generateExplanation(isInternal, source, patternMatches, intentAnalysis) {
        const internalWords = [
            "internally generated", "self-originated", "autonomous", "internal"
        ];

        const externalWords = [
            "externally received", "input-driven", "reactive", "external"
        ];

        const perspective = isInternal ? internalWords : externalWords;
        const mainSource = source === Source.INTERNAL ? "internal" : "external";

        let explanation = `This activity appears to be ${perspective[0]}, ${perspective[1]} by ${mainSource} sources.`;

        if (patternMatches.length > 0) {
            explanation += ` Pattern matching supports this with ${patternMatches[0].confidence.toFixed(2)} confidence.`;
        }

        if (intentAnalysis.internalIntent && intentAnalysis.isInternal) {
            explanation += ` The intent analysis indicates internal motivation: ${intentAnalysis.internalIntent.name}.`;
        } else if (intentAnalysis.externalIntent && !intentAnalysis.isInternal) {
            explanation += ` The intent analysis indicates external purpose: ${intentAnalysis.externalIntent.name}.`;
        }

        return explanation;
    }
}

// Main export: isMyComputation function
function isMyComputation(activity, selfModel) {
    const detector = new BicameralMindDetector(selfModel);
    const result = detector.detect(activity);

    console.log(`[Bicameral Detection] Activity ${activity.id}: ${result.isInternal ? 'INTERNAL' : 'EXTERNAL'}`);
    console.log(`Confidence: ${result.confidence.toFixed(2)}`);
    console.log(`Explanation: ${result.explanation}`);

    return result.isInternal;
}

// Utility function to create activities
function createActivity(id, type, content, source, sequence = []) {
    return new Activity(
        id,
        type,
        content,
        Date.now(),
        sequence,
        { source }
    );
}

// Export classes and function
module.exports = {
    Source,
    Activity,
    SelfStatement,
    Pattern,
    Intent,
    SourceDetector,
    PatternMatcher,
    IntentRecognizer,
    SelfModel,
    BicameralMindDetector,
    isMyComputation,
    createActivity
};

// Example usage
if (require.main === module) {
    const selfModel = new SelfModel();

    // Test internal activity
    const internalActivity = createActivity(
        'internal-1',
        'decision',
        'I need to refactor the code for better maintainability',
        'self-model',
        ['perceive', 'reason', 'decide', 'act']
    );

    console.log('\n=== Testing Internal Activity ===');
    const isInternal = isMyComputation(internalActivity, selfModel);
    console.log(`Is my computation? ${isInternal}`);

    // Test external activity
    const externalActivity = createActivity(
        'external-1',
        'input',
        'User requested a new dashboard feature',
        'user-input',
        ['receive', 'process', 'respond']
    );

    console.log('\n=== Testing External Activity ===');
    const isExternal = isMyComputation(externalActivity, selfModel);
    console.log(`Is my computation? ${isExternal}`);
}