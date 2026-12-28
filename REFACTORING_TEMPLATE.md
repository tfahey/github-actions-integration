# Refactoring Initiative Template

> **How to use this template**: Copy this file to your target project and fill out each section. This provides a systematic framework for analyzing codebase health and planning a refactoring initiative. Update the sections with actual data from your project to create a concrete refactoring roadmap.

---

## Project Analysis & Refactoring Plan

**Project Name**: [Project Name]  
**Repository**: [Repo URL]  
**Start Date**: [Date]  
**Timeline**: [Duration, e.g., 4 weeks]

---

## 1. Current State Analysis

### Codebase Metrics
- **Total LOC**: [Count lines of code]
- **Number of Files**: [Count files]
- **Languages**: [List languages]
- **Current Test Coverage**: [Current %]
- **Test Files**: [Count of test files]
- **Number of Test Cases**: [Count]

### Architecture Assessment
**Current Architecture**: [e.g., Procedural, MVC, Service-based, etc.]

**Key Characteristics**:
- [ ] Mostly functions/exports
- [ ] Some classes, mostly procedural
- [ ] Class-based but tightly coupled
- [ ] Service layer exists
- [ ] Clear separation of concerns
- [ ] Other: [describe]

### Code Quality Issues (Prioritized)

Document the top problems preventing testability and maintainability:

| Issue | Type | LOC | Impact | Priority |
|-------|------|-----|--------|----------|
| [Description] | [Duplication/Coupling/Complexity/Other] | [~LOC] | [High/Med/Low] | [1-5] |
| | | | | |
| | | | | |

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
| [Service/Module] | [%] | [Reason: external API, global state, etc.] | [~N] |
| | | | |

---

## 2. Target State Vision

### Refactored Architecture
**Target Architecture**: [e.g., OOP with Dependency Injection, Clean Architecture, etc.]

**Key Improvements**:
- [ ] All major logic in classes
- [ ] Constructor-based dependency injection
- [ ] No hardcoded imports in business logic
- [ ] Clear error hierarchy (custom error types)
- [ ] Strategic patterns where applicable (Factory, Strategy, etc.)
- [ ] 100% test coverage
- [ ] Minimal duplication

### New Components Needed

| Component | Type | Purpose | Estimated Tests | Priority |
|-----------|------|---------|-----------------|----------|
| [Class Name] | [Client/Service/Filter/Validator/Error/etc.] | [Brief purpose] | [~N] | [1-5] |
| | | | | |

---

## 3. Refactoring Phases

> **Template**: Each phase should take 3-7 days and deliver measurable coverage gains and functional improvements.

### Phase 1: Foundation & Core Infrastructure
**Duration**: [Days] | **Target Coverage**: [%] | **Coverage Gain**: [+%]

**Goals**:
- [ ] [Goal 1 - e.g., Eliminate API client duplication]
- [ ] [Goal 2 - e.g., Create error hierarchy]
- [ ] [Goal 3 - e.g., Build test infrastructure]

**Components to Create**:
1. [Component Name] - [Purpose] (~[N] tests)
2. [Component Name] - [Purpose] (~[N] tests)
3. [Component Name] - [Purpose] (~[N] tests)

**Files to Create**: [~N files]  
**Files to Modify**: [~N files]  
**Estimated Tests**: [~N]  
**Result**: [Description of outcome]

---

### Phase 2: [Phase Name]
**Duration**: [Days] | **Target Coverage**: [%] | **Coverage Gain**: [+%]

**Goals**:
- [ ] [Goal 1]
- [ ] [Goal 2]

**Components to Refactor/Create**:
1. [Component] - (~[N] tests)
2. [Component] - (~[N] tests)

**Estimated Tests**: [~N]  
**Result**: [Description of outcome]

---

### Phase 3: [Phase Name]
**Duration**: [Days] | **Target Coverage**: [%] | **Coverage Gain**: [+%]

**Goals**:
- [ ] [Goal 1]
- [ ] [Goal 2]

**Components to Refactor/Create**:
1. [Component] - (~[N] tests)
2. [Component] - (~[N] tests)

**Estimated Tests**: [~N]  
**Result**: [Description of outcome]

---

### Phase 4: [Phase Name] (Optional)
**Duration**: [Days] | **Target Coverage**: [%] | **Coverage Gain**: [+%]

**Goals**:
- [ ] [Goal 1]
- [ ] [Goal 2]

**Components to Refactor/Create**:
1. [Component] - (~[N] tests)

**Estimated Tests**: [~N]  
**Result**: [Description of outcome]

---

## 4. Architectural Decisions

Document the major design patterns and decisions:

### Key Patterns
1. **Dependency Injection**: [How will DI be implemented? Constructor injection, service locator, container, etc.]
2. **Error Handling**: [Custom error types? Error hierarchy? How will errors propagate?]
3. **Testing Strategy**: [Unit test framework? Mock library? Test doubles?]
4. **Code Organization**: [src/ structure after refactoring]
5. **Gradual Migration**: [How will old and new code coexist? Feature flags? Wrapper functions?]

### Files & Directories to Create

```
[src/]
├── [subdirectory]/
│   ├── [Class].ts
│   └── [Class].ts
├── [subdirectory]/
│   ├── [Class].ts
│   └── [Class].ts
└── [subdirectory]/
    └── [Class].ts

[test/]
├── unit/
│   ├── [subdirectory]/
│   │   ├── [Class].test.ts
│   │   └── [Class].test.ts
│   └── mocks/
│       └── [MockFactory].ts
└── fixtures/
    └── [fixture].ts
```

