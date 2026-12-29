# Branch Strategy: Test Framework & Refactoring

This document outlines the branching strategy to separate test infrastructure from refactoring changes.

---

## Branch Overview

### Main Branches

```
main (production)
│
├─→ test-framework-setup (THIS BRANCH)
│   │
│   ├─ Phase 1A: Jest + TypeScript setup
│   ├─ Phase 1B-F: Baseline test coverage (90%+)
│   ├─ Goal: Green baseline with 0 refactoring changes
│   └─ PR #: TBD (review-only, establish test governance)
│
├─→ oop-refactoring (FUTURE)
│   │
│   ├─ Rebase on: test-framework-setup
│   ├─ Phase 2: Architecture refactoring
│   ├─ Phase 3: Code consolidation
│   ├─ Goal: Improve testability, reduce duplication
│   └─ PR #: Requires all test-framework-setup tests passing
│
└─→ production-deploy (AFTER BOTH)
    └─ Merge: Both branches reviewed and approved
```

---

## Current Branch: test-framework-setup

### Purpose

Establish production-grade test infrastructure **without changing any application code**.

### What This Branch Includes

```
✓ package.json with devDependencies (jest, typescript, etc.)
✓ jest.config.ts
✓ tsconfig.json (test configuration)
✓ __tests__/ directory with baseline test suite
├─ __tests__/fixtures/ (test data)
├─ __tests__/unit/ (unit tests)
├─ __tests__/integration/ (e2e tests)
├─ __tests__/helpers/ (test utilities)
└─ __tests__/setup.ts (jest setup)

✓ .github/workflows/test.yml (CI/CD gate)
✓ jest-coverage.json (coverage baseline snapshot)
✓ TEST_STRATEGY.md (this testing strategy)
✓ BRANCH_STRATEGY.md (this document)
✓ .gitignore updates (node_modules, coverage/, etc.)
✓ .eslintignore updates
```

### What This Branch DOES NOT Include

```
✗ No refactoring of helper/pnpm-helper.js
✗ No refactoring of helper/yarn-lock-file-generator-*.js
✗ No architectural changes
✗ No code consolidation
✗ No removing webpack bundled code
✗ No TypeScript conversions (yet)

The application code remains EXACTLY as-is, frozen for testing purposes.
```

### Why This Separation?

| Benefit | Reason |
|---------|--------|
| **Clear Review** | Reviewers focus only on test quality, not code changes |
| **Faster Feedback** | CI runs faster (fewer files to test) |
| **Easier Rollback** | If tests have issues, revert without code changes |
| **Baseline Snapshot** | Capture current behavior before refactoring |
| **Governance** | Establish "tests first" culture before allowing refactoring |
| **Git Blame** | Separates "what we're testing" from "what we're changing" |

---

## Future Branch: oop-refactoring

### Purpose (Future)

Implement refactoring improvements **after tests are established and passing**.

### What That Branch Will Include

```
Phase 2: Architecture Refactoring
├─ Extract duplicate code from yarn generators
├─ Create YarnLockGenerator service
├─ Consolidate v2/v3 format logic
├─ Add version parameter to generator
└─ All tests must pass (using test-framework-setup as base)

Phase 3: Code Consolidation
├─ Remove webpack bundling (optional)
├─ Convert to native TypeScript (optional)
├─ Improve error handling
└─ Reduce bundle sizes
```

### Prerequisite for oop-refactoring

```
Before starting oop-refactoring:
1. ✓ test-framework-setup merged to main
2. ✓ CI/CD gates working
3. ✓ Coverage baseline established
4. ✓ 90%+ coverage verified
5. ✓ All tests passing
6. ✓ Zero test flakiness
7. ✓ Code review approved
```

---

## Current Work: test-framework-setup

### Phase 1A: Setup (Day 1-2)

**Files to Create**:

1. `package.json`
   - jest@latest
   - @types/jest
   - typescript
   - ts-jest
   - other devDependencies

2. `jest.config.ts`
   - Coverage thresholds: 85% overall, 90% statements
   - Test patterns: `**/__tests__/**/*.test.ts`
   - Module name mapper for paths
   - Coverage reporters: json, html, lcov

3. `tsconfig.json` (extend from root)
   - jsx: "react-jsx" or "preserve"
   - lib: ["es2020", "dom"]
   - target: "es2020"

4. `tsconfig.test.json`
   - Extends: tsconfig.json
   - Includes: `**/__tests__/**/*.ts`
   - Module: "commonjs" (for jest)

5. `.github/workflows/test.yml`
   - Runs on: PR, push to test-framework-setup
   - Steps:
     - Checkout
     - Setup Node 18
     - npm ci
     - npm test -- --coverage
     - Upload coverage to codecov
     - Fail if coverage < 85%

