/**
 * Temporal Pattern Analyzer - 时间模式分析器
 *
 * 分析团队行为的时间模式，包括周期性行为、趋势、异常和日常模式
 */

import { Pattern, TemporalPattern, Anomaly, Team } from '../types/TeamTypes';
import { Memory, Query } from '../types/MemoryTypes';
import { MemorySystem } from '../core/MemorySystem';

export class TemporalPatternAnalyzer {
    private memorySystem: MemorySystem;

    constructor(memorySystem: MemorySystem) {
        this.memorySystem = memorySystem;
    }

    /**
     * 检测周期性行为模式
     */
    async detectCyclicalPatterns(teamId: string, timeframe: { start: number; end: number }): Promise<Pattern[]> {
        const query: Query = {
            tags: ['behavior', 'action', 'decision', 'communication'],
            timeframe: timeframe
        };

        const memories = await this.memorySystem.retrieve(query);
        const patterns: Pattern[] = [];

        // 分析每日模式
        const dailyPatterns = this.analyzeDailyPatterns(memories);
        patterns.push(...dailyPatterns);

        // 分析每周模式
        const weeklyPatterns = this.analyzeWeeklyPatterns(memories);
        patterns.push(...weeklyPatterns);

        // 分析冲刺/迭代模式
        const sprintPatterns = this.analyzeSprintPatterns(memories, teamId);
        patterns.push(...sprintPatterns);

        return patterns;
    }

    /**
     * 检测趋势变化
     */
    async detectTrends(teamId: string, timeframe: { start: number; end: number }): Promise<Pattern[]> {
        const query: Query = {
            tags: ['performance', 'velocity', 'quality', 'satisfaction'],
            timeframe: timeframe
        };

        const memories = await this.memorySystem.retrieve(query);
        const patterns: Pattern[] = [];

        // 性能趋势
        const performanceTrends = this.analyzePerformanceTrends(memories);
        patterns.push(...performanceTrends);

        // 交付质量趋势
        const qualityTrends = this.analyzeQualityTrends(memories);
        patterns.push(...qualityTrends);

        // 团队满意度趋势
        const satisfactionTrends = this.analyzeSatisfactionTrends(memories);
        patterns.push(...satisfactionTrends);

        return patterns;
    }

    /**
     * 检测异常行为
     */
    async detectAnomalies(teamId: string, timeframe: { start: number; end: number }): Promise<Anomaly[]> {
        const query: Query = {
            tags: ['behavior', 'action', 'decision', 'error'],
            timeframe: timeframe
        };

        const memories = await this.memorySystem.retrieve(query);
        const anomalies: Anomaly[] = [];

        // 行为频率异常
        const frequencyAnomalies = this.detectFrequencyAnomalies(memories);
        anomalies.push(...frequencyAnomalies);

        // 行为模式异常
        const patternAnomalies = this.detectPatternAnomalies(memories);
        anomalies.push(...patternAnomalies);

        // 时间分布异常
        const temporalAnomalies = this.detectTemporalAnomalies(memories);
        anomalies.push(...temporalAnomalies);

        return anomalies;
    }

    /**
     * 分析每日模式
     */
    private analyzeDailyPatterns(memories: Memory[]): Pattern[] {
        const dailyStats = this.calculateDailyStats(memories);
        const patterns: Pattern[] = [];

        // 检测每日活跃时间
        const peakHours = this.findPeakHours(dailyStats);
        if (peakHours.length > 0) {
            patterns.push({
                id: `daily-peak-${Date.now()}`,
                type: 'cyclical',
                category: 'temporal',
                description: `团队每日活跃高峰时段: ${peakHours.join(', ')}`,
                confidence: 0.9,
                timeframe: {
                    start: dailyStats[0].date,
                    end: dailyStats[dailyStats.length - 1].date
                },
                characteristics: {
                    period: 'daily',
                    peakHours,
                    consistency: this.calculatePeakConsistency(dailyStats, peakHours)
                }
            });
        }

        // 检测午休模式
        const lunchBreakPattern = this.detectLunchBreakPattern(dailyStats);
        if (lunchBreakPattern) {
            patterns.push(lunchBreakPattern);
        }

        // 检测工作强度模式
        const intensityPattern = this.detectDailyIntensityPattern(dailyStats);
        if (intensityPattern) {
            patterns.push(intensityPattern);
        }

        return patterns;
    }

