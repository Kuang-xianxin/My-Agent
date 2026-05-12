// Cursor Hook: rules-sync-reminder.js
// Hook type: postToolUse (command hook)
// Triggers: after Write, StrReplace, Delete, EditNotebook on rules/skills directories
// Behavior: injects sync reminder into agent context when rules or skills files are modified

const fs = require('fs');

// Read JSON from stdin
let rawInput = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', chunk => { rawInput += chunk; });
process.stdin.on('end', () => {
    let inputJson = null;
    try {
        inputJson = JSON.parse(rawInput);
    } catch (e) {
        process.exit(0);
    }

    if (!inputJson) process.exit(0);

    const toolInput = inputJson.toolInput;

    // Paths that trigger sync
    const rulesPattern  = /^C:\\Users\\QQ276\\\.cursor\\rules\\/;
    const skillsPattern = /^C:\\Users\\QQ276\\\.codex\\skills\\|^C:\\Users\\QQ276\\\.cursor\\skills\\|^C:\\Users\\QQ276\\\.cursor\\skills-cursor\\/;

    let filePath = null;
    if (toolInput && toolInput.path) {
        filePath = toolInput.path;
    } else if (toolInput && toolInput.target_notebook) {
        filePath = toolInput.target_notebook;
    }

    if (!filePath) process.exit(0);

    let matched = false;
    let category = '';

    if (rulesPattern.test(filePath)) {
        matched = true;
        category = 'rules';
    } else if (skillsPattern.test(filePath)) {
        matched = true;
        category = 'skills';
    }

    if (matched) {
        const msgContent =
            '[Hook 提醒] 检测到 ' + category + ' 目录发生变更（文件: ' + filePath + '）。' +
            '根据 config-sync 规则，必须立即将变更同步到 d:/my progect/My-Agent 并 push 到 GitHub。' +
            '请在完成当前任务后执行同步，commit message 格式: sync: 变更描述。' +
            '禁止直接结束任务而不执行同步。';

        const response = {
            additional_context: [
                {
                    type: 'text',
                    content: msgContent
                }
            ]
        };

        process.stdout.write(JSON.stringify(response));
        process.exit(0);
    }

    process.exit(0);
});
