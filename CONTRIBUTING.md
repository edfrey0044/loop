# Contributing to Loop

Thank you for your interest in contributing! Loop is an open-source project by **EdFrey (公众号: 奔跑的键盘侠)**.

## Getting Started

1. Fork the repo
2. Clone your fork
3. Install dependencies: `npm install`
4. Run tests: `npm test` (all 275 must pass)
5. Create a branch: `git checkout -b feature/your-feature`

## Development Workflow

```bash
npm run dev     # Start dev server with hot reload
npm test        # Run all tests
npm run build   # Build for production
```

## Code Style

- **TypeScript** only — no raw JavaScript in `src/`
- **No unnecessary comments** — explain WHY not WHAT
- **Tests required** for new features
- Keep the build passing: `npm test && npm run build`

## Pull Request Process

1. Ensure all 275 tests pass
2. Add tests for new functionality
3. Update documentation if needed
4. PR to `develop` branch (not `main`)
5. PR title format: `[类型] 简短描述` (e.g. `[feat] 添加钉钉集成`)

## Design Philosophy

Before contributing, understand the two frameworks that shape Loop:

1. **Nolan-Joy**: The system observes, detects patterns, reflects, and evolves. Every feature should help the team "see themselves."

2. **Steve Jobs**: If you need a manual, you've failed. If it's not beautiful, it's not done. Keep interactions minimal.

## Author

**EdFrey** · 公众号 **「奔跑的键盘侠」**

---

*Loop is a mirror, not a tool. Code accordingly.*
