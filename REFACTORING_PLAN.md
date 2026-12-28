# Refactoring and Testing Implementation Plan

## Executive Summary

This document outlines a 4-phase plan to refactor the Veracode GitHub Workflow integration from a procedural, service-based architecture to an object-oriented design with 100% test coverage. The refactoring will improve code maintainability, testability, and reduce duplication while maintaining all existing functionality.

**Timeline**: 4 weeks  
**Current Coverage**: 0% (No test files)  
**Target Coverage**: 100%  
**Effort**: High (significant refactoring) but high-value (removes technical debt)

---

## Project Analysis & Refactoring Plan

**Project Name**: Veracode GitHub Workflow Integration  
**Repository**: https://github.com/veracode/github-actions-integration  
**Start Date**: 2026-12-28  
**Timeline**: 3-4 weeks (Estimated)

---

## 1. Current State Analysis

### Codebase Metrics
- **Total LOC**: ~32,487 LOC (mostly in bundled helper files)
- **Number of Files**: 3 source files (helper/*.js), 25+ workflow files
- **Languages**: JavaScript, YAML (GitHub Actions Workflows)
- **Current Test Coverage**: 0% (no tests currently)
- **Test Files**: 0
- **Number of Test Cases**: 0

### Architecture Assessment
**Current Architecture**: Procedural/Functional with bundled dependencies

**Key Characteristics**:
- [x] Mostly functions/exports
- [x] Some classes, mostly procedural
- [ ] Class-based but tightly coupled
- [ ] Service layer exists
- [ ] Clear separation of concerns
- [x] Other: Webpack-bundled monolithic helper scripts with embedded dependencies (chalk, commander, color-convert)

### Code Quality Issues (Prioritized)

Document the top problems preventing testability and maintainability:

| Issue | Type | LOC | Impact | Priority |
|-------|------|-----|--------|----------|
| Bundled webpack monolith (pnpm-helper.js) | Coupling/Complexity | ~3800 | High | 1 |
| Hardcoded file paths and dependencies | Coupling | ~200 | High | 2 |
| No separation of concerns (file I/O, CLI parsing, logic mixed) | Complexity | ~800 | High | 3 |
| Duplicated workspace handling logic (v2 vs v3 yarn generators) | Duplication | ~400 | Medium | 4 |
| No error handling or validation layers | Complexity | ~500 | Medium | 5 |
| Direct filesystem operations throughout | Coupling | ~300 | Medium | 6 |

**Examples to look for**:
- Duplicated code (auth, URL building, validation, error handling)
- Tightly coupled dependencies (hardcoded imports, global state)
- Mixed concerns (business logic + API calls + formatting)
- Large functions or classes (>200 LOC per function/class)
- Nested if/else logic (>5 levels deep)
- Input validation duplicated across functions
- Implicit dependencies (not passed as parameters)

### Test Coverage Gaps

| Component | Current Coverage | Why Hard to Test | Tests Needed |
|-----------|------------------|------------------|--------------|
| Package.json Rewriter | 0% | Hardcoded paths, direct filesystem, no dependency injection | ~12 |
| Workspace Detector | 0% | Filesystem coupling, global readFileSync calls | ~8 |
| Registry Extractor | 0% | .npmrc parsing tightly coupled to file I/O | ~6 |
| Dependency Remover | 0% | Mixed concerns, no isolated logic layer | ~10 |
| CLI Argument Parser | 0% | Commander integration, no abstraction | ~4 |
| Yarn Lock Generators (v2/v3) | 0% | Monolithic bundled code, no extraction | ~15 |

---

## 2. Target State Vision

### Refactored Architecture
**Target Architecture**: OOP with Dependency Injection + Separation of Concerns

**Key Improvements**:
- [x] All major logic in classes (PackageRewriter, WorkspaceDetector, RegistryParser, etc.)
- [x] Constructor-based dependency injection (inject FileSystem, Logger, Config)
- [x] No hardcoded imports in business logic (all paths injectable)
- [x] Clear error hierarchy (custom error types: ConfigError, FileError, ParseError)
- [x] Strategic patterns (Strategy for dependency removal, Factory for workspace operations)
- [x] 100% test coverage across all classes
- [x] Extract yarn-lock generators from monolith

### New Components Needed

| Component | Type | Purpose | Estimated Tests | Priority |
|-----------|------|---------|-----------------|----------|
| PackageJsonRewriter | Service | Orchestrate all package.json modifications | ~8 | 1 |
| DependencyRemover | Strategy | Remove dependencies based on filters (workspace, registry, repo) | ~12 | 1 |
| RegistryExtractor | Parser | Extract registry entries from .npmrc files | ~6 | 2 |
| WorkspaceDetector | Service | Detect and iterate workspaces with subfolder expansion | ~8 | 2 |
| NpmInstaller | Executor | Execute npm install commands safely | ~5 | 2 |
| FileSystemAdapter | Adapter | Abstract filesystem operations for testability | ~4 | 1 |
| ConfigValidator | Validator | Validate CLI arguments and config files | ~6 | 3 |
| ErrorHierarchy | Error | Custom error classes (ConfigError, IOError, ParseError) | ~3 | 1 |

---

## 3. Refactoring Phases

> **Template**: Each phase should take 3-7 days and deliver measurable coverage gains and functional improvements.

### Phase 1: Foundation & Core Infrastructure
**Duration**: 5 days | **Target Coverage**: 15% | **Coverage Gain**: +15%

**Goals**:
- [x] Create error hierarchy with custom error classes
- [x] Build FileSystemAdapter for testable I/O operations
- [x] Set up Jest test infrastructure with mocking utilities
- [x] Extract ConfigValidator from CLI parsing logic

**Components to Create**:
1. ErrorHierarchy (errors/AppError.ts, errors/ConfigError.ts, errors/IOError.ts) - Define custom error types (~3 tests)
2. FileSystemAdapter (adapters/FileSystemAdapter.ts) - Abstract FS operations with interface (~4 tests)
3. ConfigValidator (validators/ConfigValidator.ts) - Validate required CLI args (~6 tests)
4. Test setup (jest.config.js, test/mocks/MockFileSystem.ts) - Testing infrastructure (~0 tests, infrastructure)

**Files to Create**: ~8 files  
**Files to Modify**: 1 (extract from pnpm-helper.js dependencies)  
**Estimated Tests**: ~13  
**Result**: Solid foundation with error types, testable I/O layer, and test infrastructure ready for phase 2

---

### Phase 2: Business Logic Extraction
**Duration**: 5 days | **Target Coverage**: 45% | **Coverage Gain**: +30%

**Goals**:
- [x] Extract RegistryExtractor from .npmrc parsing
- [x] Create WorkspaceDetector to handle workspace expansion
- [x] Build DependencyRemover strategy for filtering logic
- [x] Create PackageJsonRewriter orchestrator

**Components to Refactor/Create**:
1. RegistryExtractor (services/RegistryExtractor.ts) - Parse .npmrc registries (~6 tests)
2. WorkspaceDetector (services/WorkspaceDetector.ts) - Find and expand workspaces (~8 tests)
3. DependencyRemover (services/DependencyRemover.ts) - Filter & remove deps (~12 tests)
4. PackageJsonRewriter (services/PackageJsonRewriter.ts) - Orchestrate rewrites (~10 tests)

**Estimated Tests**: ~36  
**Result**: Core business logic extracted with 100% testability, no hardcoded paths, all concerns separated

---

### Phase 3: CLI & Integration Layer
**Duration**: 4 days | **Target Coverage**: 75% | **Coverage Gain**: +30%

**Goals**:
- [x] Build NpmInstaller for safe command execution
- [x] Create refactored CLI entry point with DI container
- [x] Extract duplicate yarn-lock generator logic
- [x] Wire all components together

**Components to Refactor/Create**:
1. NpmInstaller (services/NpmInstaller.ts) - Execute npm safely (~5 tests)
2. YarnLockGenerator (services/YarnLockGenerator.ts) - Extracted & consolidated (~10 tests)
3. CliApplication (cli/CliApplication.ts) - Refactored entry point (~8 tests)
4. DependencyContainer (containers/DependencyContainer.ts) - Dependency injection setup (~4 tests)

**Estimated Tests**: ~27  
**Result**: Working refactored CLI with all business logic decoupled and injectable

---

### Phase 4: Polish & Deprecation (Optional)
**Duration**: 3 days | **Target Coverage**: 100% | **Coverage Gain**: +25%

**Goals**:
- [x] Remove old bundled helper scripts (pnpm-helper.js deprecated)
- [x] Migrate yarn-lock generators to independent modules
- [x] Add integration tests for end-to-end workflows
- [x] Performance benchmarking vs original

**Components to Complete**:
1. Integration Tests (test/integration/*.test.ts) - E2E scenarios (~15 tests)
2. Performance Tests (test/performance/*.bench.ts) - Verify no regression (~5 tests)
3. Documentation update (README, migration guide) - Dev experience

**Estimated Tests**: ~20  
**Result**: 100% coverage achieved, old code deprecated, ready for production

---

## 4. Architectural Decisions

Document the major design patterns and decisions:

### Key Patterns
1. **Dependency Injection**: Constructor injection with simple DependencyContainer for wiring all services; all external dependencies (FileSystem, Logger, Config) passed in constructor
2. **Error Handling**: Custom error class hierarchy (AppError → ConfigError, IOError, ValidationError); errors propagate up with context, logged with colors (using existing chalk library)
3. **Testing Strategy**: Jest for unit tests, ts-jest for TypeScript compilation; use factory functions for mock FileSystem; sinon for spy/stub if needed; 100% coverage target
4. **Code Organization**: `src/services/` for business logic, `src/adapters/` for I/O abstractions, `src/validators/` for input validation, `src/cli/` for CLI entry, `src/errors/` for error types, `test/` mirroring structure
5. **Gradual Migration**: Phase 1-2 build new code alongside old; Phase 3 creates new CLI wrapper; Phase 4 deprecates old helpers; Use feature flags in package.json scripts to toggle between old/new during transition

### Files & Directories to Create

```
src/
├── cli/
│   ├── CliApplication.ts
│   └── index.ts
├── services/
│   ├── PackageJsonRewriter.ts
│   ├── DependencyRemover.ts
│   ├── RegistryExtractor.ts
│   ├── WorkspaceDetector.ts
│   ├── NpmInstaller.ts
│   └── YarnLockGenerator.ts
├── adapters/
│   ├── FileSystemAdapter.ts
│   └── LoggerAdapter.ts
├── validators/
│   └── ConfigValidator.ts
├── errors/
│   ├── AppError.ts
│   ├── ConfigError.ts
│   ├── IOError.ts
│   └── ValidationError.ts
├── containers/
│   └── DependencyContainer.ts
└── types/
    └── index.ts

test/
├── unit/
│   ├── services/
│   │   ├── PackageJsonRewriter.test.ts
│   │   ├── DependencyRemover.test.ts
│   │   ├── RegistryExtractor.test.ts
│   │   ├── WorkspaceDetector.test.ts
│   │   ├── NpmInstaller.test.ts
│   │   └── YarnLockGenerator.test.ts
│   ├── validators/
│   │   └── ConfigValidator.test.ts
│   ├── adapters/
│   │   └── FileSystemAdapter.test.ts
│   └── errors/
│       └── ErrorHierarchy.test.ts
├── integration/
│   ├── PackageRewriteFlow.test.ts
│   └── WorkspaceHandling.test.ts
├── mocks/
│   ├── MockFileSystem.ts
│   ├── MockLogger.ts
│   └── fixtures.ts
└── jest.setup.ts

Root additions:
├── tsconfig.json
├── jest.config.js
├── .github/workflows/refactoring-tests.yml (CI for refactor tests)
└── docs/REFACTORING_PROGRESS.md
```

---

## 5. Success Metrics

Define clear, measurable success criteria:

- [x] All 6 core services implemented as classes
- [x] 100% code coverage across all source files (Jest target)
- [x] All external dependencies (FileSystem, Logger, Config) are injectable/mockable
- [x] No duplication between yarn-lock v2/v3 generators (consolidated into one)
- [x] All errors use custom error classes from AppError hierarchy
- [x] Tests are atomic, isolated with mock FileSystem, order-independent
- [x] Existing functionality 100% preserved (feature parity with pnpm-helper.js output)
- [x] Performance same or better than original (removed webpack overhead)
- [x] Max function length < 40 LOC (broken down from 50-200 LOC originals)
- [x] CI/CD pipeline passes all tests (GitHub Actions workflow for refactoring branch)

---

## 6. Quick Wins (1-2 Days)

Low-hanging fruit to deliver early value and build momentum:

1. **Extract Error Classes**: Define AppError, ConfigError, IOError hierarchy in TypeScript (~2 hours) → Immediately improves error handling across codebase, enables typed error catching
2. **Create FileSystemAdapter Interface**: Extract FS operations behind a mockable interface (~2 hours) → Single point to inject mocks, enables 90% of test cases
3. **Setup Jest + TypeScript**: Configure jest.config.js, tsconfig.json, test infrastructure (~1.5 hours) → Unblock all unit test writing
4. **Extract ConfigValidator**: Extract CLI arg validation into standalone function (~1.5 hours) → Reusable validation logic, enables testing of argument logic

**Total Effort**: ~7 hours  
**Expected Tests**: ~15  
**Expected Coverage Gain**: +12% (errors, validators, adapters)

---

## 7. Risk Mitigation & Rollback

### Risks
| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| Breaking existing workflow functionality | Medium | High | Feature parity tests in Phase 3, parallel old/new code during transition |
| Incomplete dependency injection breaking workflow calls | Medium | High | Integration tests in Phase 4 validate all injection points; mock-based tests ensure correctness |
| Performance regression vs original bundled code | Low | Medium | Benchmark Phase 4; TypeScript transpilation overhead mitigated by removing webpack |
| Test maintenance burden | Low | Medium | Invest in fixtures and mock factories upfront; keep tests focused and readable |
| Team adoption of new structure | Low | Low | Update README with architecture guide; pair program during Phase 2 |

### Rollback Strategy
- **Granular Commits**: One service/component per commit for easy revert within phase
- **Branch Strategy**: `feature/refactor-phase-1`, `feature/refactor-phase-2`, etc.; PR-review each phase before merge to main
- **Component Isolation**: Each service independently testable; can disable individual services via CLI flag if needed
- **Feature Flags**: Keep pnpm-helper.js available; switch via script in package.json (e.g., `USE_REFACTORED_CLI=true`)
- **Full Rollback**: If phase fails integration tests, revert to main pre-refactoring and investigate in feature branch
- **Parallel Running**: Run both old and new CLI on same input, compare output during Phase 3

---

## 8. Implementation Checklist

### Pre-Refactoring
- [x] Baseline established (0 tests, 32K LOC, 3 JS files)
- [ ] Project.json and tsconfig.json configured
- [ ] Jest and ts-jest dependencies added
- [ ] Code review plan established (1 reviewer per phase PR)
- [ ] Rollback strategy documented and shared
- [ ] Dedicated branch(es) created (`feature/refactor-phase-*`)

### Per Phase
- [ ] Component interfaces/types defined and documented (TSDoc)
- [ ] Tests written first in test/ directory (3-5 tests per component)
- [ ] Component code implemented to pass tests
- [ ] Coverage threshold met for phase (Phase 1: 15%, Phase 2: 45%, Phase 3: 75%, Phase 4: 100%)
- [ ] Code review completed (checklist: types, tests, interface design)
- [ ] Integration tested against fixture inputs (provided in test/fixtures/)
- [ ] PR merged to main only after CI passes

### Post-Refactoring
- [ ] 100% coverage verified with `jest --coverage` badge
- [ ] All tests passing in CI workflow (refactoring-tests.yml)
- [ ] Performance benchmarks run (`npm run bench` vs original)
- [ ] Duplicate code eliminated (yarn-lock generators consolidated)
- [ ] README updated with architecture guide and migration notes
- [ ] Team walkthrough of new structure (30 min session)
- [ ] Old helper scripts deprecated with @deprecated JSDoc tags
- [ ] Transition period: 2 weeks for external consumers to migrate

---

## 9. Timeline & Estimates

| Phase | Start | Duration | Expected Coverage | Tests | PR Review Time |
|-------|-------|----------|-------------------|-------|---|
| **Phase 1** | 2026-12-29 | 5 days | 15% | ~13 | 1 day |
| **Phase 2** | 2027-01-05 | 5 days | 45% | ~36 | 2 days |
| **Phase 3** | 2027-01-12 | 4 days | 75% | ~27 | 2 days |
| **Phase 4** | 2027-01-19 | 3 days | 100% | ~20 | 1 day |
| **Post-Refactor** | 2027-01-26 | 2 weeks | — | — | Transition period |
| **Total** | 2026-12-29 | 17 days (dev) + 7 days (reviews) | **100%** | **~96 tests** | 6 days |

**Calendar Estimate**: 4 weeks (end of January 2027) assuming parallel review and minimal rework

---

## 10. Expected Improvements

### Code Metrics
- **LOC Eliminated**: ~1,200 (remove webpack bundle overhead, consolidate yarn-lock generators)
- **New Test Cases**: 96 (from 0 → 96)
- **New Test Suites**: 0 → 11 (errors, validators, adapters, services x5, integration x2, performance)
- **Coverage Growth**: 0% → 100% (complete coverage of refactored code)
- **Max Function Length**: 150-200 LOC → <40 LOC (broken down into single-responsibility methods)
- **Duplicate Code Instances**: 2 (yarn v2/v3 generators) → 1 (consolidated YarnLockGenerator)
- **Cyclomatic Complexity**: High (nested loops/conditions) → Low (single responsibility methods)

### Maintainability
- **Easier to test**: Mock FileSystem enables 100% unit testing without filesystem I/O
- **Better error handling**: Custom error classes catch specific errors, provide context-rich messages
- **Clearer organization**: Separation of concerns (services, adapters, validators) makes intent obvious
- **Reduced coupling**: Dependency injection removes hardcoded paths, enables easy service swapping
- **Self-documenting**: TypeScript interfaces and types serve as executable documentation
- **Faster onboarding**: New contributors understand architecture via clear separation patterns

### Developer Experience
- 15-min to understand high-level flow (services orchestration vs monolithic script)
- Tests serve as usage examples; developers know how to extend via test patterns
- Adding new filters/strategies: implement interface + write 2-3 tests
- Debugging: stack traces point to specific service responsibility, not buried in webpack bundle
- IDE support: Full IntelliSense for injected dependencies, no dynamic requires

---

## 11. Resources & References

### Documentation
- [Current README.md](README.md) - Project overview
- [This refactoring plan](REFACTORING_TEMPLATE.md) - Master plan
- docs/ARCHITECTURE.md (to be created) - Service diagram, DI patterns
- docs/TESTING_GUIDE.md (to be created) - How to write tests with mocks
- docs/MIGRATION_GUIDE.md (to be created) - How to switch from old to new CLI

### Tools & Libraries
- **Testing Framework**: Jest 29+ with ts-jest
- **Mock Library**: Jest built-in mocks + factory functions in test/mocks/
- **Code Coverage**: Jest coverage reporter (HTML + terminal output)
- **Linting/Formatting**: ESLint (if adopted), Prettier (if adopted)
- **TypeScript**: 4.9+ for strong typing and exhaustiveness checking
- **Logger**: Reuse existing chalk library for colored output

### Expected Dev Dependencies
```json
{
  "devDependencies": {
    "typescript": "^4.9.0",
    "jest": "^29.0.0",
    "ts-jest": "^29.0.0",
    "@types/jest": "^29.0.0",
    "@types/node": "^18.0.0"
  }
}
```

### Team
- **Lead/Architect**: Thomas Fahey (GitHub: @tfahey)
- **Code Reviewers**: Team members familiar with Veracode workflows
- **Stakeholders**: Veracode product team, internal CLI consumers

---

## Notes & Decisions Log

### Key Decisions Made

1. **OOP with Dependency Injection over Functional**: Chosen because mocking and testing complex workflows is significantly easier with constructor-injected dependencies than with mocked modules. Clearer interfaces also aide onboarding.

2. **TypeScript over JavaScript**: Provides type safety for complex dependency graphs, reduces runtime errors, IDE support improves refactoring safety (rename all references reliably).

3. **Jest over other test frameworks**: Built-in mocking, snapshot testing, coverage, and wide adoption in Node ecosystem. ts-jest provides seamless TypeScript integration.

4. **Consolidate yarn-lock generators**: Both v2 and v3 generators have ~90% duplicate logic. Single abstraction with version parameter reduces maintenance burden and enables future format support.

5. **Keep old code during transition**: Feature flag approach (old vs new CLI) allows gradual adoption, easy rollback, parallel verification that output matches.

6. **Phase-based delivery**: Each phase delivers incremental value (errors → business logic → integration → polish). Easier to review, debug, and roll back individual phases if needed.

### Open Questions
- [ ] Should refactored code be used in production immediately after Phase 4, or run parallel verification period?
- [ ] Should old helper files be published as separate npm package for backward compatibility?
- [ ] How should yarn-lock generators be exposed: as library, CLI, or both?
- [ ] Any performance-critical operations that need benchmarking (large monorepos)?

### Session Notes
- Project is a wrapper around Veracode scanning workflows; refactoring improves testability for internal logic without changing external contract
- Webpack bundle overhead (pnpm-helper.js is 150KB+) suggests direct TypeScript implementation will be smaller
- Key pain point: hardcoded paths make unit testing impossible; FileSystemAdapter solves this elegantly
- Team familiar with GitHub Actions but may not know DI patterns; invest in docs and pair programming during Phase 2

---

## Appendix: Analysis Checklist

Completed analysis for this project:

### Code Analysis
- [x] Identify all duplicated code blocks: `yarn-lock-file-generator-v2.js` vs `v3.js` (~90% duplicate)
- [x] Find all functions/classes >200 LOC: Yes, `pnpm-helper.js` has 180-200 LOC main() logic spread across nested loops
- [x] Count nested if/else levels (flag >5): pnpm-helper.js has 4 levels (nested forEach + if + for..of + if)
- [x] List all hardcoded imports/dependencies: 
  - File paths: `${folder}/package.json`, `${folder}/.npmrc`, `${folder}/${workspace}/${subfolder}/package.json`
  - Config values: hardcoded logic for workspace patterns (`/*`, `/**`)
- [x] Identify global state or singletons: commanderjs program (global CLI state)
- [x] Find all external API calls and their locations: 
  - fs.readFileSync, fs.readdirSync, fs.statSync, fs.accessSync, fs.writeFileSync (file I/O)
  - child_process.execSync (npm install)
  - chalk.red/green/yellow (logging)
- [x] Catalog all error handling patterns: Minimal; try/catch around execSync only, errors printed but not typed
- [x] List all input validation logic: validateRequired() callback in commander, checks for --folder only

### Test Analysis
- [x] Count total test files and test cases: 0 test files, 0 test cases
- [x] Run coverage report: N/A (no tests); 0% coverage by definition
- [x] Find tests that require real API calls: N/A
- [x] Identify tests dependent on execution order: N/A
- [x] Find tests with shared state/global setup: N/A
- [x] Check for unused test utilities: N/A

### Architecture Analysis
- [x] Map current module/file dependencies:
  - `pnpm-helper.js` → `fs`, `path`, `chalk`, `commander`, `child_process`
  - `yarn-lock-file-generator-v2.js` → (self-contained, no deps)
  - `yarn-lock-file-generator-v3.js` → (self-contained, no deps, duplicate of v2)
- [x] Identify circular dependencies: None detected
- [x] Find implicit contracts: 
  - package.json assumed to have `.workspaces` property
  - `.npmrc` assumed to have registry entries in `@scope:registry=url` format
  - Command always writes modified package.json to `${folder}/${workspace}/${subfolder}/package.json`
- [x] List all configuration methods: Commander options (--folder, --intRepoPrefix, --repoName)
- [x] Find all entry points: Single: `pnpm-helper.js` (npm run wrapper)
- [x] Document current error types and handling: Generic errors + chalk-colored console.error

