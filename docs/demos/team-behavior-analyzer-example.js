/**
 * 团队行为分析器使用示例
 *
 * 展示如何使用 TeamBehaviorAnalyzer 进行团队行为分析
 */

const { LoopProject, TeamBehaviorAnalyzer, MemorySystem } = require('./src/index');

// 初始化内存系统
const memorySystem = new MemorySystem();

// 创建团队行为分析器
const teamAnalyzer = new TeamBehaviorAnalyzer(memorySystem);

// 模拟分析配置
const analysisConfig = {
    timeframe: {
        start: Date.now() - (7 * 24 * 60 * 60 * 1000), // 过去7天
        end: Date.now()
    },
    resolution: 'daily',
    minConfidence: 0.7,
    includeHistorical: true,
    crossDomainAnalysis: true
};

// 模拟团队数据（在实际应用中，这些数据会从内存系统查询）
const mockTeamData = {
    id: 'team-123',
    name: '产品开发团队',
    members: [
        { id: 'member-1', name: '张三', role: '产品经理', tenure: 24 },
        { id: 'member-2', name: '李四', role: '开发工程师', tenure: 18 },
        { id: 'member-3', name: '王五', role: 'UI设计师', tenure: 12 },
        { id: 'member-4', name: '赵六', role: '测试工程师', tenure: 6 },
        { id: 'member-5', name: '钱七', role: '后端工程师', tenure: 30 }
    ],
    size: 5,
    domain: '产品开发',
    formationTime: Date.now() - (6 * 30 * 24 * 60 * 60 * 1000), // 6个月前成立
    characteristics: {
        collaborative: true,
        agile: true,
        innovative: true
    }
};

async function runTeamAnalysis() {
    console.log('🚀 开始团队行为分析示例...\n');

    try {
        // 执行团队行为分析
        const analysisResult = await teamAnalyzer.analyzeTeam(mockTeamData.id, analysisConfig);

        // 输出分析结果
        console.log('📊 团队行为分析结果');
        console.log('='.repeat(50));
        console.log(`团队ID: ${analysisResult.teamId}`);
        console.log(`分析时间: ${new Date(analysisResult.timestamp).toLocaleString()}`);
        console.log(`整体置信度: ${analysisResult.confidence.toFixed(2)}`);
        console.log(`模式总数: ${analysisResult.patterns.length}`);
        console.log('='.repeat(50));

        // 输出核心洞察
        console.log('\n🔍 核心洞察:');
        analysisResult.insights.forEach((insight, index) => {
            console.log(`${index + 1}. ${insight}`);
        });

        // 输出首要建议
        console.log('\n💡 首要建议:');
        analysisResult.recommendations.slice(0, 3).forEach((recommendation, index) => {
            console.log(`${index + 1}. ${recommendation}`);
        });

        // 输出综合总结
        console.log('\n📋 综合总结:');
        console.log(analysisResult.summary);

        // 输出各维度模式统计
        console.log('\n📈 各维度模式统计:');
        const temporalCount = analysisResult.patterns.filter(p => p.type === 'temporal').length;
        const interactionCount = analysisResult.patterns.filter(p => p.type === 'interaction').length;
        const decisionCount = analysisResult.patterns.filter(p => p.type === 'decision').length;
        const emotionalCount = analysisResult.patterns.filter(p => p.type === 'emotional').length;

        console.log(`时间维度: ${temporalCount} 个模式`);
        console.log(`交互维度: ${interactionCount} 个模式`);
        console.log(`决策维度: ${decisionCount} 个模式`);
        console.log(`情绪维度: ${emotionalCount} 个模式`);

        console.log('\n✅ 团队行为分析示例完成！');

    } catch (error) {
        console.error('❌ 分析失败:', error.message);
    }
}

// 运行分析
runTeamAnalysis();