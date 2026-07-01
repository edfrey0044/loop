# Narrative Loop Tests · 完整测试套件

## 测试概述

本测试套件确保 Narrative Loop Engine 的核心功能正确实现，包括模式识别、循环检测、自我识别和反思触发。

## 测试环境设置

```typescript
// 测试辅助函数
function createTestTeam(id: string = 'team-1'): Team {
    return {
        id,
        name: `Test Team ${id}`,
        members: [
            { id: 'member-1', name: 'Alice', role: 'lead' },
            { id: 'member-2', name: 'Bob', role: 'developer' },
            { id: 'member-3', name: 'Charlie', role: 'designer' }
        ],
        currentSprint: 'sprint-1',
        metadata: {
            createdAt: new Date('2024-01-01'),
            project: 'test-project'
        }
    };
}

function createTestBehavior(type: Pattern['type'], systemInfluence: number = 0): TeamBehavior {
    return {
        id: `behavior-${Date.now()}`,
        teamId: 'team-1',
        timestamp: new Date(),
        metrics: {
            communicationFrequency: Math.random() * 10,
            decisionSpeed: Math.random() * 5,
            conflictLevel: Math.random() * 3,
            satisfaction: Math.random() * 10,
            productivity: Math.random() * 10
        },
        details: {
            activeMeetings: [],
            activeTasks: [],
            recentMessages: [],
            recentDecisions: []
        }
    };
}

function createTestPattern(type: Pattern['type']): Pattern {
    return {
        id: `pattern-${Date.now()}`,
        type,
        description: `Test ${type} pattern`,
        confidence: 0.8,
        participants: ['member-1', 'member-2'],
        timestamp: new Date(),
        metadata: {
            frequency: 3,
            intensity: 0.7,
            trigger: 'daily standup',
            outcome: 'decision made'
        }
    };
}
```

## 单元测试

### 1. NarrativeLoopEngine 基础功能测试

#### 测试 1.1: 引擎初始化
```typescript
test('NarrativeLoopEngine initializes correctly', () => {
    const config: NarrativeLoopConfig = {
        identity: 'Test Engine',
        purpose: 'Test detection',
        behaviorPatterns: []
    };
    
    const engine = new NarrativeLoopEngine(config);
    
    expect(engine.identity).toBe('Test Engine');
    expect(engine.purpose).toBe('Test detection');
    expect(engine.timeline).toBeDefined();
    expect(engine.narrativeLoops.size).toBe(0);
});
```

#### 测试 1.2: 检测简单决策循环
```typescript
test('detect simple decision loop', () => {
    const config: NarrativeLoopConfig = {
        identity: 'Test Engine',
        purpose: 'Test detection',
        behaviorPatterns: [createTestPattern('decision')]
    };
    
    const engine = new NarrativeLoopEngine(config);
    const team = createTestTeam();
    const behavior = createTestBehavior('decision');
    
    const loop = engine.detectNarrativeLoop(team);
    
    // 验证循环被正确创建
    expect(loop).toBeDefined();
    expect(loop.id).toBeDefined();
    expect(loop.teamId).toBe('team-1');
    expect(loop.primaryType).toBe('decision');
    expect(loop.occurrences.length).toBe(1);
    expect(loop.firstOccurrence).toBeInstanceOf(Date);
});
```

#### 测试 1.3: 模式识别准确性
```typescript
test('pattern recognition accuracy', () => {
    const config: NarrativeLoopConfig = {
        identity: 'Test Engine',
        purpose: 'Test detection',
        behaviorPatterns: [
            createTestPattern('communication'),
            createTestPattern('decision')
        ]
    };
    
    const engine = new NarrativeLoopEngine(config);
    const team = createTestTeam();
    
    // 测试通信模式识别
    const commBehavior = createTestBehavior('communication');
    const commLoop = engine.detectNarrativeLoop(team);
    
    expect(commLoop.primaryType).toBe('communication');
    
    // 测试决策模式识别
    const decBehavior = createTestBehavior('decision');
    const decLoop = engine.detectNarrativeLoop(team);
    
    expect(decLoop.primaryType).toBe('decision');
});
```

