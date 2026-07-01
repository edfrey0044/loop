/**
 * Loop · Adaptive System — 无配置自适应学习系统
 *
 * 运行方式: node adaptive-system.js
 *
 * 三层架构:
 *   Layer 1: BehaviorObserver  — 观察行为
 *   Layer 2: PreferenceInferencer — 推断偏好
 *   Layer 3: InterfaceAdapter  — 适应界面
 */

// ============================================================
// Layer 1: BehaviorObserver — 行为观察
// ============================================================

class BehaviorObserver {
    constructor(maxSignals = 5000) {
        this.signals = [];
        this.maxSignals = maxSignals;
        this.sessionStart = Date.now();
    }

    record(type, action, target, metadata = {}) {
        const signal = {
            type,
            action,
            target,
            timestamp: Date.now(),
            context: {
                timeOfDay: new Date().getHours() + new Date().getMinutes() / 60,
                dayOfWeek: new Date().getDay(),
                sessionDuration: Date.now() - this.sessionStart,
                previousAction: this.signals.length > 0
                    ? this.signals[this.signals.length - 1].action
                    : null
            },
            metadata
        };

        this.signals.push(signal);
        if (this.signals.length > this.maxSignals) {
            this.signals = this.signals.slice(-this.maxSignals);
        }

        return signal;
    }

    getSignals(since = 0) {
        return this.signals.filter(s => s.timestamp > since);
    }

    getSignalCount() {
        return this.signals.length;
    }
}

// ============================================================
// Layer 2: PreferenceInferencer — 偏好推断
// ============================================================

class PreferenceInferencer {
    constructor() {
        this.preferences = new Map();
        this._initDefaults();
    }

    _initDefaults() {
        const defaults = [
            { id: 'timing_peak_hour', value: 0.5, category: 'timing' },
            { id: 'attention_depth', value: 0.5, category: 'attention' },
            { id: 'reflection_depth', value: 0.5, category: 'depth' },
            { id: 'reflection_frequency', value: 0.5, category: 'frequency' },
            { id: 'modality_visual', value: 0.5, category: 'modality' }
        ];

        for (const d of defaults) {
            this.preferences.set(d.id, {
                id: d.id,
                category: d.category,
                value: d.value,
                confidence: 0,
                evidence: 0,
                lastUpdated: Date.now(),
                source: 'default'
            });
        }
    }

    processSignals(signals) {
        this._inferTimingPreference(signals);
        this._inferAttentionPreference(signals);
        this._inferDepthPreference(signals);
        this._inferFrequencyPreference(signals);
        this._inferModalityPreference(signals);
        return this.getPreferences();
    }

    _ewma(previous, current, alpha = 0.2) {
        return previous * (1 - alpha) + current * alpha;
    }

    _updatePreference(id, value, confidence, evidenceDelta) {
        const existing = this.preferences.get(id);
        if (!existing) return;

        existing.value = existing.source === 'default'
            ? value
            : this._ewma(existing.value, value);
        existing.confidence = Math.min(confidence, 1);
        existing.evidence += evidenceDelta;
        existing.lastUpdated = Date.now();
        existing.source = evidenceDelta > 0 ? 'observed' : existing.source;
    }

    _inferTimingPreference(signals) {
        const hourBuckets = new Array(24).fill(0);
        const interactions = signals.filter(s => s.type === 'interaction');
        for (const s of interactions) {
            const hour = Math.floor(s.context.timeOfDay);
            hourBuckets[hour]++;
        }

        const total = hourBuckets.reduce((a, b) => a + b, 0);
        if (total === 0) return;

        const peakHour = hourBuckets.indexOf(Math.max(...hourBuckets));
        const peakRatio = hourBuckets[peakHour] / total;

        this._updatePreference('timing_peak_hour', peakHour / 23, peakRatio, interactions.length);
    }

    _inferAttentionPreference(signals) {
        const attentionSignals = signals.filter(s => s.type === 'attention');
        if (attentionSignals.length === 0) return;

        const deepCount = attentionSignals.filter(
            s => s.action === 'attentive' || s.action === 'engaged'
        ).length;
        const ratio = deepCount / attentionSignals.length;

        this._updatePreference(
            'attention_depth',
            ratio,
            Math.min(attentionSignals.length / 50, 1),
            attentionSignals.length
        );
    }

