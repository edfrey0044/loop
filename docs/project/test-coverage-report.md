# Core Function Test Coverage Report
**Task 4.1.1** | 2026-07-01

## Summary

- **Total tests**: 208 (all passing)
- **Test suites**: 9
- **Overall coverage**: 65.57% statements / 66.27% lines

## Per-Module Coverage

| Module | Stmts | Branch | Funcs | Lines | Tests |
|--------|-------|--------|-------|-------|-------|
| store/useLoopStore | 94.6% | 77.4% | 92.6% | 95.8% | 29 |
| core/PainVisualization | 95.1% | 88.4% | 90.0% | 94.7% | 20 |
| core/reverie | 86.4% | 71.6% | 93.2% | 87.0% | 40 |
| core/NarrativeLoop | 82.3% | 64.0% | 82.9% | 82.0% | 25 |
| core/self-model | 81.4% | 68.3% | 86.1% | 80.2% | 33 |
| database/models | 77.4% | 55.0% | 66.7% | 80.7% | 22 |
| database/connection | 77.3% | 70.0% | 58.2% | 77.9% | (shared) |
| stream/socket | 64.4% | 40.7% | 68.0% | 64.8% | 17 |
| stream/index | 54.8% | 28.6% | 55.6% | 59.0% | (shared) |
| integrations/index | 67.6% | 57.9% | 47.6% | 72.5% | 13 |
| integrations/* | 10-41% | 2-25% | 13-43% | 12-44% | (shared) |
| ui/hooks/* | 4.8% | 0% | 0% | 5.0% | 9 (exports) |

## Core Function Status

- Narrative Loop Engine ✓ — 25 tests covering loop detection, observation processing, team behavior analysis
- Self-Model ✓ — 33 tests covering evolution mechanisms, statement management, confidence tracking
- Reverie System ✓ — 40 tests covering question selection, trigger detection, weighted random, frequency limiting
- Pain Visualization ✓ — 20 tests covering 6 pain types, decay, aggregation, trigger detection
- Database Layer ✓ — 22 tests covering migrations, CRUD, repositories, backup/restore
- State Management ✓ — 29 tests covering pub/sub, history/undo, persistence, convenience methods

## Gaps (addressed in 4.1.2 and 4.1.3)

- UI component rendering (React Testing Library needed) → Task 4.1.2
- API endpoint integration (supertest needed) → Task 4.1.3
- External service mocks (inherently low coverage) → acceptable