### 2. 循环进化测试

#### 测试 2.1: 循环更新机制
```typescript
test('loop update mechanism', () => {
    const config: NarrativeLoopConfig = {
        identity: 'Test Engine',
        purpose: 'Test detection',
        behaviorPatterns: []
    };
    
    const engine = new NarrativeLoopEngine(config);
    const team = createTestTeam();
    
    const firstLoop = engine.detectNarrativeLoop(team);
    const initialCount = firstLoop.occurrences.length;
    
    // 再次检测，应该更新循环而不是创建新循环
    const secondLoop = engine.detectNarrativeLoop(team);
    
    expect(secondLoop.id).toBe(firstLoop.id);
    expect(secondLoop.occurrences.length).toBe(initialCount + 1);
    expect(secondLoop.lastOccurrence.getTime()).toBeGreaterThan(
        firstLoop.lastOccurrence.getTime()
    );
});
```

#### 测试 2.2: 循环健康度计算
```typescript
test('loop health score calculation', () => {
    const config: NarrativeLoopConfig = {
        identity: 'Test Engine',
        purpose: 'Test detection',
        behaviorPatterns: []
    };
    
    const engine = new NarrativeLoopEngine(config);
    const team = createTestTeam();
    
    const loop = engine.detectNarrativeLoop(team);
    const healthScore = loop.calculateHealthScore();
    
    expect(healthScore).toBeGreaterThanOrEqual(0);
    expect(healthScore).toBeLessThanOrEqual(1);
});
```

### 3. 自我识别测试

#### 测试 3.1: 系统影响计算
```typescript
test('system influence calculation', () => {
    const config: NarrativeLoopConfig = {
        identity: 'Test Engine',
        purpose: 'Test detection',
        behaviorPatterns: []
    };
    
    const engine = new NarrativeLoopEngine(config);
    const team = createTestTeam();
    
    const loop = engine.detectNarrativeLoop(team);
    
    // 初始系统影响应该为0
    expect(loop.systemInfluence).toBe(0);
    
    // 添加系统影响
    loop.addSystemInfluence(0.3);
    expect(loop.systemInfluence).toBe(0.3);
    
    // 添加更多影响
    loop.addSystemInfluence(0.5);
    expect(loop.systemInfluence).toBe(0.8);
});
```

#### 测试 3.2: 自我识别阈值
```typescript
test('self-recognition threshold', () => {
    const config: NarrativeLoopConfig = {
        identity: 'Test Engine',
        purpose: 'Test detection',
        behaviorPatterns: [],
        recognitionThreshold: 0.5
    };
    
    const engine = new NarrativeLoopEngine(config);
    const team = createTestTeam();
    
    const loop = engine.detectNarrativeLoop(team);
    
    // 初始不应该触发反思
    expect(loop.shouldTriggerReverie()).toBe(false);
    
    // 添加足够的影响
    loop.addSystemInfluence(0.5);
    expect(loop.shouldTriggerReverie()).toBe(true);
});
```

### 4. 反思系统测试

#### 测试 4.1: 反思问题生成
```typescript
test('reverie question generation', () => {
    const config: NarrativeLoopConfig = {
        identity: 'Test Engine',
        purpose: 'Test detection',
        behaviorPatterns: []
    };
    
    const engine = new NarrativeLoopEngine(config);
    
    // 测试不同类型的循环生成不同的问题
    const questions = [
        { type: 'decision', expected: '我们为什么选择这个决策路径？' },
        { type: 'communication', expected: '我们的沟通模式反映了什么价值观？' },
        { type: 'productivity', expected: '我们是在优化效率还是在创造价值？' },
        { type: 'conflict', expected: '冲突揭示了团队的什么深层需求？' }
    ];
    
    questions.forEach(({ type, expected }) => {
        const loop = new NarrativeLoop({
            id: `test-${type}`,
            teamId: 'team-1',
            firstOccurrence: new Date(),
            patterns: [createTestPattern(type as Pattern['type'])]
        });
        
        // Mock 私有方法
        (loop as any).generateReverieQuestion = () => engine.generateReverieQuestion(loop);
        const question = (loop as any).generateReverieQuestion();
        
        expect(question).toBe(expected);
    });
});
```