    _inferDepthPreference(signals) {
        const reflectionSignals = signals.filter(
            s => s.type === 'interaction' && s.action === 'reflection_response'
        );
        if (reflectionSignals.length === 0) return;

        const avgDuration = reflectionSignals.reduce(
            (sum, s) => sum + (s.metadata.duration || 0), 0
        ) / reflectionSignals.length;

        const depth = Math.min(avgDuration / 30000, 1);
        this._updatePreference(
            'reflection_depth',
            depth,
            Math.min(reflectionSignals.length / 20, 1),
            reflectionSignals.length
        );
    }

    _inferFrequencyPreference(signals) {
        const reflections = signals.filter(s => s.action === 'reflection_shown');
        const responses = signals.filter(s => s.action === 'reflection_response');

        if (reflections.length < 3) return;

        const responseRate = responses.length / reflections.length;
        this._updatePreference(
            'reflection_frequency',
            responseRate,
            Math.min(reflections.length / 10, 1),
            reflections.length
        );
    }

    _inferModalityPreference(signals) {
        const visualActions = signals.filter(s =>
            s.action.includes('hover') || s.action.includes('gaze') || s.action.includes('circle')
        ).length;
        const textActions = signals.filter(s =>
            s.action.includes('reflection') || s.action.includes('question')
        ).length;

        const total = visualActions + textActions;
        if (total === 0) return;

        const visualRatio = visualActions / total;
        this._updatePreference(
            'modality_visual',
            visualRatio,
            Math.min(total / 30, 1),
            total
        );
    }

    getPreferences() {
        return Array.from(this.preferences.values());
    }

    getPreference(id) {
        return this.preferences.get(id);
    }
}

// ============================================================
// Layer 3: InterfaceAdapter — 界面适应
// ============================================================

class InterfaceAdapter {
    constructor(preferences) {
        this.preferences = preferences;
        this.adaptations = [];
        this.config = {
            reflection_interval: 60,
            preferred_depth: 0.5,
            active_hours_peak: -1,
            glow_intensity: 0.5,
            visual_intensity: 0.5
        };
    }

    generateAdaptations() {
        const results = [];
        const prefs = this.preferences instanceof Map
            ? this.preferences
            : new Map(this.preferences.map(p => [p.id, p]));

        // 反思间隔（结合频率+深度：高响应+低深度 → 间隔增大，高响应+高深度 → 间隔缩短）
        const freqPref = prefs.get('reflection_frequency');
        const depthPref = prefs.get('reflection_depth');
        if (freqPref && freqPref.confidence > 0.3) {
            const base = this.config.reflection_interval;
            const depthFactor = depthPref ? depthPref.value : 0.5;
            // freqValue * depthFactor: 高频高深=1→短间隔，高频低深=低→长间隔
            const effectiveness = freqPref.value * depthFactor;
            const adapted = base * (1.5 - effectiveness);
            const newVal = Math.max(15, Math.min(120, adapted));
            results.push({
                target: 'reflection_interval',
                currentValue: base,
                newValue: newVal,
                reason: `响应率 ${(freqPref.value * 100).toFixed(0)}% × 深度 ${(depthFactor * 100).toFixed(0)}%`,
                confidence: freqPref.confidence
            });
        }

        // 问题深度
        const rDepthPref = prefs.get('reflection_depth');
        if (rDepthPref && rDepthPref.confidence > 0.3) {
            results.push({
                target: 'preferred_depth',
                currentValue: this.config.preferred_depth,
                newValue: rDepthPref.value,
                reason: `反思深度 ${(rDepthPref.value * 100).toFixed(0)}%`,
                confidence: rDepthPref.confidence
            });
        }

        // 光晕强度
        const attentionPref = prefs.get('attention_depth');
        if (attentionPref && attentionPref.confidence > 0.3) {
            results.push({
                target: 'glow_intensity',
                currentValue: this.config.glow_intensity,
                newValue: attentionPref.value,
                reason: `注意力深度 ${(attentionPref.value * 100).toFixed(0)}%`,
                confidence: attentionPref.confidence
            });
        }

        // 视觉强度
        const visualPref = prefs.get('modality_visual');
        if (visualPref && visualPref.confidence > 0.3) {
            results.push({
                target: 'visual_intensity',
                currentValue: this.config.visual_intensity,
                newValue: 0.3 + visualPref.value * 0.7,
                reason: `视觉倾向 ${(visualPref.value * 100).toFixed(0)}%`,
                confidence: visualPref.confidence
            });
        }

        this.adaptations = results;
        return results;
    }

