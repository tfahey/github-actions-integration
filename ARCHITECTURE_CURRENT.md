# Current Architecture Documentation

This document describes the current architecture of the Veracode GitHub Workflow Integration project, including system design, data flow, dependency relationships, and known issues.

## Table of Contents
1. [Overview](#overview)
2. [System Architecture](#system-architecture)
3. [Data Flow](#data-flow)
4. [Dependency Graph](#dependency-graph)
5. [Component Details](#component-details)
6. [Current Issues](#current-issues)
7. [Why Refactoring is Recommended](#why-refactoring-is-recommended)

---

## Overview

The Veracode GitHub Workflow Integration is a collection of helper scripts that process monorepo workspaces, clean up dependencies, and generate lock files. The system processes Node.js monorepos (using pnpm/yarn workspaces) to:

1. Remove internal/workspace dependencies from `package.json` files
2. Detect and iterate over workspace structures
3. Generate yarn lock files (v2 and v3 formats)
4. Install dependencies cleanly via npm

**Key Statistics:**
- **Total LOC**: ~32,487 lines
- **Files**: 3 main JavaScript files (all webpack bundles)
  - `pnpm-helper.js` (3,802 LOC) - Main orchestrator
  - `yarn-lock-file-generator-v2.js` (14,190 LOC) - Lock file generator for v2
  - `yarn-lock-file-generator-v3.js` (14,495 LOC) - Lock file generator for v3
- **Languages**: JavaScript (bundled with webpack)
- **Test Coverage**: 0%
- **Dependencies**: 25+ GitHub Actions workflows

---

## System Architecture

### High-Level Architecture Diagram

```mermaid
graph TB
    subgraph CLI["CLI Entry Point"]
        A["pnpm-helper.js<br/>(Webpack Bundle)"]
    end
    
    subgraph External["External Dependencies"]
        E1["fs<br/>(Node.js)"]
        E2["path<br/>(Node.js)"]
        E3["chalk<br/>(Logging)"]
        E4["commander<br/>(CLI)"]
        E5["child_process<br/>(exec)"]
    end
    
    subgraph Internal["Internal Functions"]
        F1["CLI Parser"]
        F2["Registry Extractor"]
        F3["Workspace Detector"]
        F4["Package Rewriter"]
        F5["Dependency Remover"]
        F6["npm Installer"]
    end
    
    subgraph Generators["Lock File Generators"]
        G1["yarn-lock-file-generator-v2.js"]
        G2["yarn-lock-file-generator-v3.js"]
    end
    
    subgraph Input["Input Sources"]
        I1["package.json"]
        I2[".npmrc"]
        I3["Monorepo Structure"]
    end
    
    subgraph Output["Output Artifacts"]
        O1["Modified package.json<br/>files"]
        O2["yarn.lock files"]
        O3["Console logs"]
    end
    
    A --> F1
    F1 --> F2
    F2 --> F3
    F3 --> F4
    F4 --> F5
    F5 --> F6
    F6 --> G1
    F6 --> G2
    
    A --> E1
    A --> E2
    A --> E3
    A --> E4
    A --> E5
    
    I1 --> F1
    I2 --> F2
    I3 --> F3
    
    F4 --> O1
    F5 --> O1
    G1 --> O2
    G2 --> O2
    E3 --> O3
    
    style A fill:#ff6b6b
    style CLI fill:#ffe066
    style External fill:#94d82d
    style Internal fill:#4dabf7
    style Generators fill:#a78bfa
    style Input fill:#ffa94d
    style Output fill:#74c0fc
```

### Component Architecture (Monolithic)

```mermaid
graph LR
    subgraph pnpm["pnpm-helper.js (Monolithic Bundle)"]
        direction TB
        
        subgraph parse["CLI Parsing"]
            P1["Commander setup<br/>--folder"]
            P2["--intRepoPrefix<br/>--repoName"]
        end
        
        subgraph logic["Business Logic<br/>(All Mixed)"]
            L1["Registry parsing<br/>from .npmrc"]
            L2["Workspace detection<br/>from package.json"]
            L3["Subfolder iteration<br/>via fs.readdirSync"]
            L4["Dependency filtering<br/>workspace: prefix"]
            L5["Registry prefix<br/>filtering"]
            L6["Repo self-reference<br/>filtering"]
            L7["package.json<br/>rewriting"]
        end
        
        subgraph io["File I/O & Execution"]
            IO1["fs.readFileSync<br/>fs.writeFileSync"]
            IO2["fs.readdirSync<br/>fs.statSync"]
            IO3["require() dynamic<br/>for package.json"]
            IO4["execSync<br/>npm install"]
        end
        
        subgraph logging["Logging & Output"]
            LOG1["chalk.green()"]
            LOG2["chalk.yellow()"]
            LOG3["chalk.red()"]
            LOG4["console.error()"]
        end
        
        P1 --> L1
        P2 --> L2
        L1 --> L4
        L2 --> L3
        L3 --> L4
        L4 --> L5
        L5 --> L6
        L6 --> L7
        
        L1 --> IO1
        L2 --> IO2
        L3 --> IO2
        L7 --> IO1
        L7 --> IO3
        L7 --> IO4
        
        L1 --> LOG1
        L4 --> LOG2
        IO4 --> LOG3
        L1 --> LOG4
    end
    
    subgraph yarnv2["yarn-lock-file-generator-v2.js<br/>(14,190 LOC Bundle)"]
        Y2["Self-contained<br/>v2 format logic"]
    end
    
    subgraph yarnv3["yarn-lock-file-generator-v3.js<br/>(14,495 LOC Bundle)"]
        Y3["Self-contained<br/>v3 format logic<br/>~90% duplication"]
    end
    
    pnpm --> yarnv2
    pnpm --> yarnv3
    
    style pnpm fill:#ff6b6b
    style parse fill:#ffa94d
    style logic fill:#ff922b
    style io fill:#fd7e14
    style logging fill:#fcbf49
    style yarnv2 fill:#a78bfa
    style yarnv3 fill:#a78bfa
```

---

## Data Flow

### End-to-End Data Flow Diagram

```mermaid
sequenceDiagram
    participant CLI as CLI User
    participant Helper as pnpm-helper.js
    participant FS as File System
    participant npm as npm/execSync
    participant YarnGen as Yarn Lock Gen
    
    CLI ->> Helper: npm run <args>
    Helper ->> Helper: Parse CLI args<br/>(--folder, --intRepoPrefix, --repoName)
    
    Helper ->> FS: Read package.json
    FS -->> Helper: workspaces definition
    Helper ->> FS: Log workspaces
    
    Helper ->> FS: Read .npmrc
    FS -->> Helper: registry entries or null
    Helper ->> Helper: Extract @scope:registry<br/>entries
    
    loop For each workspace
        Helper ->> FS: fs.readdirSync()<br/>to find subfolders
        FS -->> Helper: Array of folders
        
        loop For each subfolder
            Helper ->> FS: Check if<br/>package.json exists
            
            alt If exists
                Helper ->> FS: require()<br/>package.json
                FS -->> Helper: Parsed package.json
                
                Helper ->> Helper: Filter dependencies:<br/>1. Remove workspace: refs<br/>2. Remove @internal/*<br/>3. Remove self-references
                
                Helper ->> Helper: Rewrite in-memory<br/>package.json
                
                Helper ->> FS: fs.writeFileSync()<br/>updated package.json
                FS -->> Helper: Written
                
                Helper ->> npm: execSync<br/>npm install --package-lock-only
                npm -->> Helper: Lock file created
                
                Helper ->> YarnGen: Generate yarn.lock
                YarnGen -->> Helper: yarn.lock content
                
                Helper ->> FS: Write yarn.lock
                FS -->> Helper: Written
            end
        end
    end
    
    Helper ->> CLI: Exit with status
```

### Data Structure Transformations

```
Input: CLI Arguments
  --folder: "/path/to/monorepo"
  --intRepoPrefix: "@company/internal"
  --repoName: "my-repo"
  ↓
Registry Map
  Map<string> {
    "@company": "https://nexus.company.com/repo"
    "@internal": "https://nexus.company.com/internal"
  }
  ↓
Workspace List
  Array<string> {
    "packages/*",
    "apps/main",
    "tools/**"
  }
  ↓
Expanded Workspaces
  Array<{path, subfolders}> {
    {path: "packages", subfolders: ["auth", "api", "ui"]},
    {path: "apps", subfolders: ["main"]},
    ...
  }
  ↓
Package.json (original)
  {
    dependencies: {
      "workspace:*": "0.0.0",
      "@company/internal-lib": "1.0.0",
      "my-repo": "2.0.0"
    }
  }
  ↓
Package.json (filtered)
  {
    dependencies: {}  // All removed!
  }
  ↓
Output: Written file + npm install + yarn.lock
```

---

## Dependency Graph

### Module Dependency Graph

```mermaid
graph TB
    subgraph stdlib["Node.js Standard Library"]
        FS["fs"]
        Path["path"]
        CP["child_process"]
        Events["events"]
    end
    
    subgraph vendors["External NPM Packages"]
        Chalk["chalk<br/>(colored logging)"]
        Commander["commander<br/>(CLI parsing)"]
        ColorConvert["color-convert<br/>(chalk dependency)"]
        ANSI["ansi-styles<br/>(chalk dependency)"]
    end
    
    subgraph app["Application Code<br/>(All in pnpm-helper.js)"]
        Main["Main Script<br/>Global Scope"]
        RegexParser["Regex Registry<br/>Parser"]
        FSWrapper["fs.readFileSync<br/>fs.writeFileSync<br/>fs.readdirSync"]
        DynRequire["Dynamic require()<br/>for package.json"]
        ExecSync["execSync<br/>for npm install"]
        ChalkCalls["chalk.red/green/yellow<br/>logging"]
    end
    
    subgraph gens["Standalone Generators<br/>(NOT imported, called separately)"]
        V2["yarn-lock-file-<br/>generator-v2.js"]
        V3["yarn-lock-file-<br/>generator-v3.js"]
    end
    
    Main --> FS
    Main --> Path
    Main --> CP
    Main --> Chalk
    Main --> Commander
    
    RegexParser --> Main
    FSWrapper --> FS
    FSWrapper --> Main
    DynRequire --> Main
    ExecSync --> CP
    ExecSync --> Main
    ChalkCalls --> Chalk
    ChalkCalls --> Main
    
    Chalk --> ColorConvert
    Chalk --> ANSI
    Commander --> Events
    
    Main -.->|not imported| V2
    Main -.->|not imported| V3
    
    style Main fill:#ff6b6b
    style stdlib fill:#94d82d
    style vendors fill:#4dabf7
    style app fill:#ffe066
    style gens fill:#fcc419
```

### Hardcoded Dependencies (Pain Points)

```mermaid
graph LR
    subgraph hardcoded["Hardcoded in pnpm-helper.js"]
        H1["Folder paths<br/>interpolated<br/>with variables"]
        H2["CLI options<br/>commander.folder"]
        H3["package.json<br/>location"]
        H4[".npmrc<br/>location"]
        H5["Workspace<br/>patterns"]
        H6["Dependency<br/>filtering logic"]
    end
    
    subgraph impact["Impact"]
        I1["Cannot test<br/>without real FS"]
        I2["Cannot mock<br/>dependencies"]
        I3["Cannot inject<br/>config"]
        I4["All logic<br/>coupled to paths"]
        I5["Reuse requires<br/>copy-paste"]
    end
    
    H1 --> I1
    H2 --> I3
    H3 --> I1
    H4 --> I1
    H5 --> I4
    H6 --> I5
    
    style hardcoded fill:#ff6b6b
    style impact fill:#fa5252
```

---

## Component Details

### 1. pnpm-helper.js (3,802 LOC)

**Purpose**: Main orchestrator for workspace dependency cleanup

**Entry Points**:
- CLI arguments via commander.js
- Requires CLI invocation with `--folder`, `--intRepoPrefix`, `--repoName`

**Key Functions** (all in global scope, not modularized):
1. **CLI Parsing**
   - Parse commander options
   - Validate required `--folder` argument
   - Fallback to help if validation fails

2. **Registry Detection**
   - Read `.npmrc` file (if exists)
   - Extract `@scope:registry=url` patterns via regex
   - Build in-memory registry map

3. **Workspace Expansion**
   - Read `package.json` and extract `.workspaces`
   - Handle both array and object formats
   - Expand `packages/*` patterns via `fs.readdirSync()`

4. **Package.json Processing** (per workspace/subfolder)
   - Load package.json via `require()`
   - Remove dependencies with `workspace:` prefix
   - Remove dependencies matching `--intRepoPrefix`
   - Remove dependencies matching `--repoName`
   - Write modified package.json back to disk
   - Execute `npm install --package-lock-only`

5. **Output**
   - Colored console logging via chalk
   - Modified package.json files written to disk
   - Triggers yarn lock file generation

**Issues**:
- All logic in global scope (no modularization)
- Heavy coupling to file system
- No error handling (try/catch only around execSync)
- No dependency injection
- Mixed concerns (CLI, file I/O, business logic, logging)

---

### 2. yarn-lock-file-generator-v2.js (14,190 LOC)

**Purpose**: Standalone utility to generate yarn v2 lock files

**Entry**: Called from pnpm-helper.js via child process or direct execution

**Architecture**: Self-contained webpack bundle with ~90% duplicate logic compared to v3

**Issues**:
- Monolithic bundled code
- No extraction into reusable library
- Duplicates v3 generator functionality

---

### 3. yarn-lock-file-generator-v3.js (14,495 LOC)

**Purpose**: Standalone utility to generate yarn v3 lock files

**Entry**: Called from pnpm-helper.js via child process or direct execution

**Architecture**: Self-contained webpack bundle with ~90% duplicate logic compared to v2

**Issues**:
- Monolithic bundled code
- Duplication with v2 (should be one abstraction with version parameter)
- Cannot be imported/reused as library

---

## Current Issues

### 🔴 Critical Issues

#### 1. **No Tests (0% Coverage)**
- **Impact**: High
- **Description**: Zero unit tests exist for any component. All logic is untested.
- **Consequence**: Cannot safely refactor, cannot catch regressions, no confidence in changes
- **Example**: If dependency filtering regex breaks, it goes to production undetected

#### 2. **Hardcoded File Paths & Dependencies**
- **Impact**: High
- **Description**: All paths are string-interpolated, no dependency injection
- **Code Example**:
  ```javascript
  const workspaces = require(commander.folder + '/package.json').workspaces;
  // Later...
  fs.readFileSync(`${commander.folder}/.npmrc`, 'utf8');
  fs.writeFileSync(commander.folder + '/' + myWorkspace + '/' + subfolder + '/package.json', ...)
  ```
- **Consequence**: Impossible to unit test without actual file system; cannot mock external dependencies
- **Impact on refactoring**: This is the #1 blocker for introducing tests

#### 3. **Monolithic Webpack Bundle**
- **Impact**: High
- **Description**: All code is bundled with webpack, all dependencies embedded
- **Size**: ~92 KB bundled files (pnpm-helper.js + yarn generators)
- **Consequence**: 
  - Cannot read source code to understand logic
  - Cannot extract reusable components
  - Cannot use IDE tooling effectively (inspect types, go-to-definition)
  - Difficult to maintain and debug

#### 4. **No Error Handling or Type Safety**
- **Impact**: High
- **Description**: No custom error types; errors are generic. No TypeScript.
- **Code Example**:
  ```javascript
  } catch (err) {
    console.error(chalk.red(`Error running npm install: ${err.message}`));
  }
  ```
- **Consequence**: Stack traces are unhelpful; cannot distinguish error types (file not found vs permission denied vs npm failure)

---

### 🟠 Major Issues

#### 5. **Mixed Concerns in Single File**
- **Impact**: Medium
- **Description**: CLI parsing, file I/O, business logic, logging all in one global scope
- **Code Example**: 180+ lines of nested forEach loops, all manipulating package.json
- **Consequence**: Difficult to understand, hard to test individual pieces, cannot reuse logic

#### 6. **Duplicated Yarn Lock Generators**
- **Impact**: Medium
- **Description**: yarn-lock-file-generator-v2.js and v3.js are ~90% identical
- **LOC Impact**: 28,685 LOC instead of ~14,500 if consolidated
- **Consequence**: Changes to one must be made to both; maintenance burden doubles

#### 7. **No Dependency Injection**
- **Impact**: Medium
- **Description**: Global state via commander, hardcoded require() calls, no abstraction layers
- **Consequence**: Cannot test with different configurations, cannot swap implementations

#### 8. **Implicit Contracts & Undocumented Behavior**
- **Impact**: Medium
- **Description**: Expected folder structures, package.json format, .npmrc syntax are not validated or documented
- **Code Example**: 
  ```javascript
  const workspaces = require(commander.folder + '/package.json').workspaces;
  // What if .workspaces is null? What if it's nested under .workspaces.packages?
  ```
- **Consequence**: Silent failures, cryptic errors, no early validation

---

### 🟡 Minor Issues

#### 9. **No Logging Infrastructure**
- **Impact**: Low
- **Description**: All logging uses chalk directly; no abstraction for levels (info/warn/error)
- **Consequence**: Cannot redirect logs, cannot filter by level, cannot test logging

#### 10. **Large Functions with Deep Nesting**
- **Impact**: Low
- **Description**: Main logic has 4-level nested loops, 150+ LOC per function
- **Consequence**: Cognitive load, difficult to test individual branches

#### 11. **No Configuration Validation**
- **Impact**: Low
- **Description**: CLI arguments are parsed but not deeply validated
- **Consequence**: Users can pass invalid `--intRepoPrefix`, it silently does nothing

---

## Why Refactoring is Recommended

### 1. **Enable Testing** ⭐⭐⭐⭐⭐
**Current State**: 0% test coverage, completely untestable
**After Refactoring**: 100% coverage, all code units independently testable

**Benefit**: 
- Catch bugs before production
- Safely refactor in the future
- Confidence in changes
- Automatic regression detection

---

### 2. **Improve Maintainability** ⭐⭐⭐⭐⭐
**Current State**: Monolithic bundle, all logic mixed, hardcoded paths
**After Refactoring**: Separated concerns, clear services, type-safe interfaces

**Benefit**:
- Easier to understand new logic
- Faster onboarding for new team members
- Clear boundaries between components
- Easy to find where to make changes

---

### 3. **Reduce Code Duplication** ⭐⭐⭐⭐
**Current State**: yarn v2 & v3 generators are 90% duplicate (~14,185 LOC wasted)
**After Refactoring**: Single YarnLockGenerator with version parameter

**Benefit**:
- Smaller codebase (~50% reduction in bundled code)
- Single source of truth for logic
- Bug fixes apply to both versions automatically

---

### 4. **Enable Safe Refactoring** ⭐⭐⭐⭐
**Current State**: Cannot refactor without breaking things; no way to verify correctness
**After Refactoring**: Tests verify behavior; can refactor with confidence

**Example Refactoring Opportunity**:
- Extract PackageJsonRewriter service
- Extract DependencyRemover strategy
- Extract RegistryParser service
- Each can be refactored independently with tests

---

### 5. **Improve Error Handling** ⭐⭐⭐
**Current State**: Generic errors, no context, unhelpful stack traces
**After Refactoring**: Custom error types (ConfigError, IOError, ParseError), context-rich messages

**Benefit**:
- Easier to debug issues
- Better error messages for users
- Can handle different error types differently

---

### 6. **Enable Reusability** ⭐⭐⭐
**Current State**: All logic is in bundle; cannot import/use individually
**After Refactoring**: Can publish individual services as npm packages or consume internally

**Opportunities**:
- YarnLockGenerator as library
- DependencyRemover as strategy
- RegistryParser as utility

---

### 7. **Reduce Webpack Bundle Overhead** ⭐⭐⭐
**Current State**: Webpack bundle overhead adds ~20-30% to file sizes
**After Refactoring**: Direct TypeScript compilation, no webpack

**Benefit**:
- Faster startup time
- Smaller distribution size
- Easier to debug (source maps work correctly)
- IDE support (TypeScript features)

---

### 8. **Improve Type Safety** ⭐⭐
**Current State**: JavaScript only, no types, IDE cannot help
**After Refactoring**: TypeScript with strict types, full IDE support

**Benefit**:
- Catch type errors at compile time
- Self-documenting through interfaces
- Autocompletion in IDE

---

## Comparison: Before vs. After

| Dimension | Before | After |
|-----------|--------|-------|
| **Test Coverage** | 0% | 100% |
| **Source LOC** | 32,487 (bundled) | ~15,000 (TypeScript) |
| **Testability** | Impossible | 100% |
| **Maintainability** | Low (monolithic) | High (separated) |
| **Duplication** | 90% (v2/v3) | 0% (consolidated) |
| **Error Handling** | Generic/None | Typed/Contextual |
| **Type Safety** | None (JS) | Full (TS) |
| **Dev Experience** | Poor | Excellent |
| **Debugging** | Hard | Easy |
| **Onboarding** | Steep | Gentle |
| **Extension** | Copy-paste | Via interfaces |

---

## Risk Assessment

### Risks of NOT Refactoring

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|-----------|
| Unable to safely add features | High | High | None - blocked |
| Bugs escape to production | High | High | None - untested |
| Maintenance burden grows | Medium | Medium | Manual reviews (expensive) |
| Duplicate code diverges | Medium | Medium | None - manual sync |
| New team members struggle | Medium | Low | Documentation (expensive) |

### Risks of Refactoring

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|-----------|
| Breaking existing behavior | Medium | High | Integration tests in Phase 4 |
| Performance regression | Low | Medium | Benchmarks in Phase 4 |
| Incomplete dependency injection | Medium | High | Full test coverage validates |
| Team adoption of new structure | Low | Low | Documentation + pair programming |

**Verdict**: Benefits far outweigh risks. Refactoring enables the ability to add features safely; without it, the codebase becomes increasingly difficult to maintain.

---

## Recommended Next Steps

1. **Review this architecture document** with the team
2. **Approve the REFACTORING_PLAN.md** (created from template analysis)
3. **Start Phase 1: Foundation & Core Infrastructure**
   - Set up TypeScript, Jest, tsconfig.json
   - Create error hierarchy
   - Build FileSystemAdapter abstraction
   - ~5 days effort
4. **Execute Phases 2-4** following the detailed plan
5. **Monitor** test coverage and complexity metrics throughout

See [REFACTORING_PLAN.md](REFACTORING_PLAN.md) for the complete roadmap.
