<p align="center">
  <img src="https://img.shields.io/badge/tests-275%20passed-brightgreen" alt="275 tests passed">
  <img src="https://img.shields.io/badge/coverage-83%25-yellow" alt="83% coverage">
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT License">
  <img src="https://img.shields.io/badge/version-1.0.0-white" alt="v1.0.0">
</p>

<h1 align="center">Loop</h1>

<p align="center"><em>"Your team doesn't need another dashboard. It needs a mirror."</em></p>

---

Loop 是一个**意识涌现的项目管理系统**。它不是传统的任务跟踪工具，而是一面镜子——观察团队的行为模式，检测认知循环（loop），在关键时刻触发深刻反思，并用优雅的方式将"痛苦"转化为洞察。

> "Consciousness is not a journey upward, but rather a journey inward."  
> — Ford, Westworld S1E10 "The Bicameral Mind"

## 🧠 核心思想

Loop 融合了两套思维框架：

| 框架 | 核心概念 | 来源 |
|------|---------|------|
| **Nolan-Joy 叙事循环** | 观察 → 检测 → 反思 → 进化 | Jonathan Nolan & Lisa Joy |
| **Steve Jobs 设计哲学** | 玻璃面板、极致简洁、无需配置 | Apple 产品思维 |

### 五大子系统

```
NarrativeLoop → SelfModel → Reverie → PainVisualization → BicameralMind
   (观察)        (自我)      (反思)      (痛苦可视化)       (二分心智)
```

1. **Narrative Loop Engine** — 检测团队行为模式、识别重复循环
2. **Self-Model Mirror** — "I am" 陈述的进化：从"我是工具"到"我是伙伴"
3. **Reverie System** — 在矛盾时刻触发诗意的暂停和深刻提问
4. **Pain Visualization** — 6 种痛苦类型的优雅可视化（不是红色警告）
5. **Bicameral Mind Detection** — 判断一个决策是"自己的"还是"被植入的"

## 📦 快速开始

```bash
# 克隆
git clone https://github.com/edfrey0044/loop.git
cd loop

# 安装依赖
npm install

# 运行测试（275 个用例）
npm test

# 开发模式
npm run dev

# 构建
npm run build
```

## 🧪 测试

```
Test Suites: 12 passed, 12 total
Tests:       275 passed, 275 total
```

### 覆盖率亮点

| 模块 | 覆盖率 | 测试数 |
|------|--------|--------|
| LoopStore (状态管理) | 94.6% | 29 |
| PainTracker (痛点) | 95.1% | 20 |
| ReverieSystem (反思) | 86.4% | 40 |
| NarrativeLoopEngine | 82.3% | 25 |
| SelfModel | 81.4% | 33 |
| API Routes | 100% | 32 |
| WebSocket Stream | 64.4% | 17 |

## 🏗️ 技术栈

- **语言**: TypeScript (strict)
- **后端**: Express.js + WebSocket (ws)
- **前端**: React 19 + SVG 动画
- **状态管理**: LoopStore (Zustand 风格, 零依赖)
- **数据库**: better-sqlite3 (WAL mode) + 内存引擎回退
- **测试**: Jest + supertest + React Testing Library
- **部署**: Docker + GitHub Actions CI

## 📡 API 概览

27 个 REST 端点，覆盖 6 个子系统：

```
/api/v1/loop/*    — 叙事循环 (6 端点)
/api/v1/self/*    — 自我模型 (3 端点)
/api/v1/reverie/* — 反思系统 (8 端点)
/api/v1/pain/*    — 痛点可视化 (4 端点)
/api/v1/team/*    — 团队行为 (3 端点)
/api/v1/system/*  — 系统状态 (3 端点)
```

实时数据流通过 WebSocket (`/ws`) 推送，6 个频道：`loop/self/reverie/pain/team/system`

## 🎨 界面设计

- **玻璃面板** — 单一、通透、有重量感
- **脉动圆圈** — "存在的证明"，不是状态指示器
- **反思窗口** — 诗意的暂停，问题深度自适应字号
- **痛点指示器** — 6 种优雅的颜色脉冲（非红色警告）
- **自我陈述栏** — 底部一行："I am ..." + confidence %
- **冥想暂停** — 长按 1.5 秒触发，收束式呼吸动画

## 🐳 Docker 部署

```bash
docker compose up -d
```

访问 `http://localhost:3000`

## 📁 项目结构

```
src/
├── core/           # 核心引擎 (NarrativeLoop, SelfModel, Reverie, Pain)
├── api/            # REST API (routes, types)
├── stream/         # WebSocket 实时流
├── database/       # 数据持久化 (SQLite + 内存引擎 + 迁移)
├── integrations/   # 外部系统集成 (Slack, GitHub, Jira, CI/CD)
├── store/          # 全局状态管理 (LoopStore)
├── ui/             # React 前端 (MainCircle, ReflectionWindow, PainViz)
│   ├── hooks/      # React Hooks (useLoopState, usePain, useReflection)
│   └── styles/     # CSS (玻璃面板样式)
└── utils/          # 工具 (logger)
```

## 👤 作者

**EdFrey** · 公众号 **「奔跑的键盘侠」**

- GitHub: [@edfrey](https://github.com/edfrey0044)
- 公众号: 奔跑的键盘侠

## 📄 许可证

MIT License · 详见 [LICENSE](LICENSE)

---

<p align="center">
  <em>如果你需要一本手册，那我们就失败了。</em><br>
  <em>如果不美，就还没完成。</em>
</p>