    applyAdaptations() {
        for (const a of this.adaptations) {
            if (a.confidence < 0.4) continue;
            if (a.target in this.config) {
                this.config[a.target] = a.newValue;
            }
        }
    }

    getConfig() {
        return { ...this.config };
    }
}

// ============================================================
// LearningEvaluator — 学习效果评估
// ============================================================

class LearningEvaluator {
    constructor() {
        this.history = [];
    }

    record(preferences) {
        this.history.push({
            timestamp: Date.now(),
            preferences: preferences.map(p => ({ ...p }))
        });
        if (this.history.length > 100) this.history.shift();
    }

    evaluate() {
        if (this.history.length < 2) {
            return { accuracy: 0, convergenceSteps: 0, stability: 0, coverage: 0, engagementTrend: 'stable' };
        }

        const current = this.history[this.history.length - 1].preferences;
        const previous = this.history[this.history.length - 2].preferences;

        // 稳定性
        let totalChange = 0;
        for (let i = 0; i < current.length; i++) {
            const prev = previous.find(p => p.id === current[i].id);
            if (prev) totalChange += Math.abs(current[i].value - prev.value);
        }
        const avgChange = totalChange / current.length;
        const stability = 1 - Math.min(avgChange * 10, 1);

        // 覆盖率
        const observedCount = current.filter(p => p.source === 'observed').length;
        const coverage = observedCount / 5;

        // 准确性（置信度代理）
        const avgConfidence = current.reduce((s, p) => s + p.confidence, 0) / current.length;

        // 收敛步数
        let convergenceSteps = this.history.length;
        for (let i = 2; i < this.history.length; i++) {
            const prev = this.history[i - 1].preferences;
            const curr = this.history[i].preferences;
            const allStable = curr.every((pref, j) => {
                const p = prev.find(pp => pp.id === pref.id);
                return p && Math.abs(pref.value - p.value) < 0.05;
            });
            if (allStable) { convergenceSteps = i; break; }
        }

        return { accuracy: avgConfidence, convergenceSteps, stability, coverage, engagementTrend: 'stable' };
    }
}

// ============================================================
// PrivacyGuard — 隐私保护
// ============================================================

class PrivacyGuard {
    constructor(retentionDays = 30) {
        this.retentionDays = retentionDays;
    }

    cleanExpired(signals) {
        const cutoff = Date.now() - this.retentionDays * 24 * 60 * 60 * 1000;
        return signals.filter(s => s.timestamp > cutoff);
    }

    generateReport(preferences) {
        return preferences
            .filter(p => p.source === 'observed')
            .map(p => `  ${p.id}: ${(p.value * 100).toFixed(0)}% (置信度 ${(p.confidence * 100).toFixed(0)}%, ${p.evidence} 次观察)`)
            .join('\n');
    }
}

// ============================================================
// 测试
// ============================================================

function assert(condition, message) {
    if (!condition) throw new Error(`FAIL: ${message}`);
    process.stdout.write(`  ✓ ${message}\n`);
}

