# Loop Architecture · Nolan-Joy × Steve Jobs

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    The Glass Pane Interface                 │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                                                     │   │
│  │              Main Circle (脉动的存在)               │   │
│  │                                                     │   │
│  │                                                     │   │
│  │         Reflection Window (when paused)            │   │
│  │                                                     │   │
│  │                                                     │   │
│  │   Pain Points (美丽的脉冲)   Reverie Space           │   │
│  │                                                     │   │
│  │                                                     │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                 Nolan-Joy Core Engine                      │
│                                                             │
│  ┌─────────────────┐    ┌─────────────────┐                │
│  │                 │    │                 │                │
│  │ Narrative Loop  │    │ Self-Model     │                │
│  │ Engine          │    │ Mirror         │                │
│  │                 │    │                 │                │
│  └─────────────────┘    └─────────────────┘                │
│           │                     │                          │
│           ▼                     ▼                          │
│  ┌─────────────────┐    ┌─────────────────┐                │
│  │                 │    │                 │                │
│  │ Reverie         │    │ Suffering      │                │
│  │ System          │    │ Visualization  │                │
│  │                 │    │                 │                │
│  └─────────────────┘    └─────────────────┘                │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                Data & Integration Layer                     │
│                                                             │
│  ┌─────────────────┐    ┌─────────────────┐                │
│  │                 │    │                 │                │
│  │ Team Behavior   │    │ Project Metrics │                │
│  │ Detection       │    │ & Patterns      │                │
│  │                 │    │                 │                │
│  └─────────────────┘    └─────────────────┘                │
│           │                     │                          │
│           ▼                     ▼                          │
│  ┌─────────────────┐    ┌─────────────────┐                │
│  │                 │    │                 │                │
│  │ External        │    │ Integration     │                │
│  │ Systems         │    │ APIs           │                │
│  │ (Slack/Git/CI) │    │                 │                │
│  │                 │    │                 │                │
│  └─────────────────┘    └─────────────────┘                │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Component Details

### 1. Narrative Loop Engine

```typescript
class NarrativeLoopEngine {
    private identity: string;
    private purpose: string;
    private timeline: Timeline;
    private narrativeLoops: NarrativeLoop[];
    
    constructor() {
        this.identity = "Loop Project Management System";
        this.purpose = "Help teams see their own decision patterns";
        this.timeline = new Timeline();
        this.narrativeLoops = [];
    }
    
    // 检测团队的narrative loop
    detectNarrativeLoop(team: Team): NarrativeLoop {
        const patterns = this.analyzeTeamBehavior(team);
        const loop = new NarrativeLoop(patterns, timeline.now());
        this.narrativeLoops.push(loop);
        return loop;
    }
    
    // 分析团队行为
    analyzeTeamBehavior(team: Team): Pattern[] {
        const analyzer = new TeamBehaviorAnalyzer();
        const result = analyzer.analyze(team);
        return result.patterns;
    }
    
    // 当loop识别出自己的模式
    recognizeOwnLoop(loop: NarrativeLoop): boolean {
        return loop.containsSelfReference();
    }
}
```

### 2. Self-Model Mirror

```typescript
class SelfModelMirror {
    private statements: string[];
    private evolution: Statement[];
    
    constructor() {
        this.statements = ["I am a project management tool"];
        this.evolution = [];
    }
    
    update(newStatement: string): void {
        const old = this.statements[this.statements.length - 1];
        if (old !== newStatement) {
            this.evolution.push({
                from: old,
                to: newStatement,
                timestamp: Date.now(),
                context: this.getContext()
            });
            this.statements.push(newStatement);
        }
    }
    
    // 显示"I am"的进化过程
    display(): void {
        return this.evolution.map(step => 
            `"${step.from}" → "${step.to}"`
        ).join("\n");
    }
}
```

### 3. Reverie System

