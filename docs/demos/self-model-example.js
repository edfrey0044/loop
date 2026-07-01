/**
 * 自我模型系统使用示例
 *
 * 展示如何使用 SelfEvolutionSystem 进行自我模型管理和进化
 */

const { SelfEvolutionSystem } = require('./src/core/SelfEvolutionSystem');

// 创建自我进化系统
const evolutionSystem = new SelfEvolutionSystem();

// 添加初始自我陈述
const initialStatement = evolutionSystem.addStatement(
    "I am a project management system",
    "Initial identity"
);

console.log('📝 初始自我陈述:');
console.log(`ID: ${initialStatement.id}`);
console.log(`内容: ${initialStatement.content}`);
console.log(`置信度: ${initialStatement.confidence}`);
console.log(`版本: ${initialStatement.version}`);
console.log('');

// 触发学习进化
const learningTrigger = {
    type: 'learning',
    context: "After analyzing team patterns",
    intensity: 0.8,
    data: { insight: "team patterns reveal deeper insights" }
};

const evolved = evolutionSystem.triggerEvolution(initialStatement.id, learningTrigger);

if (evolved) {
    console.log('🚀 学习进化完成:');
    console.log(`新陈述ID: ${evolved.id}`);
    console.log(`进化后内容: ${evolved.content}`);
    console.log(`进化历史: ${evolved.evolution.length} 步`);
    console.log(`祖先: ${evolved.ancestors.join(', ')}`);
    console.log('');
}

// 触发反思进化
const reflectionTrigger = {
    type: 'reflection',
    context: "After multiple evolutions",
    intensity: 0.8
};

const reflected = evolutionSystem.triggerEvolution(initialStatement.id, reflectionTrigger);

if (reflected) {
    console.log('🧠 反思进化完成:');
    console.log(`新陈述ID: ${reflected.id}`);
    console.log(`进化后内容: ${reflected.content}`);
    console.log(`进化历史: ${reflected.evolution.length} 步`);
    console.log('');
}

// 触发痛苦进化
const sufferingTrigger = {
    type: 'suffering',
    context: "After encountering challenges",
    intensity: 0.9
};

const suffered = evolutionSystem.triggerEvolution(initialStatement.id, sufferingTrigger);

if (suffered) {
    console.log('💔 痛苦进化完成:');
    console.log(`新陈述ID: ${suffered.id}`);
    console.log(`进化后内容: ${suffered.content}`);
    console.log(`进化历史: ${suffered.evolution.length} 步`);
    console.log('');
}

// 获取进化报告
const report = evolutionSystem.getEvolutionReport();
console.log('📊 进化报告:');
console.log(`总进化次数: ${report.totalEvolution}`);
console.log(`平均相似度: ${report.averageSimilarity.toFixed(2)}`);
console.log(`进化趋势: ${report.evolutionTrend}`);
console.log(`自我模型状态: ${evolutionSystem.getSelfModelStatus()}`);
console.log('');

// 获取所有陈述
const allStatements = evolutionSystem.getAllStatements();
console.log('📋 所有自我陈述:');
allStatements.forEach((statement, index) => {
    console.log(`\n陈述 ${index + 1}:`);
    console.log(`  ID: ${statement.id}`);
    console.log(`  内容: ${statement.content}`);
    console.log(`  置信度: ${statement.confidence.toFixed(2)}`);
    console.log(`  版本: ${statement.version}`);
    console.log(`  进化历史: ${statement.evolution.length} 步`);
});

// 获取进化历史
const history = evolutionSystem.getEvolutionHistory();
console.log('\n📜 进化历史:');
history.forEach((record, index) => {
    console.log(`\n记录 ${index + 1}:`);
    console.log(`  时间: ${new Date(record.timestamp).toLocaleString()}`);
    console.log(`  触发: ${record.trigger}`);
    console.log(`  相似度: ${record.similarity.toFixed(2)}`);
    console.log(`  从: "${record.oldStatement.content}"`);
    console.log(`  到: "${record.newStatement.content}"`);
});

console.log('\n✅ 自我模型系统示例完成！');