6. `.gitignore` additions
   ```
   node_modules/
   coverage/
   dist/
   .nyc_output/
   *.log
   ```

**Checklist**:
- [ ] package.json created
- [ ] jest.config.ts created
- [ ] tsconfig.json created
- [ ] .github/workflows/test.yml created
- [ ] .gitignore updated
- [ ] npm install runs successfully
- [ ] npm test runs (but fails with no tests)
- [ ] Coverage reports generate

---

### Phase 1B: Yarn v2 Generator Tests (Day 3)

**Files to Create**:

1. `__tests__/fixtures/package-lock.json`
   - Sample npm lock file (v1 format)
   - Multiple dependencies
   - Dev dependencies
   - Peer dependencies

2. `__tests__/fixtures/yarn-lock-v2.expected`
   - Expected output for yarn v2 generator
   - Used for diff testing

3. `__tests__/unit/yarn-v2-generator.test.ts`
   - Version detection tests (v1, v2, malformed)
   - Lock file generation tests
   - Workspace handling tests
   - Error handling tests
   - CLI interface tests

4. `__tests__/helpers/mockFileSystem.ts`
   - Mock fs module
   - Create temp directories
   - Cleanup after tests

5. `__tests__/helpers/fixtureLoader.ts`
   - Load fixture files
   - Cache fixtures
   - Validate fixture format

**Checklist**:
- [ ] Fixtures created
- [ ] Mock helpers created
- [ ] Unit tests written (20+ test cases)
- [ ] 90%+ coverage for yarn-v2-generator.js
- [ ] All tests passing

---

### Phase 1C: Yarn v3 Generator Tests (Day 4)

**Files to Create**:

1. `__tests__/fixtures/yarn-lock-v3.expected`
   - Expected output for yarn v3 generator
   - Includes cacheKey fields
   - v3+ specific metadata

2. `__tests__/unit/yarn-v3-generator.test.ts`
   - Version detection tests (v3, v4, v5, v6) ← **NEW: v4+ boundary tests**
   - Lock file generation tests
   - v3 format specifics (cacheKey)
   - v4+ compatibility tests (NEW)
   - Workspace handling tests
   - Error handling tests

3. `__tests__/helpers/yarnCompatibilityTester.ts`
   - Yarn v4 parser
   - Yarn v5 parser
   - Yarn v6 parser
   - Validate lock files against each version

**Checklist**:
- [ ] v3 fixtures created
- [ ] v4, v5, v6 compatibility validators created
- [ ] Unit tests written (25+ test cases)
- [ ] v4+ boundary tests added (critical)
- [ ] 90%+ coverage for yarn-v3-generator.js
- [ ] All tests passing

---

### Phase 1D: PNPM Helper Tests (Day 5)

**Files to Create**:

1. `__tests__/fixtures/pnpm-lock.yaml`
   - Sample pnpm lock file

2. `__tests__/fixtures/pnpm-workspace.yaml`
   - Sample pnpm workspace config

3. `__tests__/unit/pnpm-helper.test.ts`
   - PNPM detection tests
   - .npmrc parsing tests (regression test for Oct 2026 bug)
   - Whitelist tests
   - File generation tests
   - Error handling tests

4. `__tests__/helpers/npmrcParser.ts`
   - Safely parse .npmrc
   - Whitelist extraction
   - Format validation

**Checklist**:
- [ ] PNPM fixtures created
- [ ] npm helpers created
- [ ] Unit tests written (15+ test cases)
- [ ] Regression test for .npmrc bug included
- [ ] 90%+ coverage for pnpm-helper.js
- [ ] All tests passing

---

### Phase 1E: Integration Tests (Day 6-7)

**Files to Create**:

1. `__tests__/integration/sca-workflow.test.ts`
   - Full SCA scan workflow
   - Yarn v2 → v2 generator → lock file
   - Yarn v3 → v3 generator → lock file
   - Yarn v4 → v3 generator → v4-compatible lock
   - Yarn v5 → v3 generator → v5-compatible lock
   - Yarn v6 → v3 generator → v6-compatible lock
   - PNPM → pnpm-helper → lock files

2. `__tests__/integration/error-scenarios.test.ts`
   - Missing package.json
   - Corrupted lock file
   - Missing dependencies
   - Out of memory handling
   - Windows vs Linux paths

3. `__tests__/integration/real-lock-files.test.ts`
   - Generated files are valid YAML
   - Generated files have required fields
   - Generated files match expected format
   - Generated files accepted by Yarn CLI

**Checklist**:
- [ ] Integration tests written (20+ test cases)
- [ ] Real lock file validation passing
- [ ] Platform-specific path tests (both OS)
- [ ] All integration tests passing
- [ ] 80%+ coverage overall

