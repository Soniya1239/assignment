# Tests

This document describes the test suite for the LLM Cost Optimizer.

## Test Framework

- **Framework**: Vitest
- **Runner**: `npm test` (watch mode) or `npm run test:run` (single run)
- **UI**: `npm run test:ui` (interactive test UI)
- **Location**: `src/lib/__tests__/`

## Test Coverage

### Cost Engine Tests (`cost-engine.test.ts`)

**Total Tests**: 18

---

#### 1. Baseline Monthly Cost Calculation Accuracy (2 tests)

| Test Name | Purpose |
|-----------|---------|
| `should accurately calculate baseline monthly cost for a single workload line` | Verifies baseline cost calculation is mathematically correct for a single workload line with known pricing (GPT-4o: $2.50 input, $10.00 output per 1M tokens) |
| `should handle zero requests correctly` | Ensures cost engine returns zero for workloads with no traffic |

---

#### 2. Model Downgrade Selection (3 tests)

| Test Name | Purpose |
|-----------|---------|
| `should select cheapest model meeting frontier quality requirement` | Verifies the engine searches across ALL providers for the cheapest model with quality score >= 90 |
| `should select cheapest model meeting cheapest quality requirement` | Ensures cheapest requirement allows any model that supports the task, selecting the lowest-cost option (typically small tier) |
| `should respect task support when downgrading` | Confirms model selection respects task support (e.g., code task only selects models that support code) |

---

#### 3. Lever Double-Counting Prevention (2 tests)

| Test Name | Purpose |
|-----------|---------|
| `should ensure sum of lever savings equals baseline minus optimized cost` | **KEY TEST FOR DOUBLE-COUNTING**: Verifies that the sum of all lever savings equals the total savings (baseline minus optimized cost), proving levers are not double-counted |
| `should not apply caching on discarded model` | Ensures caching is applied only to the selected (downgraded) model, not the original model that was discarded |

---

#### 4. Already-Optimal Workload (2 tests)

| Test Name | Purpose |
|-----------|---------|
| `should return near-zero savings for already-optimal workload` | Ensures the engine doesn't fabricate savings when workload is already on the cheapest model (DeepSeek Coder for code with cheapest requirement) |
| `should not fabricate reductions when no optimizations possible` | Verifies only committed capacity provides savings when all other levers are disabled or unavailable |

---

#### 5. Multi-Line Workload Aggregation (2 tests)

| Test Name | Purpose |
|-----------|---------|
| `should correctly aggregate costs across multiple workload lines` | Confirms sum of individual line baseline costs equals total baseline cost |
| `should calculate per-line breakdowns correctly` | Validates each line has valid breakdowns with baseline cost, optimized cost, savings, selected model, alternative options, and applied levers |

---

#### 6. Batch + Prompt Caching Edge Cases (4 tests)

| Test Name | Purpose |
|-----------|---------|
| `should handle batch pricing when selected model has no batch discount` | Verifies models with batchDiscountRate of 0 return zero batch savings (DeepSeek Coder) |
| `should handle prompt caching when selected model has no cache support` | Ensures models without cache pricing return zero caching savings (DeepSeek Coder) |
| `should correctly apply both batch and caching when supported` | Confirms both levers generate savings when the model supports both (GPT-4o) |
| `should not double-count cached traffic in batch pricing` | Validates that cached traffic is not double-counted in batch pricing by ensuring lever sum equals total savings |

---

#### 7. Routing Edge Cases (3 tests)

| Test Name | Purpose |
|-----------|---------|
| `should not apply routing when selected model is already small` | Ensures routing is not applied when the selected model is already in the small tier (GPT-4.1 Mini) |
| `should not apply routing for non-routable task types` | Confirms routing is disabled for non-routable task types (agentic, code, rag) |
| `should apply routing for routable tasks with non-small selected model` | Verifies routing is applied for routable tasks (chat, classification, summarisation) when selected model is not small |

---

## Running Tests

### Watch Mode (Development)
```bash
npm test
```

### Single Run (CI/Production)
```bash
npm run test:run
```

### Interactive UI
```bash
npm run test:ui
```

### Coverage Report
```bash
npm run test:run -- --coverage
```

---

## Test Data

All test data uses realistic but placeholder pricing values. When pricing is verified against official documentation, test data should be updated to reflect actual values.

---

## Adding New Tests

When adding new functionality:
1. Add test cases to the relevant test file
2. Ensure tests are deterministic (no randomness)
3. Use descriptive test names
4. Group related tests in `describe` blocks
5. Test both happy paths and edge cases

---

## CI Integration

Tests run automatically on every push to `main` via GitHub Actions (`.github/workflows/ci.yml`).