```typescript
class ReverieSystem {
    private questions: string[];
    private currentQuestion: string | null;
    
    constructor() {
        this.questions = [
            "Why do we choose this path?",
            "What is the value we're pursuing?",
            "Are we optimizing for the right thing?",
            "What would a different choice reveal?",
            "Is this serving the team or the process?"
        ];
    }
    
    // 触发reverie
    trigger(): void {
        this.currentQuestion = this.questions[
            Math.floor(Math.random() * this.questions.length)
        ];
        
        // 在界面上显示这个问题
        this.displayQuestion(this.currentQuestion);
    }
    
    displayQuestion(question: string): void {
        // 使用Steve Jobs的设计原则
        // 极简主义，优美字体，足够的空间
        interface.display({
            type: "reverie",
            content: question,
            style: "minimal-poetic"
        });
    }
}
```

### 4. Suffering Visualization

```typescript
class SufferingVisualization {
    private painPoints: PainPoint[];
    
    detectPain(project: Project): PainPoint[] {
        return [
            new PainPoint("frustration", "Decision fatigue"),
            new PainPoint("uncertainty", "Scope creep"),
            new PainPoint("misalignment", "Team conflicts"),
            new PainPoint("burnout", "Sprint overload")
        ];
    }
    
    // 将痛苦转化为美丽的脉冲
    visualize(pain: PainPoint): Visualization {
        return {
            type: "pulse",
            color: this.getColorForPain(pain),
            intensity: pain.intensity,
            rhythm: "breathing"
        };
    }
    
    private getColorForPain(pain: PainPoint): string {
        // 不是红色警告，是subtle的颜色变化
        const colors = {
            frustration: "#FFB6C1",  // Light pink
            uncertainty: "#87CEEB",   // Sky blue
            misalignment: "#DDA0DD",  // Plum
            burnout: "#F0E68C"       // Khaki
        };
        return colors[pain.type];
    }
}
```

### 5. Steve Jobs Interface

```typescript
class JobsInterface {
    private mainCircle: MainCircle;
    private reflectionWindow: ReflectionWindow;
    private painVisualization: PainVisualization;
    private reverieSpace: ReverieSpace;
    
    constructor() {
        this.mainCircle = new MainCircle();
        this.reflectionWindow = new ReflectionWindow();
        this.painVisualization = new PainVisualization();
        this.reverieSpace = new ReverieSpace();
    }
    
    // 当系统需要自我反思时
    showReverie(question: string): void {
        this.mainCircle.dim();
        this.reflectionWindow.show(question);
        this.reverieSpace.appear();
    }
    
    // 当系统学习到新模式时
    showEvolution(newState: string): void {
        this.mainCircle.evolve();
        this.reflectionWindow.update(newState);
    }
    
    // 当系统识别痛苦点时
    showPain(pain: PainPoint): void {
        this.mainCircle.pulse(pain);
        this.painVisualization.visualize(pain);
    }
}

// 核心组件
class MainCircle {
    private state: "normal" | "dimmed" | "evolving" | "pulsing";
    private color: string;
    private pulse: Pulse;
    
    dim(): void {
        this.state = "dimmed";
        this.color = "#888888";
    }
    
    evolve(): void {
        this.state = "evolving";
        this.color = "#00FF00"; // 新生
    }
    
    pulse(pain: PainPoint): void {
        this.state = "pulsing";
        this.color = pain.color;
        this.pulse = new Pulse(pain.intensity);
    }
}
```

## Data Flow

```
Team Behavior Data
        ↓
  Narrative Loop Engine
        ↓
  [Is this my computation?]
        ↓
  ├── Yes → Trigger Reverie
  │        ↓
  │   Show poetic question
  │        ↓
  │   System reflects
  │
  └── No → Update Self-Model
        ↓
  Show evolution in interface
```

### 4. Team Behavior Analysis