---

### Phase 1F: Regression Tests (Day 8, Optional)

**Files to Create**:

1. `__tests__/regression/npmrc-crash-bug.test.ts`
   - Verify .npmrc doesn't crash pnpm-helper
   - Regression test for Oct 2026 fix

2. `__tests__/regression/version-boundaries.test.ts`
   - v1.x never crashes
   - v2.x never crashes
   - v3.x never crashes
   - v4+ never crashes

**Checklist**:
- [ ] Regression tests written (10+ test cases)
- [ ] All regression tests passing
- [ ] Coverage maintained at 90%+

---

## Git Workflow for This Branch

### Step 1: Create Feature Branch

```bash
git checkout -b test-framework-setup
```

### Step 2: Work on Phase 1A

```bash
# Create files
touch package.json jest.config.ts tsconfig.json

# Install dependencies
npm install

# Verify tests run (should have 0 tests)
npm test

# Commit
git add package.json jest.config.ts tsconfig.json .gitignore
git commit -m "test: Add Jest and TypeScript configuration"
```

### Step 3: Work on Phases 1B-F

```bash
# For each phase:
git add __tests__/fixtures/ __tests__/unit/ __tests__/helpers/
git commit -m "test: Add [component] unit tests - 90%+ coverage"

# Verify coverage
npm test -- --coverage
```

### Step 4: Verify All Tests Pass

```bash
# Full test run
npm test -- --coverage --bail

# Check coverage thresholds
npm test -- --testNamePattern="coverage" --coverage
```

### Step 5: Create PR to main

```bash
git push origin test-framework-setup
# Then open PR on GitHub
```

### Step 6: Code Review

- Reviewers check: test quality, coverage, edge cases
- Reviewers do NOT look for: refactoring improvements
- Coverage report reviewed
- CI/CD gates verified

### Step 7: Merge to main

```bash
git checkout main
git pull origin main
git merge test-framework-setup
git push origin main
```

---

## Checklist: test-framework-setup Complete

- [ ] package.json with all devDependencies
- [ ] jest.config.ts with coverage thresholds
- [ ] tsconfig.json for tests
- [ ] .github/workflows/test.yml with CI gates
- [ ] 90%+ code coverage
- [ ] 85+ test cases
- [ ] All tests passing
- [ ] Coverage reports generated
- [ ] No application code changed
- [ ] PR reviewed and approved
- [ ] Merged to main

---

## Next Steps (After This Branch Merged)

### Create oop-refactoring Branch

```bash
git checkout main
git pull origin main
git checkout -b oop-refactoring

# From here, make refactoring changes
# All tests must pass before each commit
```

### Refactoring Workflow

```bash
# For each refactoring task:
1. Make code change
2. npm test
3. If tests fail: fix code, repeat
4. Commit: git commit -m "refactor: [description]"
5. Continue to next task
```

### Key Rules for Refactoring

```
✓ All tests must pass before each commit
✓ No test coverage regressions
✓ Diff comparison should show improvements
✓ Each logical change gets its own commit
✓ PR description explains why refactoring helps
✓ Code review focuses on: correctness, testability, maintainability
```

---

## Branch Timeline

```
Week 1:
  Mon-Tue: test-framework-setup Phase 1A (setup)
  Wed-Thu: test-framework-setup Phase 1B-D (unit tests)
  Fri: test-framework-setup Phase 1E-F (integration + regression)

Week 2:
  Mon: Code review + fixes
  Tue-Wed: PR refinement
  Thu: Merge to main
  Fri: Create oop-refactoring branch + start work

Week 3-4:
  Refactoring on oop-refactoring branch
  All tests passing
  Code review
  Merge to main when ready
```

---

## Success Criteria

### test-framework-setup Branch

```
✓ 85%+ overall code coverage
✓ 100% coverage of version-specific logic
✓ All 4 version boundary cases tested (v1, v2, v3, v4+)
✓ All error paths tested
✓ Windows + Linux path handling tested
✓ CI/CD gate enforces test passage
✓ Zero application code changes
✓ All tests passing on PR
✓ Coverage reports published
✓ PR approved by 2+ reviewers
```

### oop-refactoring Branch (Future)

```
✓ All test-framework-setup tests passing
✓ No test coverage regressions
✓ 91.2% → <70% code duplication
✓ YarnLockGenerator service created
✓ Code consolidation complete
✓ Improved testability
✓ All refactoring tests passing
✓ Performance same or better
✓ PR approved by architecture team
```

---

## Questions?

If anything is unclear:
1. Review TEST_STRATEGY.md for detailed testing approach
2. Review ARCHITECTURE_PROPOSED.md for refactoring vision
3. Ask for clarification before proceeding

This branch is ready to implement once approved.
