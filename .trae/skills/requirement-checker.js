// 需求梳理AI Skill
// 用于检查需求文档是否符合Harness五要素要求

const fs = require('fs');

function checkRequirementDocument(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');

    // 检查Harness五要素是否完整
    const checks = {
      task: content.includes('## Task'),
      input: content.includes('## Input'),
      steps: content.includes('## Steps'),
      output: content.includes('## Output'),
      test: content.includes('## Test')
    };

    // 检查是否有模糊词汇
    const vagueWords = ['大概', '差不多', '尽量', '可能', '也许', '应该', '估计'];
    const hasVagueWords = vagueWords.some(word => content.includes(word));

    // 生成检查报告
    const report = {
      valid: Object.values(checks).every(Boolean) && !hasVagueWords,
      checks,
      hasVagueWords,
      vagueWordsFound: vagueWords.filter(word => content.includes(word))
    };

    console.log('=== 需求文档检查报告 ===');
    console.log('Harness五要素检查:', report.checks);
    console.log('模糊词汇检查:', report.hasVagueWords ? '发现模糊词汇' : '未发现模糊词汇');
    if (report.hasVagueWords) {
      console.log('发现的模糊词汇:', report.vagueWordsFound);
    }
    console.log('整体评估:', report.valid ? '通过' : '不通过');

    return report;
  } catch (error) {
    console.error('检查需求文档时出错:', error);
    return { valid: false, error: error.message };
  }
}

// 示例用法
if (require.main === module) {
  const filePath = process.argv[2];
  if (filePath) {
    checkRequirementDocument(filePath);
  } else {
    console.log('请提供需求文档路径');
  }
}

module.exports = checkRequirementDocument;
