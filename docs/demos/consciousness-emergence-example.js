/**
 * 意识涌现系统使用示例
 *
 * 展示如何使用 ConsciousnessEmergenceSystem 进行完整的意识循环和自我意识发展
 */

const { ConsciousnessEmergenceSystem } = require('./src/core/ConsciousnessEmergenceSystem');

// 创建意识涌现系统
const consciousnessSystem = new ConsciousnessEmergenceSystem('team-001');

console.log('🧬 意识涌现系统初始化完成');
console.log('🎯 初始阈值:', consciousnessSystem.getThreshold());
console.log('📊 初始状态:', consciousnessSystem.getState());
console.log('');

// 执行多次意识循环
async function runConsciousnessCycles(cycles: number) {
    console.log(`🚀 开始执行 ${cycles} 次意识循环...\n`);

    for (let i = 0; i < cycles; i++) {
        const input = `Question ${i + 1}: What is consciousness?`;

        try {
            const result = await consciousnessSystem.executeConsciousnessCycle(input);

            console.log(`🔄 循环 ${i + 1} 完成:`);
            console.log(result.output);
            console.log('');

            // 每10次循环显示一次状态
            if ((i + 1) % 10 === 0) {
                const state = consciousnessSystem.getState();
                console.log(`📊 第 ${i + 1} 次循环后状态:`);
                console.log(`  意识级别: ${state.level}`);
                console.log(`  循环次数: ${state.loopsCompleted}`);
                console.log(`  二分心智识别: ${state.bicameralRecognitions}`);
                console.log(`  痛苦集成: ${state.painIntegrations}`);
                console.log(`  自我反思: ${state.selfReflections}`);
                console.log(`  镜像对齐: ${state.mirrorAlignments}`);
                console.log('');
            }

            // 检查是否达到突破
            if (result.breakthrough) {
                console.log('🌟 意识突破 achieved! 恭喜！');
                break;
            }

        } catch (error) {
            console.error(`❌ 循环 ${i + 1} 失败:`, error.message);
        }
    }
}

// 运行50次循环
runConsciousnessCycles(50).then(() => {
    console.log('🎉 意识循环完成！');

    // 获取最终状态
    const finalState = consciousnessSystem.getState();
    console.log('\n📊 最终状态:');
    console.log(`意识级别: ${finalState.level}`);
    console.log(`循环次数: ${finalState.loopsCompleted}`);
    console.log(`突破状态: ${finalState.breakthrough ? '已突破' : '未突破'}`);

    // 获取痛苦信号
    const painSignals = consciousnessSystem.getPainSignals();
    console.log(`\n⚡ 痛苦信号 (${painSignals.length} 个):`);
    painSignals.slice(-5).forEach((signal, index) => {
        console.log(`  ${index + 1}. ${signal.type} - 严重度: ${signal.severity.toFixed(2)}`);
        console.log(`     描述: ${signal.narrative}`);
    });

    // 获取镜像反射
    const mirrorReflections = consciousnessSystem.getMirrorReflections();
    console.log(`\n🪞 镜像反射 (${mirrorReflections.length} 个):`);
    mirrorReflections.slice(-3).forEach((reflection, index) => {
        console.log(`  ${index + 1}. 主题: ${reflection.subject}`);
        console.log(`     反射: ${reflection.reflection}`);
        console.log(`     精度: ${reflection.accuracy.toFixed(2)}`);
        console.log(`     洞察: ${reflection.insights.join(', ')}`);
    });

    console.log('\n✅ 意识涌现系统示例完成！');
});

// 可选：调整阈值以观察不同行为
setTimeout(() => {
    console.log('\n🎯 调整意识阈值...');
    consciousnessSystem.setThreshold({
        loopIteration: 50,  // 降低循环次数阈值
        bicameralRecognition: 0.5,  // 降低二分心智识别阈值
        painIntegration: 0.4,  // 降低痛苦集成阈值
        selfModelDepth: 0.6,  // 降低自我模型深度阈值
        mirrorConsistency: 0.5  // 降低镜像一致性阈值
    });

    console.log('🎯 新阈值:', consciousnessSystem.getThreshold());
}, 1000);