---

## 5. Success Metrics

Define clear, measurable success criteria:

- [ ] All [X] services implemented as classes
- [ ] 100% code coverage across all source files
- [ ] All external dependencies are injectable/mockable
- [ ] No duplication of [specific duplicated pattern]
- [ ] All errors use custom error classes
- [ ] Tests are atomic and order-independent
- [ ] Existing functionality 100% preserved
- [ ] Performance same or better than original
- [ ] Codebase complexity reduced (e.g., max function length < 50 LOC)
- [ ] CI/CD pipeline passes all tests consistently

---

## 6. Quick Wins (1-2 Days)

Low-hanging fruit to deliver early value and build momentum:

1. **[Quick Win 1]**: [Description] (~[time])
2. **[Quick Win 2]**: [Description] (~[time])
3. **[Quick Win 3]**: [Description] (~[time])

**Total Effort**: [~hours]  
**Expected Tests**: [~N]  
**Expected Coverage Gain**: [+%]

---

## 7. Risk Mitigation & Rollback

### Risks
| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| [Risk description] | [High/Med/Low] | [High/Med/Low] | [How to prevent] |
| | | | |

### Rollback Strategy
- **Granular Commits**: One logical change per commit for easy revert
- **Branch per Phase**: Each phase in separate branch/PR, reviewable independently
- **Component Isolation**: Can revert individual services without affecting others
- **Full Rollback**: `git revert` to pre-refactoring commit
- **Gradual Cutover**: Keep old code during transition, switch via feature flags or wrapper functions

---

## 8. Implementation Checklist

### Pre-Refactoring
- [ ] All current tests passing
- [ ] Current coverage baseline recorded
- [ ] Code review plan established
- [ ] Rollback strategy communicated to team
- [ ] Dedicated branch for refactoring work

### Per Phase
- [ ] Components designed and documented
- [ ] Tests written first (or in parallel)
- [ ] Code implemented
- [ ] Coverage threshold met for phase
- [ ] Code review completed
- [ ] Integration tested
- [ ] PR merged

### Post-Refactoring
- [ ] 100% coverage verified
- [ ] All tests passing in CI
- [ ] Performance benchmarks run
- [ ] Duplicate code eliminated
- [ ] Documentation updated
- [ ] Team trained on new architecture
- [ ] Old code removed or deprecated

---

## 9. Timeline & Estimates

| Phase | Start | Duration | Expected Coverage | Tests |
|-------|-------|----------|-------------------|-------|
| Phase 1 | [Date] | [Days] | [%] | [~N] |
| Phase 2 | [Date] | [Days] | [%] | [~N] |
| Phase 3 | [Date] | [Days] | [%] | [~N] |
| Phase 4 | [Date] | [Days] | [%] | [~N] |
| **Total** | | [Total Days] | **100%** | **[~Total]** |

---

## 10. Expected Improvements

### Code Metrics
- **LOC Eliminated**: ~[N] through deduplication
- **New Test Cases**: ~[N]
- **New Test Suites**: [Before] → [After]
- **Coverage Growth**: [Before]% → [After]%
- **Max Function Length**: [Before] LOC → [After] LOC
- **Duplicate Code Instances**: [Before] → [After]

### Maintainability
- Easier to test new features
- Better error handling with custom types
- Clearer code organization
- Reduced coupling, easier to refactor later
- Self-documenting through type safety

### Developer Experience
- [Benefit 1]
- [Benefit 2]
- [Benefit 3]

---

## 11. Resources & References

### Documentation
- [Link to current architecture analysis]
- [Link to class design specs]
- [Link to testing strategy]
- [Link to migration guide]

### Tools & Libraries
- **Testing Framework**: [e.g., Jest, Mocha, etc.]
- **Mock Library**: [e.g., Sinon, Jest mocks, etc.]
- **Code Coverage**: [e.g., Istanbul, etc.]
- **Linting/Formatting**: [e.g., ESLint, Prettier, etc.]

### Team
- **Lead**: [Name]
- **Code Reviewers**: [Names]
- **Stakeholders**: [Names]

---

## Notes & Decisions Log

### Key Decisions Made
- [Decision 1]: [Rationale]
- [Decision 2]: [Rationale]

### Open Questions
- [ ] [Question 1]
- [ ] [Question 2]

### Session Notes
[Track learnings and adjustments as you proceed]

---

## Appendix: Analysis Checklist

Use this checklist when initially analyzing a project:

### Code Analysis
- [ ] Identify all duplicated code blocks (use tool or manual review)
- [ ] Find all functions/classes >200 LOC
- [ ] Count nested if/else levels (flag >5)
- [ ] List all hardcoded imports/dependencies
- [ ] Identify global state or singletons
- [ ] Find all external API calls and their locations
- [ ] Catalog all error handling patterns
- [ ] List all input validation logic

### Test Analysis
- [ ] Count total test files and test cases
- [ ] Run coverage report, identify gaps
- [ ] Find tests that require real API calls
- [ ] Identify tests dependent on execution order
- [ ] Find tests with shared state/global setup
- [ ] Check for unused test utilities

### Architecture Analysis
- [ ] Map current module/file dependencies
- [ ] Identify circular dependencies
- [ ] Find implicit contracts (undocumented expected behavior)
- [ ] List all configuration methods
- [ ] Find all entry points
- [ ] Document current error types and handling