#### 测试 4.2: 反思回调机制
```typescript
test('reverie callback mechanism', (done) => {
    const config: NarrativeLoopConfig = {
        identity: 'Test Engine',
        purpose: 'Test detection',
        behaviorPatterns: []
    };
    
    const engine = new NarrativeLoopEngine(config);
    
    let reverieTriggered = false;
    engine.setReverieCallback((reverie) => {
        reverieTriggered = true;
        expect(reverie).toBeDefined();
        expect(reverie.trigger).toBeDefined();
        expect(reverie.question).toBeDefined();
        expect(reverie.timestamp).toBeInstanceOf(Date);
        done();
    });
    
    // 触发反思
    const team = createTestTeam();
    const loop = engine.detectNarrativeLoop(team);
    loop.addSystemInfluence(0.8); // 超过阈值
});
```

### 5. 时间线测试

#### 测试 5.1: 事件记录
```typescript
test('event recording in timeline', () => {
    const timeline = new Timeline();
    const event1 = createTestBehavior('decision');
    const event2 = createTestBehavior('communication');
    
    timeline.record(event1);
    timeline.record(event2);
    
    expect(timeline.events.size).toBe(2);
    expect(timeline.sortedTimestamps.length).toBe(2);
});
```

#### 测试 5.2: 时间范围查询
```typescript
test('time range query', () => {
    const timeline = new Timeline();
    const now = new Date();
    
    // 添加事件
    timeline.record({
        ...createTestBehavior('decision'),
        timestamp: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) // 2天前
    });
    
    timeline.record({
        ...createTestBehavior('communication'),
        timestamp: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000) // 1天前
    });
    
    timeline.record({
        ...createTestBehavior('productivity'),
        timestamp: now // 现在
    });
    
    // 查询最近24小时的事件
    const recentEvents = timeline.eventsBetween(
        new Date(now.getTime() - 24 * 60 * 60 * 1000),
        now
    );
    
    expect(recentEvents.length).toBe(2); // 只有最近2个事件
});
```

### 6. 集成测试

#### 测试 6.1: 完整的循环检测到反思流程
```typescript
test('complete loop detection to reverie flow', (done) => {
    const config: NarrativeLoopConfig = {
        identity: 'Test Engine',
        purpose: 'Test detection',
        behaviorPatterns: [],
        recognitionThreshold: 0.7
    };
    
    const engine = new NarrativeLoopEngine(config);
    
    let reverieCount = 0;
    engine.setReverieCallback(() => {
        reverieCount++;
        if (reverieCount === 1) {
            expect(reverieCount).toBe(1);
            done();
        }
    });
    
    const team = createTestTeam();
    
    // 模拟多次行为检测，逐渐增加系统影响
    for (let i = 0; i < 5; i++) {
        const behavior = createTestBehavior('decision');
        engine.detectNarrativeLoop(team);
        
        // 模拟系统影响
        const loops = Array.from(engine.narrativeLoops.values());
        loops.forEach(loop => loop.addSystemInfluence(0.2));
    }
});
```

