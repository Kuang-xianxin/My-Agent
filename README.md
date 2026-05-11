# My Cursor Agent Config

保存我所有的 Cursor 使用习惯，包括 skills 和 rules。

## 目录结构

```
myprogeect/
├── README.md
├── skills/
│   ├── codex/                   # Codex skills
│   │   ├── cloudflare-deploy/
│   │   ├── render-deploy/
│   │   └── spreadsheets/
│   ├── cursor/                  # Cursor personal skills
│   │   ├── ccd-memory-card/
│   │   ├── playwright-cli/
│   │   └── server-deploy/
│   └── cursor-skills/           # Cursor built-in skills
│       ├── babysit/
│       ├── canvas/
│       ├── create-hook/
│       ├── create-rule/
│       ├── create-skill/
│       ├── sdk/
│       ├── split-to-prs/
│       ├── statusline/
│       └── update-cursor-settings/
├── rules/
│   ├── global/                  # 全局规则
│   │   ├── agents-md-sync.mdc
│   │   └── delete-confirmation.mdc
│   ├── empty-window/            # 当前项目规则
│   │   ├── prevent-bulk-deletion.mdc
│   │   ├── output-quality-verify.mdc
│   │   └── no-redundant-code.mdc
│   └── worktrees/               # 其他 worktree 的规则
│       ├── onu/
│       ├── tjp/
│       └── eih/
└── AGENTS.md
```

## 说明

- `skills/` 保存所有 skill 的 `SKILL.md` 文件
- `rules/` 保存所有 Cursor rules 的 `.mdc` 文件
- `AGENTS.md` 是项目记忆文件，记录当前项目的上下文