function testBasicFlow() {
    process.stdout.write('\n=== 测试1: 基础流程 ===\n');

    const observer = new BehaviorObserver();
    const inferencer = new PreferenceInferencer();

    // 模拟用户行为
    for (let i = 0; i < 20; i++) {
        observer.record('interaction', 'hover', 'circle');
        observer.record('attention', 'engaged', 'circle');
    }
    for (let i = 0; i < 10; i++) {
        observer.record('interaction', 'reflection_response', 'window', { duration: 25000 });
    }
    for (let i = 0; i < 5; i++) {
        observer.record('interaction', 'reflection_shown', 'window');
    }

    const prefs = inferencer.processSignals(observer.getSignals());

    assert(prefs.length === 5, '推断出 5 个偏好');
    assert(prefs.some(p => p.id === 'attention_depth' && p.value > 0.8), '注意力深度高');
    assert(prefs.some(p => p.id === 'reflection_depth' && p.value > 0.7), '反思深度高');
}

function testAdaptation() {
    process.stdout.write('\n=== 测试2: 界面适应 ===\n');

    const observer = new BehaviorObserver();
    const inferencer = new PreferenceInferencer();

    // 高频浅层交互
    for (let i = 0; i < 30; i++) {
        observer.record('interaction', 'hover', 'circle');
        observer.record('attention', 'present', 'circle');
    }
    for (let i = 0; i < 10; i++) {
        observer.record('interaction', 'reflection_shown', 'window');
        observer.record('interaction', 'reflection_response', 'window', { duration: 3000 });
    }

    const prefs = inferencer.processSignals(observer.getSignals());
    const adapter = new InterfaceAdapter(prefs);
    const adaptations = adapter.generateAdaptations();

    assert(adaptations.length > 0, '生成了适应方案');
    assert(adaptations.some(a => a.target === 'reflection_interval' && a.newValue > 60), '浅层用户反思间隔增大');

    adapter.applyAdaptations();
    const config = adapter.getConfig();
    assert(config.reflection_interval > 60, '配置已更新：反思间隔增大');
}

function testLearningProgress() {
    process.stdout.write('\n=== 测试3: 学习渐进 ===\n');

    const observer = new BehaviorObserver();
    const inferencer = new PreferenceInferencer();
    const evaluator = new LearningEvaluator();

    // 第一轮：默认状态
    let prefs = inferencer.processSignals(observer.getSignals());
    evaluator.record(prefs);
    let metrics = evaluator.evaluate();
    assert(metrics.coverage === 0, '初始覆盖率 0');

    // 第二轮：添加一些交互
    for (let i = 0; i < 15; i++) {
        observer.record('interaction', 'hover', 'circle');
        observer.record('attention', 'engaged', 'circle');
    }
    prefs = inferencer.processSignals(observer.getSignals());
    evaluator.record(prefs);
    metrics = evaluator.evaluate();
    assert(metrics.coverage > 0, '覆盖率上升');

    // 第三轮：更多交互
    for (let i = 0; i < 20; i++) {
        observer.record('interaction', 'reflection_response', 'window', { duration: 20000 });
        observer.record('interaction', 'reflection_shown', 'window');
    }
    prefs = inferencer.processSignals(observer.getSignals());
    evaluator.record(prefs);
    metrics = evaluator.evaluate();
    assert(metrics.accuracy > 0, '准确性 > 0');
}

function testEwmaSmoothing() {
    process.stdout.write('\n=== 测试4: EWMA 平滑 ===\n');

    const inferencer = new PreferenceInferencer();
    const observer = new BehaviorObserver();

    // 第一批：全部 engaged
    for (let i = 0; i < 20; i++) {
        observer.record('attention', 'engaged', 'circle');
    }
    let prefs = inferencer.processSignals(observer.getSignals());
    const depth1 = prefs.find(p => p.id === 'attention_depth').value;

    // 第二批：全部 present（浅层）
    for (let i = 0; i < 20; i++) {
        observer.record('attention', 'present', 'circle');
    }
    prefs = inferencer.processSignals(observer.getSignals());
    const depth2 = prefs.find(p => p.id === 'attention_depth').value;

    assert(depth2 < depth1, '偏好值随行为变化下降');
    assert(depth2 > depth1 * 0.5, '但下降幅度被 EWMA 平滑（不会骤变）');
}

