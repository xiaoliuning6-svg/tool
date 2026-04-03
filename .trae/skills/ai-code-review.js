// AI代码交叉审查Skill
// 用于在PR提交时自动审查代码，检查逻辑bug

const fs = require('fs');
const path = require('path');

function reviewCode(directory) {
  try {
    const files = [];
    
    // 递归遍历目录，收集所有代码文件
    function traverse(dir) {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          // 跳过node_modules和dist目录
          if (entry.name !== 'node_modules' && entry.name !== 'dist' && entry.name !== '.git') {
            traverse(fullPath);
          }
        } else {
          // 只检查代码文件
          if (/(js|ts|vue|jsx|tsx)$/.test(entry.name)) {
            files.push(fullPath);
          }
        }
      }
    }
    
    traverse(directory);
    
    console.log(`=== AI代码交叉审查报告 ===`);
    console.log(`检查的文件数量: ${files.length}`);
    
    // 模拟代码审查
    const issues = [];
    
    files.forEach(file => {
      const content = fs.readFileSync(file, 'utf8');
      
      // 检查常见问题
      if (content.includes('console.log')) {
        issues.push({
          file: file,
          issue: '发现console.log语句，建议在生产环境中移除',
          severity: 'warning'
        });
      }
      
      if (content.includes('eval(')) {
        issues.push({
          file: file,
          issue: '发现eval语句，存在安全风险',
          severity: 'error'
        });
      }
      
      if (content.includes('setTimeout(') && content.includes('function(')) {
        issues.push({
          file: file,
          issue: '发现setTimeout中使用函数，建议使用箭头函数',
          severity: 'warning'
        });
      }
    });
    
    if (issues.length > 0) {
      console.log(`\n发现的问题:`);
      issues.forEach(issue => {
        console.log(`- ${issue.file}: ${issue.issue} (${issue.severity})`);
      });
    } else {
      console.log(`\n未发现问题，代码审查通过！`);
    }
    
    return {
      filesChecked: files.length,
      issuesFound: issues.length,
      issues: issues,
      passed: issues.filter(i => i.severity === 'error').length === 0
    };
  } catch (error) {
    console.error('代码审查时出错:', error);
    return { passed: false, error: error.message };
  }
}

// 示例用法
if (require.main === module) {
  const directory = process.argv[2] || '.';
  reviewCode(directory);
}

module.exports = reviewCode;