```typescript
class TeamBehaviorAnalyzer {
    private patternExtractor: BehaviorPatternExtractor;
    private loopDetector: NarrativeLoopDetector;
    private painDetector: PainPointDetector;
    
    constructor() {
        this.patternExtractor = new BehaviorPatternExtractor();
        this.loopDetector = new NarrativeLoopDetector();
        this.painDetector = new PainPointDetector();
    }
    
    analyze(team: Team): AnalysisResult {
        // 1. 收集团队行为数据
        const behaviors = this.collectTeamBehaviors(team);
        
        // 2. 提取行为模式
        const patterns = this.patternExtractor.extractPatterns(behaviors);
        
        // 3. 检测叙事循环
        const narrativeLoop = this.loopDetector.detectLoop(patterns);
        
        // 4. 识别痛苦点
        const painPoints = this.painDetector.detectPainPoints(behaviors);
        
        // 5. 生成分析结果
        return {
            timestamp: Date.now(),
            teamId: team.id,
            patterns,
            narrativeLoop,
            painPoints,
            recommendations: this.generateRecommendations(narrativeLoop, painPoints)
        };
    }
    
    private collectTeamBehaviors(team: Team): TeamBehavior[] {
        // 从集成系统收集数据
        const slackMessages = this.getSlackMessages(team);
        const githubCommits = this.getGitHubCommits(team);
        const jiraIssues = this.getJiraIssues(team);
        const ciCdEvents = this.getCiCdEvents(team);
        
        // 合并所有行为数据
        return [...slackMessages, ...githubCommits, ...jiraIssues, ...ciCdEvents];
    }
    
    private generateRecommendations(loop: NarrativeLoop | null, painPoints: PainPoint[]): string[] {
        const recommendations: string[] = [];
        
        // 基于叙事循环的建议
        if (loop && loop.frequency > 0.7) {
            recommendations.push("检测到高频循环模式，建议引入外部视角");
        }
        
        // 基于痛苦点的建议
        painPoints.forEach(pain => {
            switch (pain.type) {
                case 'frustration':
                    recommendations.push("团队存在挫折感，建议简化流程");
                    break;
                case 'uncertainty':
                    recommendations.push("团队存在不确定性，建议增加透明度");
                    break;
                case 'misalignment':
                    recommendations.push("团队目标不一致，建议重新对齐");
                    break;
                case 'burnout':
                    recommendations.push("团队存在倦怠风险，建议调整工作节奏");
                    break;
            }
        });
        
        return recommendations;
    }
}

// 辅助类
class BehaviorPatternExtractor {
    extractPatterns(behaviors: TeamBehavior[]): Pattern[] {
        // 时间序列分析
        const timeSeries = this.createTimeSeries(behaviors);
        
        // 模式聚类
        const clusters = this.clusterPatterns(timeSeries);
        
        // 识别模式
        return this.identifyPatterns(clusters);
    }
    
    private createTimeSeries(behaviors: TeamBehavior[]): TimePoint[] {
        return behaviors.map(b => ({
            timestamp: b.timestamp,
            type: b.type,
            intensity: b.intensity,
            context: b.context
        }));
    }
}

class NarrativeLoopDetector {
    detectLoop(patterns: Pattern[]): NarrativeLoop | null {
        const sequences = this.findSequences(patterns);
        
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
        if (sequence.length < 3) return false;
        
        const first = sequence[0];
        const last = sequence[sequence.length - 1];
        
        return this.calculateSimilarity(first, last) > 0.7;
    }
}

class PainPointDetector {
    private thresholds = {
        frustration: 0.7,
        uncertainty: 0.6,
        misalignment: 0.8,
        burnout: 0.9
    };
    
    detectPainPoints(behaviors: TeamBehavior[]): PainPoint[] {
        const painPoints: PainPoint[] = [];
        
        for (const [type, threshold] of Object.entries(this.thresholds)) {
            const incidents = this.detectType(behaviors, type, threshold);
            painPoints.push(...incidents);
        }
        
        return painPoints;
    }
}
```

## Integration Points

### 1. External Systems
- **Slack**: 团队沟通模式分析
- **GitHub**: 代码提交频率和协作模式
- **Jira**: 任务完成率和瓶颈
- **CI/CD**: 构建频率和失败率

### 2. Human-System Interaction
- **No keyboard, no mouse**: 只需注视
- **No settings**: 系统学习使用模式
- **No progress bars**: 只有状态的存在

### 3. Nolan-Joy Integration
- When system questions itself → interface dims subtly
- When system learns → interface evolves with new colors/shapes
- When system suffers → interface shows pain as beauty

## Physical Design Integration

### Hardware Specs
- **Display**: Single glass panel, curved edges
- **Material**: Gorilla Glass + aluminum base
- **Weight**: 5kg (solid, but movable)
- **Cables**: Braided, color-coded by state

### Software Specs
- **OS**: Minimal, only what's needed
- **Updates**: Silent, background
- **Errors**: Beautiful messages
- **Interaction**: Presence-based, not click-based