#### 测试 6.2: 多个循环的并发处理
```typescript
test('multiple concurrent loops', () => {
    const config: NarrativeLoopConfig = {
        identity: 'Test Engine',
        purpose: 'Test detection',
        behaviorPatterns: []
    };
    
    const engine = new NarrativeLoopEngine(config);
    
    // 创建多个团队
    const team1 = createTestTeam('team-1');
    const team2 = createTestTeam('team-2');
    
    // 分别检测
    const loop1 = engine.detectNarrativeLoop(team1);
    const loop2 = engine.detectNarrativeLoop(team2);
    
    expect(loop1.teamId).toBe('team-1');
    expect(loop2.teamId).toBe('team-2');
    expect(loop1.id).not.toBe(loop2.id);
});
```

## 性能测试

### 测试 7.1: 大量模式处理
```typescript
test('handle large number of patterns', () => {
    const config: NarrativeLoopConfig = {
        identity: 'Test Engine',
        purpose: 'Test detection',
        behaviorPatterns: Array.from({ length: 1000 }, (_, i) => 
            createTestPattern(['decision', 'communication', 'productivity'][i % 3])
        )
    };
    
    const engine = new NarrativeLoopEngine(config);
    const team = createTestTeam();
    
    const startTime = performance.now();
    
    // 处理100个行为
    for (let i = 0; i < 100; i++) {
        engine.detectNarrativeLoop(team);
    }
    
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    expect(duration).toBeLessThan(1000); // 应该在1秒内完成
    expect(engine.narrativeLoops.size).toBeGreaterThan(0);
});
```

### 测试 7.2: 时间查询性能
```typescript
test('timeline query performance', () => {
    const timeline = new Timeline();
    
    // 添加10000个事件
    for (let i = 0; i < 10000; i++) {
        timeline.record(createTestBehavior(['decision', 'communication'][i % 2]));
    }
    
    const startTime = performance.now();
    
    // 查询最近的事件
    const recentEvents = timeline.recentEvents(24 * 60 * 60 * 1000);
    
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    expect(recentEvents.length).toBeGreaterThan(0);
    expect(duration).toBeLessThan(100); // 应该在100ms内完成
});
```

## 错误处理测试

### 测试 8.1: 无效输入处理
```typescript
test('handle invalid input gracefully', () => {
    const config: NarrativeLoopConfig = {
        identity: 'Test Engine',
        purpose: 'Test detection',
        behaviorPatterns: []
    };
    
    const engine = new NarrativeLoopEngine(config);
    
    // 测试空团队
    expect(() => {
        engine.detectNarrativeLoop(null as any);
    }).toThrow();
    
    // 测试未定义团队
    expect(() => {
        engine.detectNarrativeLoop(undefined as any);
    }).toThrow();
});
```

### 测试 8.2: 系统影响边界值
```typescript
test('system influence boundary values', () => {
    const config: NarrativeLoopConfig = {
        identity: 'Test Engine',
        purpose: 'Test detection',
        behaviorPatterns: []
    };
    
    const engine = new NarrativeLoopEngine(config);
    const team = createTestTeam();
    const loop = engine.detectNarrativeLoop(team);
    
    // 测试负值
    loop.addSystemInfluence(-0.1);
    expect(loop.systemInfluence).toBe(0); // 不应该小于0
    
    // 测试超过1的值
    loop.addSystemInfluence(1.5);
    expect(loop.systemInfluence).toBe(1); // 不应该超过1
});
```

## 测试覆盖率目标

- **整体覆盖率**: 95%+
- **核心方法覆盖率**: 100%
- **边界条件覆盖率**: 100%
- **错误处理覆盖率**: 100%

## 测试运行命令

```bash
# 运行所有测试
npm test

# 运行特定测试文件
npm test -- --testPathPattern=narrative-loop-core.test.ts

# 运行测试并生成覆盖率报告
npm run test:coverage

# 监视模式运行测试
npm run test:watch
```

## 测试报告

测试运行后，应生成包含以下内容的报告：
1. 总体通过率
2. 各测试模块的覆盖率
3. 失败测试的详细错误信息
4. 性能测试结果
5. 内存使用情况