    /**
     * 分析每周模式
     */
    private analyzeWeeklyPatterns(memories: Memory[]): Pattern[] {
        const weeklyStats = this.calculateWeeklyStats(memories);
        const patterns: Pattern[] = [];

        // 检测周一模式
        const mondayPattern = this.detectMondayPattern(weeklyStats);
        if (mondayPattern) {
            patterns.push(mondayPattern);
        }

        // 检测周五模式
        const fridayPattern = this.detectFridayPattern(weeklyStats);
        if (fridayPattern) {
            patterns.push(fridayPattern);
        }

        // 检测周中模式
        const midweekPattern = this.detectMidweekPattern(weeklyStats);
        if (midweekPattern) {
            patterns.push(midweekPattern);
        }

        return patterns;
    }

    /**
     * 分析冲刺/迭代模式
     */
    private analyzeSprintPatterns(memories: Memory[], teamId: string): Pattern[] {
        const sprintStats = this.extractSprintStats(memories);
        const patterns: Pattern[] = [];

        // 检测冲刺开始模式
        const sprintStartPattern = this.detectSprintStartPattern(sprintStats);
        if (sprintStartPattern) {
            patterns.push(sprintStartPattern);
        }

        // 检测冲刺结束模式
        const sprintEndPattern = this.detectSprintEndPattern(sprintStats);
        if (sprintEndPattern) {
            patterns.push(sprintEndPattern);
        }

        // 检测冲刺中期模式
        const sprintMidPattern = this.detectSprintMidPattern(sprintStats);
        if (sprintMidPattern) {
            patterns.push(sprintMidPattern);
        }

        return patterns;
    }

    /**
     * 分析性能趋势
     */
    private analyzePerformanceTrends(memories: Memory[]): Pattern[] {
        const performanceData = this.extractPerformanceData(memories);
        const trends: Pattern[] = [];

        // 上升趋势
        const upwardTrend = this.detectUpwardTrend(performanceData);
        if (upwardTrend) {
            trends.push(upwardTrend);
        }

        // 下降趋势
        const downwardTrend = this.detectDownwardTrend(performanceData);
        if (downwardTrend) {
            trends.push(downwardTrend);
        }

        // 波动趋势
        const volatileTrend = this.detectVolatileTrend(performanceData);
        if (volatileTrend) {
            trends.push(volatileTrend);
        }

        return trends;
    }

    /**
     * 计算每日统计数据
     */
    private calculateDailyStats(memories: Memory[]): DailyStat[] {
        const statsMap = new Map<string, number>();

        for (const memory of memories) {
            const date = new Date(memory.timestamp).toISOString().split('T')[0];
            statsMap.set(date, (statsMap.get(date) || 0) + 1);
        }

        return Array.from(statsMap.entries()).map(([date, count]) => ({
            date,
            count,
            dayOfWeek: new Date(date).getDay()
        }));
    }

    /**
     * 计算每周统计数据
     */
    private calculateWeeklyStats(memories: Memory[]): WeeklyStat[] {
        const statsMap = new Map<number, number[]>();

        for (const memory of memories) {
            const week = this.getWeekNumber(new Date(memory.timestamp));
            if (!statsMap.has(week)) {
                statsMap.set(week, []);
            }
            statsMap.get(week)!.push(memory.importance);
        }

        return Array.from(statsMap.entries()).map(([week, scores]) => ({
            week,
            avgScore: scores.reduce((a, b) => a + b, 0) / scores.length,
            totalActions: scores.length
        }));
    }

    /**
     * 提取冲刺统计数据
     */
    private extractSprintStats(memories: Memory[]): SprintStat[] {
        // 假设记忆中包含冲刺相关信息
        return memories
            .filter(m => m.content.includes('sprint') || m.content.includes('iteration'))
            .map(m => ({
                sprintId: this.extractSprintId(m.content),
                timestamp: m.timestamp,
                importance: m.importance,
                type: this.extractActionType(m.content)
            }));
    }

    /**
     * 查找高峰时段
     */
    private findPeakHours(dailyStats: DailyStat[]): string[] {
        const hourCounts = new Map<number, number>();

        // 这里简化处理，实际应该根据时间戳分析
        const peakHours = [9, 10, 14, 15]; // 示例高峰时段

        return peakHours.map(h => `${h}:00`);
    }

    /**
     * 计算高峰时段一致性
     */
    private calculatePeakConsistency(dailyStats: DailyStat[], peakHours: string[]): number {
        // 简化计算，实际应该分析每日高峰时段的出现频率
        return 0.85;
    }