function testPrivacyGuard() {
    process.stdout.write('\n=== 测试5: 隐私保护 ===\n');

    const guard = new PrivacyGuard(30);

    // 生成过期信号
    const oldSignals = Array.from({ length: 10 }, (_, i) => ({
        timestamp: Date.now() - 31 * 24 * 60 * 60 * 1000,
        type: 'interaction',
        action: 'test',
        target: 'test'
    }));

    const newSignals = Array.from({ length: 5 }, (_, i) => ({
        timestamp: Date.now(),
        type: 'interaction',
        action: 'test',
        target: 'test'
    }));

    const cleaned = guard.cleanExpired([...oldSignals, ...newSignals]);
    assert(cleaned.length === 5, '过期信号被清除，新信号保留');

    // 透明度报告
    const prefs = [
        { id: 'attention_depth', value: 0.8, confidence: 0.7, evidence: 50, source: 'observed' },
        { id: 'reflection_depth', value: 0.3, confidence: 0.2, evidence: 5, source: 'default' }
    ];
    const report = guard.generateReport(prefs);
    assert(report.includes('attention_depth'), '报告包含已观察偏好');
    assert(!report.includes('reflection_depth'), '报告不包含默认偏好');
}

function testDeepThinkerScenario() {
    process.stdout.write('\n=== 测试6: 场景—深度思考者 ===\n');

    const observer = new BehaviorObserver();
    const inferencer = new PreferenceInferencer();
    const adapter = new InterfaceAdapter([]);

    // 深度思考者：长时间反思，高注意力
    for (let i = 0; i < 30; i++) {
        observer.record('attention', 'engaged', 'circle');
    }
    for (let i = 0; i < 10; i++) {
        observer.record('interaction', 'reflection_shown', 'window');
        observer.record('interaction', 'reflection_response', 'window', { duration: 28000 });
    }

    const prefs = inferencer.processSignals(observer.getSignals());
    adapter.preferences = new Map(prefs.map(p => [p.id, p]));
    const adaptations = adapter.generateAdaptations();
    adapter.applyAdaptations();
    const config = adapter.getConfig();

    assert(config.preferred_depth > 0.7, '问题深度上升');
    assert(config.reflection_interval < 60, '反思间隔缩短（更频繁）');
    assert(config.glow_intensity > 0.5, '光晕强度上升');
}

function testCasualUserScenario() {
    process.stdout.write('\n=== 测试7: 场景—走马观花 ===\n');

    const observer = new BehaviorObserver();
    const inferencer = new PreferenceInferencer();
    const adapter = new InterfaceAdapter([]);

    // 走马观花：快速离开，浅层交互
    for (let i = 0; i < 30; i++) {
        observer.record('attention', 'distant', 'circle');
    }
    for (let i = 0; i < 10; i++) {
        observer.record('interaction', 'reflection_shown', 'window');
        observer.record('interaction', 'reflection_response', 'window', { duration: 2000 });
    }

    const prefs = inferencer.processSignals(observer.getSignals());
    adapter.preferences = new Map(prefs.map(p => [p.id, p]));
    const adaptations = adapter.generateAdaptations();
    adapter.applyAdaptations();
    const config = adapter.getConfig();

    assert(config.preferred_depth < 0.3, '问题深度下降');
    assert(config.reflection_interval > 60, '反思间隔增大（更少打扰）');
}

// ============================================================
// 运行所有测试
// ============================================================

function main() {
    process.stdout.write('╔══════════════════════════════════════╗\n');
    process.stdout.write('║  Loop · Adaptive System Tests        ║\n');
    process.stdout.write('╚══════════════════════════════════════╝\n');

    let passed = 0;
    let failed = 0;

    const tests = [
        testBasicFlow, testAdaptation, testLearningProgress,
        testEwmaSmoothing, testPrivacyGuard, testDeepThinkerScenario,
        testCasualUserScenario
    ];

    for (const test of tests) {
        try {
            test();
            passed++;
        } catch (e) {
            process.stdout.write(`  ✗ ${e.message}\n`);
            failed++;
        }
    }

    process.stdout.write(`\n══════════════════════════════════════\n`);
    process.stdout.write(`  ${passed} passed, ${failed} failed\n`);

    if (failed > 0) process.exit(1);
}

main();
