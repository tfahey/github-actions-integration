# Test Strategy for Refactoring

Comprehensive testing strategy to establish baseline coverage before refactoring the GitHub Actions Integration project.

**Status**: Pre-Refactoring Baseline Required  
**Priority**: CRITICAL  
**Risk Level**: HIGH (production code, 0% test coverage, deployed globally)

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Current State Analysis](#current-state-analysis)
3. [Risk Assessment](#risk-assessment)
4. [Testing Goals](#testing-goals)
5. [Test Coverage Strategy](#test-coverage-strategy)
6. [Implementation Phases](#implementation-phases)
7. [Test Cases by Component](#test-cases-by-component)

---

## Executive Summary

### Problem Statement

```
Current State:
├─ 0% test coverage
├─ 3 production scripts (28,685 LOC combined)
├─ Deployed to: Thousands of organizations globally
├─ Run frequency: Every Veracode SCA scan
├─ Known issues:
│  ├─ 91.2% code duplication (yarn generators)
│  ├─ Frozen code (June 2024) with modern tooling (Yarn 6.x)
│  └─ Undocumented version boundary edge cases
└─ Refactoring impact: HIGH RISK

Required Before Refactoring:
├─ Baseline test coverage established
├─ Critical paths tested
├─ Version boundaries validated
├─ Edge cases documented
└─ Regression prevention in place
```

### Why This Matters

1. **Production Risk**: Code runs on every Veracode SCA scan for every organization
2. **Global Impact**: Breaking changes affect thousands of customers immediately
3. **Silent Failures**: Yarn lock file generation failures might not raise exceptions
4. **Version Chaos**: Yarn 1.x, 2.x, 3.x, 4.x, 5.x, 6.x all in production
5. **Maintenance Debt**: 91.2% duplication means bugs must be fixed in multiple places

---

## Current State Analysis

### Code Inventory

```
Production JavaScript Files:
├─ helper/pnpm-helper.js                      (14,000+ LOC, bundled)
├─ helper/yarn-lock-file-generator-v2.js      (14,190 LOC, bundled)
├─ helper/yarn-lock-file-generator-v3.js      (14,495 LOC, bundled)
└─ Total: 42,685+ LOC with Webpack bundling

Test Files:
└─ (NONE - 0 tests)

Configuration:
├─ package.json: NOT FOUND
├─ jest.config.js: NOT FOUND
├─ tsconfig.json: NOT FOUND
├─ .eslintrc: NOT FOUND
└─ No test framework installed
```

### Code Complexity

```
pnpm-helper.js
├─ File size: ~92 KB (bundled)
├─ Webpack overhead: 26,000 LOC
├─ True logic: ~300 LOC
└─ Criticality: HIGH (SCA preprocessing)

yarn-lock-file-generator-v2.js
├─ File size: ~92 KB (bundled)
├─ Webpack overhead: 26,000 LOC (duplicated)
├─ True logic: ~350 LOC
├─ Criticality: CRITICAL (deployed to v2 users)
└─ Maintenance: v3 generator has identical structure

yarn-lock-file-generator-v3.js
├─ File size: ~92 KB (bundled)
├─ Webpack overhead: 26,000 LOC (duplicated)
├─ True logic: ~300 LOC
├─ Criticality: CRITICAL (deployed to v3+ users)
└─ Format differences: 1 LOC (logger.setVerbose flag)
```

### Known Issues to Test

| Issue | Severity | Test Required |
|-------|----------|---|
| Version detection < 3 boundary | CRITICAL | v1.x compatibility with v2 generator |
| Version detection >= 3 boundary | CRITICAL | v4.x, v5.x, v6.x compatibility with v3 generator |
| Yarn lock format v2 vs v3 | HIGH | Generator produces valid lock files |
| PNPM workspace detection | HIGH | Correctly identifies workspace structure |
| .npmrc handling bug | CRITICAL | Bug fixed in pnpm-helper but not in yarn generators |
| Duplicate code maintenance | HIGH | Bug fixes propagate to both generators |
| Windows vs Linux paths | MEDIUM | Path handling on both OS |

---

## Risk Assessment

### Refactoring Without Tests: Failure Modes

| Scenario | Probability | Impact | Detection |
|----------|-------------|--------|-----------|
| Version detection broken for v1 | Medium | Complete failure on Classic projects | Very late (customer report) |
| Lock file format invalid for v4+ | Medium | Silent generation of invalid lock files | Very late (SCA scan fails downstream) |
| Path handling breaks on Windows | Medium | Workflow fails for Windows runners | Immediate (CI failure) |
| Duplicate logic not synced | High | Bug in one, forgotten in other | Very late (customer-specific) |
| PNPM whitelist parsing broken | Low | Specific projects fail | Medium (project-specific) |
| Out of memory on large workspaces | Low | Process crashes | Medium (large projects only) |

### Impact of Refactoring Without Tests

```
Timeline of Disaster:
Day 1: Refactoring complete, deployed
  ├─ Code looks cleaner
  └─ Tests look good in lab

Day 2-5: Silently broken
  ├─ Yarn v4 users get invalid lock files
  ├─ No errors raised (formats look valid)
  └─ SCA scans fail downstream

Week 2: Customer reports arrive
  ├─ Support tickets spike
  ├─ Blame external tools (Yarn, Veracode)
  └─ Root cause unclear

Week 3-4: Diagnosis and rollback
  ├─ Emergency revert
  ├─ Root cause analysis (days of investigation)
  └─ Reputation damage

Estimated Cost:
├─ Customer downtime: 1000s of organizations × hours
├─ Support effort: 50+ hours
├─ Reputation damage: Incalculable
└─ Regression testing for 2-3 months after fix
```

---

## Testing Goals

### Phase 1: Baseline (Before Refactoring) ✓ MUST DO

**Goal**: Establish regression prevention

```
Coverage Targets:
├─ Yarn v2 generator: 100% of version-specific logic
├─ Yarn v3 generator: 100% of version-specific logic
├─ PNPM helper: 100% of workspace detection
├─ Version boundary detection: 4 test cases minimum
│  ├─ v1.x (Classic) with v2 generator
│  ├─ v2.x (Berry) with v2 generator
│  ├─ v3.x (Berry) with v3 generator
│  └─ v4.x, v5.x, v6.x with v3 generator
├─ File I/O operations: Mocked
├─ Error handling: All error paths
└─ Windows & Linux paths: Both OS

Test Types:
├─ Unit tests: Core logic (target: 90% coverage)
├─ Integration tests: End-to-end workflows (target: 80% coverage)
├─ E2E tests: Actual yarn lock file generation (target: Critical paths)
└─ Regression tests: Known issues
```

### Phase 2: Stability (During Refactoring)

**Goal**: Catch regressions immediately

```
├─ CI/CD gate: All tests must pass before merge
├─ Coverage enforcement: >85% on changed files
├─ Diff testing: Compare old vs new output
└─ Gradual rollout: Beta deployment to small subset first
```

### Phase 3: Maintenance (After Refactoring)

**Goal**: Prevent future regressions

```
├─ 85%+ overall coverage maintained
├─ New features require tests
├─ Bug fixes include regression tests
└─ Quarterly coverage audit
```

---

## Test Coverage Strategy

### Framework Selection

```
Recommended: Jest + TypeScript
├─ Reason: Industry standard, easy setup, good TypeScript support
├─ Alternative: Vitest (faster, modern, ESM-native)
├─ Not recommended: Mocha (requires more config)

Test Structure:
├─ test/unit/ - Isolated function tests
├─ test/integration/ - Multi-component workflows
├─ test/regression/ - Regression and edge case tests
└─ test/fixtures/ - Test data (lock files, package.json samples)
```

### Mock Strategy

```
Unit Tests:
├─ Mock: fs module (file I/O)
├─ Mock: chalk (colors)
├─ Mock: commander (CLI args)
└─ Real: Core logic (generator functions)

Integration Tests:
├─ Mock: External APIs (Veracode)
├─ Mock: GitHub Actions context
├─ Real: File I/O (temp directories)
└─ Real: Yarn lock file generation

E2E Tests:
├─ Real: Actual yarn workspaces
├─ Real: Actual lock file generation
├─ Real: Version detection
└─ Optional: Actual Veracode scanning (slow, expensive)
```

---

## Implementation Phases

### Phase 1A: Setup (1-2 days)

**Milestone**: Testing infrastructure ready

```
Tasks:
1. Add package.json with devDependencies
   ├─ jest@latest
   ├─ @types/jest
   ├─ @types/node
   ├─ typescript
   ├─ ts-jest
   └─ @testing-library/node

2. Create jest.config.js
   ├─ Coverage thresholds
   ├─ Test path patterns
   ├─ Module paths
   └─ Reporters (json, html)

3. Create test/fixtures/
   ├─ package-lock.json (npm lock file sample)
   ├─ pnpm-lock.yaml (pnpm lock file sample)
   ├─ pnpm-workspace.yaml (pnpm workspace config)
   ├─ yarn-lock-v2.expected (expected v2 generator output)
   └─ yarn-lock-v3.expected (expected v3 generator output)
   
   Note: package.json.samples defined as objects in test/helpers/fixtures.ts

4. Create test helper utilities
   ├─ mockFileSystem.ts
   ├─ mockProcessEnv.ts
   ├─ fixtureLoader.ts
   └─ assertLockFileFormat.ts

5. Update CI/CD
   ├─ Add test job to GitHub Actions
   ├─ Set coverage thresholds
   ├─ Fail on coverage drop
   └─ Generate coverage reports
```

### Phase 1B: Yarn v2 Generator Tests (1 day)

**Milestone**: yarn-lock-file-generator-v2.js is 90% covered

```
Test Cases:
├─ Version detection
│  ├─ Correctly identifies v1.x (uses v2 generator)
│  ├─ Correctly identifies v2.x (uses v2 generator)
│  └─ Handles malformed version strings
│
├─ Lock file generation
│  ├─ Converts npm package-lock.json to yarn.lock v2
│  ├─ Preserves dependency information
│  ├─ Generates valid YAML syntax
│  ├─ Includes all required fields (version, resolved, integrity)
│  └─ Handles optional dev dependencies
│
├─ Workspace handling
│  ├─ Iterates correct workspace folders
│  ├─ Skips non-workspace packages
│  ├─ Handles nested workspaces
│  └─ Errors on missing package.json
│
├─ File I/O
│  ├─ Reads input files correctly
│  ├─ Writes output with correct path
│  ├─ Handles permission errors gracefully
│  └─ Skips already-processed files
│
├─ Error handling
│  ├─ Missing --folder argument
│  ├─ Invalid folder path
│  ├─ Corrupted input lock file
│  ├─ Out of memory on large workspace
│  └─ Windows path handling
│
└─ CLI interface
   ├─ --folder argument required
   ├─ --verbose flag optional
   ├─ Help text displays
   └─ Version number correct
```

### Phase 1C: Yarn v3 Generator Tests (1 day)

**Milestone**: yarn-lock-file-generator-v3.js is 90% covered

```
Test Cases:
├─ Version detection
│  ├─ Correctly identifies v3.x (uses v3 generator)
│  ├─ Correctly identifies v4.x (uses v3 generator) ← NEW
│  ├─ Correctly identifies v5.x (uses v3 generator) ← NEW
│  ├─ Correctly identifies v6.x (uses v3 generator) ← NEW
│  └─ Handles malformed version strings
│
├─ Lock file generation
│  ├─ Converts npm package-lock.json to yarn.lock v3
│  ├─ Adds v3-specific fields (cacheKey)
│  ├─ Preserves dependency information
│  ├─ Generates valid YAML syntax
│  ├─ Includes all required fields
│  └─ Handles optional dev dependencies
│
├─ Format differences from v2
│  ├─ Adds cacheKey field
│  ├─ Different metadata handling
│  ├─ Logs additional info (verbose mode)
│  └─ Output remains compatible with Yarn v3+ ← CRITICAL
│
├─ Workspace handling
│  ├─ Same as v2 (should reuse tests)
│  └─ Verify no regressions
│
├─ File I/O
│  ├─ Same as v2 (should reuse tests)
│  └─ Verify no regressions
│
├─ Error handling
│  ├─ Same as v2 (should reuse tests)
│  └─ Verify no regressions
│
└─ v4+ Compatibility ← CRITICAL ADDITION
   ├─ Generated lock files parseable by Yarn v4
   ├─ Generated lock files parseable by Yarn v5
   ├─ Generated lock files parseable by Yarn v6
   ├─ No format drift from v3
   └─ Performance acceptable on v4+ (if performance changes)
```

### Phase 1D: PNPM Helper Tests (1 day)

**Milestone**: pnpm-helper.js is 90% covered

```
Test Cases:
├─ PNPM workspace detection
│  ├─ Correctly identifies pnpm-lock.yaml + pnpm-workspace.yaml
│  ├─ Correctly identifies package.json with workspaces
│  └─ Handles missing files
│
├─ Whitelist parsing
│  ├─ Parses .npmrc whitelist correctly
│  ├─ Handles missing .npmrc
│  ├─ Handles corrupted .npmrc
│  └─ Handles empty whitelist
│
├─ File generation
│  ├─ Outputs correct folder structure
│  ├─ Preserves package information
│  └─ Handles permission errors
│
├─ Error handling
│  ├─ Missing workspace configuration
│  ├─ Corrupted package.json
│  ├─ Corrupted pnpm-lock.yaml
│  └─ Out of memory on large workspace
│
└─ .npmrc bug (REGRESSION TEST)
   ├─ Verifies bug is fixed (from Oct 2026 fix)
   ├─ Ensures .npmrc parsing doesn't crash
   └─ Verifies bug hasn't regressed
```

### Phase 1E: Integration Tests (1-2 days)

**Milestone**: End-to-end workflows tested

```
Test Scenarios:
├─ Full SCA workflow
│  ├─ Yarn v2 workspace → v2 generator → valid lock file
│  ├─ Yarn v3 workspace → v3 generator → valid lock file
│  ├─ Yarn v4 workspace → v3 generator → compatible lock file
│  ├─ Yarn v5 workspace → v3 generator → compatible lock file
│  ├─ Yarn v6 workspace → v3 generator → compatible lock file
│  └─ PNPM workspace → pnpm-helper → valid lock files
│
├─ Error scenarios
│  ├─ Workspace without package.json → error message
│  ├─ Corrupted lock file → graceful error
│  ├─ Missing dependencies → error handling
│  └─ Out of memory → error message (not crash)
│
├─ Platform differences
│  ├─ Linux path handling (/)
│  ├─ Windows path handling (\)
│  └─ GitHub Actions context variables
│
└─ Real lock file validation
   ├─ Generated files are valid YAML
   ├─ Generated files have required fields
   ├─ Generated files match expected format
   └─ Generated files accepted by Yarn CLI
```

### Phase 1F: Regression Tests (Optional, 1 day)

**Milestone**: Known issues prevent future regressions

```
Regression Tests:
├─ .npmrc crash bug (from Oct 2026)
│  ├─ Verify pnpm-helper handles .npmrc correctly
│  ├─ Verify yarn generators don't have this bug
│  └─ Monitor for similar patterns
│
├─ Version boundary edge cases
│  ├─ v1.x with v2 generator (not tested before)
│  ├─ v4.x with v3 generator (not tested before)
│  ├─ Malformed version strings
│  └─ Missing yarn entry in package.json
│
└─ Known customer issues (if any)
   ├─ Document issue
   ├─ Create regression test
   └─ Verify fix works
```

---

## Test Cases by Component

### Yarn v2 Generator: Critical Test Suite

```typescript
describe('yarn-lock-file-generator-v2.js', () => {
  
  describe('Version Detection', () => {
    test('should select v2 generator for Yarn v1.x', () => {
      const version = extractVersion('1.22.19');
      expect(version).toBe(1);
      expect(selectGenerator(version)).toBe('v2');
    });
    
    test('should select v2 generator for Yarn v2.x', () => {
      const version = extractVersion('2.4.3');
      expect(version).toBe(2);
      expect(selectGenerator(version)).toBe('v2');
    });
    
    test('should handle malformed version strings', () => {
      expect(extractVersion('v2.4.3')).toBe(2);
      expect(extractVersion('yarn@2.4.3')).toBe(2);
      expect(extractVersion('invalid')).toThrow();
    });
  });
  
  describe('Lock File Generation', () => {
    test('should convert npm lock to yarn v2 format', () => {
      const npmLock = loadFixture('package-lock.json');
      const result = generate(npmLock, 'v2');
      
      expect(result).toContain('@npm:'); // v2 marker
      expect(result).not.toContain('cacheKey'); // v2 specific
      expect(result).toMatch(/version:/); // Required field
      expect(result).toMatch(/resolved:/); // Required field
    });
    
    test('should preserve all dependencies', () => {
      const npmLock = loadFixture('package-lock.json');
      const result = generate(npmLock, 'v2');
      
      // All top-level deps should be present
      expect(result).toContain('lodash@npm:');
      expect(result).toContain('express@npm:');
      expect(result).toContain('react@npm:');
    });
    
    test('should include dev dependencies when requested', () => {
      const npmLock = loadFixture('package-lock.json');
      const result = generate(npmLock, 'v2', { includeDev: true });
      
      expect(result).toContain('jest@npm:');
      expect(result).toContain('typescript@npm:');
    });
    
    test('should generate valid YAML', () => {
      const npmLock = loadFixture('package-lock.json');
      const result = generate(npmLock, 'v2');
      
      // Should parse as YAML without errors
      expect(() => YAML.parse(result)).not.toThrow();
    });
  });
  
  describe('Workspace Handling', () => {
    test('should process all workspace folders', () => {
      const workspaces = ['apps/web', 'apps/api', 'packages/lib'];
      const result = generateWorkspaces(workspaces);
      
      workspaces.forEach(ws => {
        expect(result[ws]).toBeDefined();
        expect(result[ws].lock).toBeTruthy();
      });
    });
    
    test('should skip non-workspace packages', () => {
      const mixed = [
        { path: 'apps/web', isWorkspace: true },
        { path: 'node_modules', isWorkspace: false },
        { path: 'dist', isWorkspace: false },
      ];
      
      const result = generateWorkspaces(mixed);
      expect(result['node_modules']).toBeUndefined();
      expect(result['dist']).toBeUndefined();
    });
  });
  
  describe('Error Handling', () => {
    test('should require --folder argument', () => {
      expect(() => run({})).toThrow('Missing required argument: --folder');
    });
    
    test('should handle missing folder gracefully', () => {
      expect(() => run({ folder: '/nonexistent' })).toThrow();
    });
    
    test('should handle corrupted lock file', () => {
      const mockFS = createMockFS({ corruptedLock: true });
      expect(() => generate(mockFS)).toThrow();
    });
  });
  
  describe('CLI Interface', () => {
    test('should display version correctly', () => {
      const output = run(['--version']);
      expect(output).toMatch(/1\.\d+\.\d+/);
    });
    
    test('should display help text', () => {
      const output = run(['--help']);
      expect(output).toContain('--folder');
      expect(output).toContain('--verbose');
    });
  });
});
```

### Yarn v3 Generator: Critical Test Suite (with v4-v6 boundary tests)

```typescript
describe('yarn-lock-file-generator-v3.js', () => {
  
  describe('Version Detection', () => {
    test('should select v3 generator for Yarn v3.x', () => {
      const version = extractVersion('3.6.0');
      expect(selectGenerator(version)).toBe('v3');
    });
    
    test('should select v3 generator for Yarn v4.x', () => {
      const version = extractVersion('4.0.0');
      expect(selectGenerator(version)).toBe('v3');
    });
    
    test('should select v3 generator for Yarn v5.x', () => {
      const version = extractVersion('5.1.0');
      expect(selectGenerator(version)).toBe('v3');
    });
    
    test('should select v3 generator for Yarn v6.x', () => {
      const version = extractVersion('6.0.0');
      expect(selectGenerator(version)).toBe('v3');
    });
  });
  
  describe('v3 Format Specifics', () => {
    test('should include cacheKey field (v3 specific)', () => {
      const result = generate(loadFixture('package-lock.json'), 'v3');
      expect(result).toContain('cacheKey:');
    });
    
    test('should handle peer dependencies (v3)', () => {
      const result = generate(loadFixture('package-lock-with-peers.json'), 'v3');
      expect(result).toContain('peer: true');
    });
  });
  
  describe('v4+ Compatibility', () => {
    test('should generate lock files compatible with Yarn v4', () => {
      const result = generate(loadFixture('package-lock.json'), 'v3');
      
      // Parse with Yarn v4 parser
      const parsed = yarnV4Parser.parse(result);
      expect(parsed).toBeDefined();
      expect(parsed.packages).toBeGreaterThan(0);
    });
    
    test('should generate lock files compatible with Yarn v5', () => {
      const result = generate(loadFixture('package-lock.json'), 'v3');
      
      const parsed = yarnV5Parser.parse(result);
      expect(parsed).toBeDefined();
      expect(parsed.packages).toBeGreaterThan(0);
    });
    
    test('should generate lock files compatible with Yarn v6', () => {
      const result = generate(loadFixture('package-lock.json'), 'v3');
      
      const parsed = yarnV6Parser.parse(result);
      expect(parsed).toBeDefined();
      expect(parsed.packages).toBeGreaterThan(0);
    });
    
    test('should maintain format consistency from v3 to v6', () => {
      const result = generate(loadFixture('package-lock.json'), 'v3');
      
      // Format should not drift
      expect(result).toMatch(/^# yarn lockfile/m);
      expect(result).toMatch(/version [\d.]+/);
      expect(result).not.toMatch(/format: \d+/); // v7+ might have this
    });
  });
});
```

### PNPM Helper: Critical Test Suite

```typescript
describe('pnpm-helper.js', () => {
  
  describe('PNPM Detection', () => {
    test('should detect pnpm workspace correctly', () => {
      const mockFS = createMockFS({
        'package.json': { workspaces: ['packages/*'] },
        'pnpm-lock.yaml': 'lockfileVersion: 5.4',
        'pnpm-workspace.yaml': 'packages:\n  - packages/*',
      });
      
      expect(isPnpmWorkspace(mockFS)).toBe(true);
    });
  });
  
  describe('.npmrc Handling (Regression Test)', () => {
    test('should not crash on .npmrc parsing', () => {
      const mockFS = createMockFS({
        '.npmrc': '@scope:registry=https://npm.company.com/\n//npm.company.com/:_authToken=${TOKEN}',
      });
      
      expect(() => parseNpmrc(mockFS)).not.toThrow();
    });
    
    test('should handle missing .npmrc gracefully', () => {
      const mockFS = createMockFS({ /* no .npmrc */ });
      const result = parseNpmrc(mockFS);
      
      expect(result).toBeDefined();
      expect(result.entries).toBe(0);
    });
  });
});
```

---

## Implementation Timeline

### Quick Start (Before Refactoring)

```
Week 1:
  Mon: Setup jest + write fixtures (1 day)
  Tue-Wed: Yarn v2 generator tests (1.5 days)
  Thu: Yarn v3 generator tests + v4-v6 boundary (1 day)
  Fri: PNPM helper + integration tests (1 day)

Week 2:
  Mon: Regression tests + coverage audit (1 day)
  Tue: CI/CD integration + baseline snapshot (0.5 day)
  Wed: Code review + refinement (0.5 day)
  Thu-Fri: Ready for refactoring

Total Effort: ~8-10 days
```

### Success Criteria

```
✓ 85%+ code coverage overall
✓ 100% coverage of version-specific logic
✓ All 4 version boundary cases tested
✓ All error paths tested
✓ Windows + Linux path handling tested
✓ CI/CD gate enforces test passage
✓ Coverage reports published
✓ Baseline snapshot captured (before refactoring)
```

---

## Running the Tests

### After Setup

```bash
# Run all tests
npm test

# Run with coverage
npm test -- --coverage

# Run specific test file
npm test yarn-v2.test.ts

# Watch mode (during development)
npm test -- --watch

# Update snapshots
npm test -- -u

# Debug specific test
node --inspect-brk node_modules/.bin/jest yarn-v2.test.ts
```

### CI/CD Integration

```yaml
# In .github/workflows/test.yml
name: Test Suite
on: [pull_request, push]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v4
        with:
          node-version: '18'
      
      - run: npm install
      - run: npm test -- --coverage
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
        
      - name: Check coverage thresholds
        run: npm test -- --coverage --bail
        
      - name: Fail if coverage dropped
        if: ${{ failure() }}
        run: exit 1
```

---

## Post-Refactoring Maintenance

### Coverage Enforcement

```
Before Merge:
├─ All tests must pass
├─ Coverage >85% on changed files
├─ No coverage regressions
└─ Diff comparison shows improvements

Monthly:
├─ Coverage audit
├─ Test suite review
├─ Flaky test investigation
└─ Performance profiling

Quarterly:
├─ Test strategy review
├─ Coverage targets adjustment
├─ New test infrastructure
└─ Benchmarking against v3-v6 Yarn
```

---

## Conclusion

**Before refactoring this critical production code, we MUST establish test coverage.** The risks of regression are too high, and the global impact is too broad.

**Next Steps**:
1. ✅ Approve test strategy
2. ⏳ Set up test framework (Jest + TypeScript)
3. ⏳ Write baseline tests (target: 85%+ coverage)
4. ⏳ Establish CI/CD gate
5. ⏳ Capture baseline snapshot
6. ⏳ **Then** begin refactoring

**Estimated Time to Test Readiness**: 2 weeks  
**Estimated Time Saved by Testing**: Prevents 2+ weeks of emergency debugging

Do not refactor without tests. The cost of doing so far exceeds the cost of writing them.