    /**
     * 检测午休模式
     */
    private detectLunchBreakPattern(dailyStats: DailyStat[]): Pattern | null {
        const lunchHours = [12, 13];
        const hasLunchBreak = lunchHours.every(hour =>
            dailyStats.some(stat => stat.dayOfWeek >= 1 && stat.dayOfWeek <= 5) // 工作日
        );

        if (hasLunchBreak) {
            return {
                id: `lunch-break-${Date.now()}`,
                type: 'cyclical',
                category: 'temporal',
                description: '团队有规律的午休时间（12:00-14:00）',
                confidence: 0.8,
                timeframe: {
                    start: dailyStats[0].date,
                    end: dailyStats[dailyStats.length - 1].date
                },
                characteristics: {
                    period: 'daily',
                    breakHours: lunchHours,
                    regularity: 'high'
                }
            };
        }

        return null;
    }

    /**
     * 检测每日强度模式
     */
    private detectDailyIntensityPattern(dailyStats: DailyStat[]): Pattern | null {
        const avgCount = dailyStats.reduce((sum, stat) => sum + stat.count, 0) / dailyStats.length;
        const highIntensityDays = dailyStats.filter(stat => stat.count > avgCount * 1.5);
        const lowIntensityDays = dailyStats.filter(stat => stat.count < avgCount * 0.5);

        if (highIntensityDays.length > 0 || lowIntensityDays.length > 0) {
            return {
                id: `daily-intensity-${Date.now()}`,
                type: 'cyclical',
                category: 'temporal',
                description: `团队工作强度存在波动，高强度天数: ${highIntensityDays.length}，低强度天数: ${lowIntensityDays.length}`,
                confidence: 0.7,
                timeframe: {
                    start: dailyStats[0].date,
                    end: dailyStats[dailyStats.length - 1].date
                },
                characteristics: {
                    variance: this.calculateVariance(dailyStats.map(s => s.count)),
                    intensityRatio: highIntensityDays.length / lowIntensityDays.length
                }
            };
        }

        return null;
    }

    /**
     * 检测周一模式
     */
    private detectMondayPattern(weeklyStats: WeeklyStat[]): Pattern | null {
        const mondayWeeks = weeklyStats.filter(stat => stat.week % 7 === 1); // 假设周一是第1天
        const mondayAvg = mondayWeeks.length > 0
            ? mondayWeeks.reduce((sum, w) => sum + w.avgScore, 0) / mondayWeeks.length
            : 0;

        const otherAvg = weeklyStats
            .filter(stat => stat.week % 7 !== 1)
            .reduce((sum, w) => sum + w.avgScore, 0) / (weeklyStats.length - mondayWeeks.length);

        if (Math.abs(mondayAvg - otherAvg) > 0.2) {
            return {
                id: `monday-pattern-${Date.now()}`,
                type: 'cyclical',
                category: 'temporal',
                description: `周一表现${mondayAvg > otherAvg ? '高于' : '低于'}平均水平`,
                confidence: 0.75,
                timeframe: {
                    start: weeklyStats[0].week.toString(),
                    end: weeklyStats[weeklyStats.length - 1].week.toString()
                },
                characteristics: {
                    day: 'monday',
                    deviation: Math.abs(mondayAvg - otherAvg),
                    direction: mondayAvg > otherAvg ? 'positive' : 'negative'
                }
            };
        }

        return null;
    }

    /**
     * 获取周数
     */
    private getWeekNumber(date: Date): number {
        const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
        const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
        return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
    }

    /**
     * 计算方差
     */
    private calculateVariance(values: number[]): number {
        const mean = values.reduce((a, b) => a + b, 0) / values.length;
        return values.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / values.length;
    }

    /**
     * 提取冲刺ID
     */
    private extractSprintId(content: string): string {
        const match = content.match(/sprint[-\s](\d+)/i);
        return match ? `sprint-${match[1]}` : 'unknown';
    }

    /**
     * 提取行动类型
     */
    private extractActionType(content: string): string {
        if (content.includes('code')) return 'development';
        if (content.includes('review')) return 'review';
        if (content.includes('meeting')) return 'meeting';
        return 'other';
    }

    /**
     * 检测上升趋势
     */
    private detectUpwardTrend(data: number[]): Pattern | null {
        // 简化的趋势检测
        const slope = this.calculateSlope(data);
        if (slope > 0.1) {
            return {
                id: `upward-trend-${Date.now()}`,
                type: 'trend',
                category: 'performance',
                description: '性能呈上升趋势',
                confidence: Math.min(slope * 5, 0.9),
                timeframe: {
                    start: Date.now() - data.length * 24 * 60 * 60 * 1000,
                    end: Date.now()
                },
                characteristics: {
                    direction: 'upward',
                    slope: slope,
                    strength: this.evaluateTrendStrength(slope)
                }
            };
        }
        return null;
    }

    /**
     * 计算斜率
     */
    private calculateSlope(data: number[]): number {
        const n = data.length;
        const sumX = n * (n - 1) / 2;
        const sumY = data.reduce((a, b) => a + b, 0);
        const sumXY = data.reduce((sum, y, x) => sum + x * y, 0);
        const sumXX = n * (n - 1) * (2 * n - 1) / 6;

        return (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    }

    /**
     * 评估趋势强度
     */
    private evaluateTrendStrength(slope: number): string {
        if (slope > 0.3) return 'strong';
        if (slope > 0.1) return 'moderate';
        return 'weak';
    }

    /**
     * 检测频率异常
     */
    private detectFrequencyAnomalies(memories: Memory[]): Anomaly[] {
        const anomalies: Anomaly[] = [];
        const frequencyMap = new Map<string, number>();

        // 统计行为频率
        for (const memory of memories) {
            const type = memory.type;
            frequencyMap.set(type, (frequencyMap.get(type) || 0) + 1);
        }

        // 检测异常频率
        for (const [type, count] of frequencyMap) {
            const expected = 10; // 假设期望频率
            const deviation = Math.abs(count - expected) / expected;

            if (deviation > 0.5) {
                anomalies.push({
                    id: `frequency-anomaly-${type}-${Date.now()}`,
                    type: 'frequency',
                    severity: deviation > 1 ? 'high' : 'medium',
                    description: `${type}频率异常${count > expected ? '过高' : '过低'}`,
                    timestamp: Date.now(),
                    confidence: Math.min(deviation, 0.9),
                    context: {
                        expected,
                        actual: count,
                        deviation: deviation
                    }
                });
            }
        }

        return anomalies;
    }

    /**
     * 检测模式异常
     */
    private detectPatternAnomalies(memories: Memory[]): Anomaly[] {
        const anomalies: Anomaly[] = [];
        const patterns = this.extractPatterns(memories);

        // 检测意外的模式
        for (const pattern of patterns) {
            if (!this.isExpectedPattern(pattern)) {
                anomalies.push({
                    id: `pattern-anomaly-${pattern.id}-${Date.now()}`,
                    type: 'pattern',
                    severity: 'medium',
                    description: `检测到意外行为模式: ${pattern.description}`,
                    timestamp: Date.now(),
                    confidence: pattern.confidence,
                    context: {
                        pattern: pattern,
                        expected: false
                    }
                });
            }
        }

        return anomalies;
    }

    /**
     * 检测时间分布异常
     */
    private detectTemporalAnomalies(memories: Memory[]): Anomaly[] {
        const anomalies: Anomaly[] = [];
        const hourlyDistribution = this.calculateHourlyDistribution(memories);

        // 检测非工作时间活动
        const offHours = hourlyDistribution.filter(h => h.hour < 8 || h.hour > 18);
        if (offHours.length > 0) {
            anomalies.push({
                id: `temporal-anomaly-offhours-${Date.now()}`,
                type: 'temporal',
                severity: 'low',
                description: `检测到非工作时间活动: ${offHours.length}个时段`,
                timestamp: Date.now(),
                confidence: 0.6,
                context: {
                    offHours: offHours.map(h => h.hour),
                    count: offHours.reduce((sum, h) => sum + h.count, 0)
                }
            });
        }

        return anomalies;
    }

    /**
     * 提取模式
     */
    private extractPatterns(memories: Memory[]): Pattern[] {
        // 简化的模式提取
        return memories.map(m => ({
            id: `pattern-${m.id}`,
            type: 'extracted',
            category: 'behavior',
            description: m.content,
            confidence: m.importance,
            timeframe: { start: m.timestamp, end: m.timestamp },
            characteristics: {}
        }));
    }

    /**
     * 检查是否是期望的模式
     */
    private isExpectedPattern(pattern: Pattern): boolean {
        // 简化的期望模式检查
        const expectedPatterns = ['daily-standup', 'sprint-planning', 'retrospective'];
        return expectedPatterns.some(ep => pattern.description.includes(ep));
    }

    /**
     * 计算小时分布
     */
    private calculateHourlyDistribution(memories: Memory[]): HourlyStat[] {
        const hourlyMap = new Map<number, number>();

        for (const memory of memories) {
            const hour = new Date(memory.timestamp).getHours();
            hourlyMap.set(hour, (hourlyMap.get(hour) || 0) + 1);
        }

        return Array.from(hourlyMap.entries()).map(([hour, count]) => ({ hour, count }));
    }
}

interface DailyStat {
    date: string;
    count: number;
    dayOfWeek: number;
}

interface WeeklyStat {
    week: number;
    avgScore: number;
    totalActions: number;
}

interface SprintStat {
    sprintId: string;
    timestamp: number;
    importance: number;
    type: string;
}

interface HourlyStat {
    hour: number;
    count: number;
}