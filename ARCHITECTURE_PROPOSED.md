# Proposed Architecture Documentation

This document describes the target architecture for the refactored Veracode GitHub Workflow Integration project, including the design patterns, service structure, dependency injection approach, and testing architecture.

## Table of Contents
1. [Vision](#vision)
2. [High-Level Architecture](#high-level-architecture)
3. [Service Architecture](#service-architecture)
4. [Dependency Injection Pattern](#dependency-injection-pattern)
5. [Error Hierarchy](#error-hierarchy)
6. [Data Flow](#data-flow)
7. [File Structure](#file-structure)
8. [Testing Architecture](#testing-architecture)
9. [Component Interactions](#component-interactions)
10. [Implementation Phases](#implementation-phases)

---

## Vision

Transform from a **monolithic, untestable webpack bundle** to a **modular, testable, type-safe service architecture** using:
- **TypeScript** for type safety and IDE support
- **Object-Oriented Design** with clear responsibilities
- **Dependency Injection** for testability and flexibility
- **Strategy Pattern** for filtering logic
- **Factory Pattern** for workspace operations
- **100% Test Coverage** with mocks

**Key Principles**:
- ✅ Single Responsibility Principle (SRP) - Each service has one reason to change
- ✅ Open/Closed Principle (OCP) - Open for extension via strategies, closed for modification
- ✅ Dependency Inversion (DIP) - Depend on abstractions, not concrete implementations
- ✅ Testability First - All external dependencies injectable
- ✅ Clear Separation of Concerns - CLI, business logic, I/O, logging isolated

---

## High-Level Architecture

### Proposed Layered Architecture

```mermaid
graph TB
    subgraph CLI["CLI Layer"]
        A["CliApplication<br/>(Entry Point)"]
        P["Program<br/>Commander"]
    end
    
    subgraph DI["Dependency Injection Layer"]
        C["DependencyContainer<br/>(Wiring)"]
    end
    
    subgraph Orchestration["Orchestration Layer"]
        O["Orchestrator<br/>(Flow Control)"]
    end
    
    subgraph Services["Service Layer<br/>(Business Logic)"]
        S1["ConfigValidator<br/>(Input validation)"]
        S2["RegistryExtractor<br/>(Parse .npmrc)"]
        S3["WorkspaceDetector<br/>(Find workspaces)"]
        S4["PackageJsonRewriter<br/>(Coordinate rewrites)"]
        S5["DependencyRemover<br/>(Filter logic)"]
        S6["NpmInstaller<br/>(Execute npm)"]
        S7["YarnLockGenerator<br/>(Generate lock)"]
    end
    
    subgraph Adapters["Adapter Layer<br/>(External I/O)"]
        AD1["FileSystemAdapter<br/>(Mockable FS)"]
        AD2["LoggerAdapter<br/>(Colored output)"]
        AD3["ProcessAdapter<br/>(execSync wrapper)"]
    end
    
    subgraph Errors["Error Layer"]
        E1["AppError<br/>(Base)"]
        E2["ConfigError"]
        E3["IOError"]
        E4["ValidationError"]
    end
    
    A --> P
    P --> C
    C --> DI
    
    C --> O
    O --> S1
    O --> S2
    O --> S3
    O --> S4
    O --> S5
    O --> S6
    O --> S7
    
    S1 -.-> E2
    S2 -.-> E3
    S3 -.-> E3
    S4 -.-> E1
    S5 -.-> E4
    S6 -.-> E3
    
    S2 --> AD1
    S3 --> AD1
    S4 --> AD1
    S6 --> AD3
    
    S1 --> AD2
    S4 --> AD2
    S6 --> AD2
    
    style CLI fill:#ff6b6b
    style DI fill:#ffe066
    style Orchestration fill:#74c0fc
    style Services fill:#4dabf7
    style Adapters fill:#94d82d
    style Errors fill:#fa5252
```

### Modular Component Structure

```mermaid
graph TB
    subgraph app["Application Boundary"]
        subgraph cli["CLI Package<br/>src/cli"]
            CLI["CliApplication.ts"]
            Index["index.ts"]
        end
        
        subgraph services["Services Package<br/>src/services"]
            S1["ConfigValidator.ts"]
            S2["RegistryExtractor.ts"]
            S3["WorkspaceDetector.ts"]
            S4["PackageJsonRewriter.ts"]
            S5["DependencyRemover.ts"]
            S6["NpmInstaller.ts"]
            S7["YarnLockGenerator.ts"]
        end
        
        subgraph adapters["Adapters Package<br/>src/adapters"]
            A1["FileSystemAdapter.ts<br/>(interface + impl)"]
            A2["LoggerAdapter.ts"]
            A3["ProcessAdapter.ts"]
        end
        
        subgraph validators["Validators Package<br/>src/validators"]
            V1["ConfigValidator.ts"]
        end
        
        subgraph errors["Errors Package<br/>src/errors"]
            E0["AppError.ts"]
            E1["ConfigError.ts"]
            E2["IOError.ts"]
            E3["ValidationError.ts"]
        end
        
        subgraph container["Container Package<br/>src/containers"]
            DI["DependencyContainer.ts<br/>(Wiring)"]
        end
        
        subgraph types["Types Package<br/>src/types"]
            T1["index.ts<br/>(Interfaces)"]
        end
    end
    
    subgraph test["Test Boundary"]
        subgraph mocks["Mocks<br/>test/mocks"]
            M1["MockFileSystem.ts"]
            M2["MockLogger.ts"]
            M3["fixtures.ts"]
        end
        
        subgraph unit["Unit Tests<br/>test/unit"]
            U1["services/**/*.test.ts"]
            U2["validators/**/*.test.ts"]
            U3["adapters/**/*.test.ts"]
        end
        
        subgraph integration["Integration Tests<br/>test/integration"]
            I1["PackageRewriteFlow.test.ts"]
            I2["WorkspaceHandling.test.ts"]
        end
        
        subgraph performance["Performance Tests<br/>test/performance"]
            P1["benchmarks.test.ts"]
        end
    end
    
    CLI --> DI
    DI --> S1
    DI --> S2
    DI --> S3
    DI --> S4
    DI --> S5
    DI --> S6
    DI --> S7
    
    S2 --> A1
    S3 --> A1
    S4 --> A1
    S6 --> A3
    
    S1 --> A2
    S4 --> A2
    
    S1 --> V1
    S2 -.-> E2
    S3 -.-> E2
    S6 -.-> E2
    
    S5 --> T1
    
    M1 --> A1
    M2 --> A2
    M3 -.-> unit
    
    unit -.-> services
    unit -.-> adapters
    unit -.-> validators
    unit -.-> M1
    unit -.-> M2
    
    integration -.-> cli
    integration -.-> services
    
    style cli fill:#74c0fc
    style services fill:#4dabf7
    style adapters fill:#94d82d
    style validators fill:#ffd43b
    style errors fill:#fa5252
    style container fill:#ffe066
    style types fill:#a78bfa
    style mocks fill:#69db7c
    style unit fill:#74c0fc
    style integration fill:#74c0fc
    style performance fill:#74c0fc
```

---

## Service Architecture

### Service Responsibilities & Interactions

```mermaid
graph TB
    subgraph INPUT["Input Processing"]
        CLI["CLI<br/>commander"]
        CV["ConfigValidator<br/>---<br/>Validates args<br/>Throws ConfigError"]
    end
    
    subgraph PARSE["Parsing & Discovery"]
        RE["RegistryExtractor<br/>---<br/>Reads .npmrc<br/>Extracts @scope:registry<br/>Returns Map"]
        WD["WorkspaceDetector<br/>---<br/>Reads package.json<br/>Finds subfolders<br/>Returns paths"]
    end
    
    subgraph FILTER["Filtering & Removal"]
        DR["DependencyRemover<br/>---<br/>Accepts strategy filter<br/>Removes from deps<br/>Strategy pattern"]
    end
    
    subgraph REWRITE["Rewriting & Persistence"]
        PJR["PackageJsonRewriter<br/>---<br/>Orchestrates all rewrites<br/>Coordinates services<br/>Writes to disk"]
    end
    
    subgraph EXECUTE["Execution"]
        NI["NpmInstaller<br/>---<br/>Runs npm install<br/>Handles errors<br/>Logs output"]
        YLG["YarnLockGenerator<br/>---<br/>Generates lock files<br/>Handles v2/v3"]
    end
    
    CLI --> CV
    CV --> RE
    CV --> WD
    
    RE --> PJR
    WD --> PJR
    
    PJR --> DR
    DR --> PJR
    
    PJR --> NI
    NI --> YLG
    
    style CLI fill:#ff6b6b
    style CV fill:#ffd43b
    style RE fill:#74c0fc
    style WD fill:#74c0fc
    style DR fill:#4dabf7
    style PJR fill:#a78bfa
    style NI fill:#94d82d
    style YLG fill:#94d82d
```

### Detailed Service Descriptions

#### 1. ConfigValidator
```
Purpose: Validate CLI input and configuration
Input: CLI arguments object
Output: Validated config or throws ConfigError
Dependencies: LoggerAdapter
Error Types: ConfigError, ValidationError

Methods:
  - validateRequired(config): throws if --folder missing
  - validateOptions(config): validates all options
  - getConfig(): returns validated config
```

#### 2. RegistryExtractor
```
Purpose: Parse .npmrc and extract registry mappings
Input: FileSystemAdapter, folder path
Output: Map<string, string> of @scope -> registry URL
Dependencies: FileSystemAdapter, LoggerAdapter
Error Types: IOError

Methods:
  - readNpmrc(folderPath): reads and parses .npmrc
  - extractRegistries(): extracts @scope:registry entries
  - getRegistryMap(): returns Map
```

#### 3. WorkspaceDetector
```
Purpose: Discover workspace structure from package.json
Input: FileSystemAdapter, folder path
Output: Array<{path: string, subfolders: string[]}>
Dependencies: FileSystemAdapter, LoggerAdapter
Error Types: IOError, ConfigError

Methods:
  - readWorkspaces(folderPath): reads package.json
  - expandWorkspaces(workspaces): handles *//** patterns
  - findSubfolders(path): lists subdirectories
  - getWorkspaceList(): returns expanded list
```

#### 4. DependencyRemover (Strategy Pattern)
```
Purpose: Remove dependencies based on filter strategies
Input: package.json object, filters, registry map
Output: Modified package.json
Dependencies: None (pure logic)
Error Types: ValidationError

Strategies:
  - RemoveWorkspaceRefsStrategy: filters workspace: prefix
  - RemoveInternalRefsStrategy: filters by prefix (@internal/*)
  - RemoveSelfReferenceStrategy: filters by repo name
  
Methods:
  - addStrategy(strategy): register filter
  - removeDependencies(deps): applies all strategies
  - getResult(): returns filtered deps
```

#### 5. PackageJsonRewriter (Orchestrator)
```
Purpose: Coordinate all rewrites for a monorepo
Input: Config, all services
Output: Modified package.json files written to disk
Dependencies: All services, FileSystemAdapter
Error Types: IOError, AppError

Methods:
  - processWorkspaces(config): main orchestration
  - processSubfolder(path, config): rewrites one folder
  - writePacakgeJson(path, content): persists changes
```

#### 6. NpmInstaller
```
Purpose: Execute npm install safely with error handling
Input: Folder path, options
Output: Lock file created
Dependencies: ProcessAdapter, LoggerAdapter
Error Types: IOError (from npm)

Methods:
  - install(path, options): runs npm install --package-lock-only
  - handleError(error): translates npm errors
```

#### 7. YarnLockGenerator
```
Purpose: Generate yarn lock files (v2 or v3)
Input: Lock file path, version
Output: Generated yarn.lock file
Dependencies: FileSystemAdapter, LoggerAdapter
Error Types: IOError

Methods:
  - generate(packagePath, version): creates lock file
  - convertFromNpm(npmLock, version): converts npm lock to yarn
```

---

## Dependency Injection Pattern

### DependencyContainer Wiring

```mermaid
graph TB
    subgraph Container["DependencyContainer<br/>(Singleton)"]
        subgraph Adapters["Create Adapters"]
            A1["new FileSystemAdapter()"]
            A2["new LoggerAdapter(chalk)"]
            A3["new ProcessAdapter()"]
        end
        
        subgraph Services["Create Services"]
            S1["new ConfigValidator(logger)"]
            S2["new RegistryExtractor(fs, logger)"]
            S3["new WorkspaceDetector(fs, logger)"]
            S4["new PackageJsonRewriter(fs, logger)"]
            S5["new DependencyRemover()"]
            S6["new NpmInstaller(process, logger)"]
            S7["new YarnLockGenerator(fs, logger)"]
        end
        
        subgraph Wire["Wire Together"]
            W1["Inject fs into services"]
            W2["Inject logger into all"]
            W3["Inject process into NpmInstaller"]
            W4["Register strategies in Remover"]
        end
    end
    
    subgraph Application["Application"]
        CLI["CliApplication"]
    end
    
    Container --> Wire
    Wire --> Application
    
    style Container fill:#ffe066
    style Adapters fill:#94d82d
    style Services fill:#4dabf7
    style Wire fill:#a78bfa
    style Application fill:#ff6b6b
```

### Injection Points

```typescript
// Container setup
class DependencyContainer {
  private static instance: DependencyContainer;
  
  static getInstance(): DependencyContainer {
    if (!this.instance) {
      this.instance = new DependencyContainer();
    }
    return this.instance;
  }
  
  // Create adapters (injectable)
  getFileSystemAdapter(): IFileSystem {
    return new FileSystemAdapter(); // Can be mocked in tests
  }
  
  getLoggerAdapter(): ILogger {
    return new LoggerAdapter(chalk);
  }
  
  getProcessAdapter(): IProcess {
    return new ProcessAdapter();
  }
  
  // Create services with injected dependencies
  getConfigValidator(): ConfigValidator {
    return new ConfigValidator(this.getLoggerAdapter());
  }
  
  getRegistryExtractor(): RegistryExtractor {
    return new RegistryExtractor(
      this.getFileSystemAdapter(),
      this.getLoggerAdapter()
    );
  }
  
  // All services...
  
  // Get the orchestrator with all dependencies
  getOrchestrator(): Orchestrator {
    return new Orchestrator(
      this.getConfigValidator(),
      this.getRegistryExtractor(),
      this.getWorkspaceDetector(),
      this.getPackageJsonRewriter(),
      this.getNpmInstaller()
    );
  }
}

// Usage in CLI
const container = DependencyContainer.getInstance();
const orchestrator = container.getOrchestrator();
await orchestrator.run(cliArgs);
```

### Testing with Mocks

```mermaid
graph LR
    subgraph prod["Production"]
        P1["FileSystemAdapter<br/>(real fs)"]
        P2["LoggerAdapter<br/>(chalk)"]
        P3["ProcessAdapter<br/>(execSync)"]
    end
    
    subgraph test["Testing"]
        T1["MockFileSystem<br/>(in-memory)"]
        T2["MockLogger<br/>(spy)"]
        T3["MockProcess<br/>(return fixtures)"]
    end
    
    subgraph injection["Injection"]
        I["Container.set()<br/>For test isolation"]
    end
    
    prod --> I
    test --> I
    
    I --> |depends on| P1
    I --> |depends on| P2
    I --> |depends on| P3
    
    style prod fill:#94d82d
    style test fill:#69db7c
    style injection fill:#ffe066
```

---

## Error Hierarchy

### Error Class Structure

```mermaid
graph TB
    subgraph Hierarchy["Error Hierarchy"]
        E0["AppError<br/>(extends Error)<br/>---<br/>- code: string<br/>- context?: object<br/>- cause?: Error"]
        E1["ConfigError<br/>(extends AppError)<br/>---<br/>For invalid config<br/>Examples:<br/>--folder not provided<br/>Invalid workspace pattern"]
        E2["IOError<br/>(extends AppError)<br/>---<br/>For filesystem/IO failures<br/>Examples:<br/>File not found<br/>Permission denied<br/>npm install failed"]
        E3["ValidationError<br/>(extends AppError)<br/>---<br/>For invalid input<br/>Examples:<br/>Invalid registry URL<br/>Malformed dependency"]
        E4["ParseError<br/>(extends AppError)<br/>---<br/>For parsing failures<br/>Examples:<br/>.npmrc parse error<br/>package.json parse error"]
    end
    
    E0 --> E1
    E0 --> E2
    E0 --> E3
    E0 --> E4
    
    style E0 fill:#fa5252
    style E1 fill:#ff8787
    style E2 fill:#ff8787
    style E3 fill:#ff8787
    style E4 fill:#ff8787
```

### Error Usage Example

```typescript
// Service throws specific error type
class RegistryExtractor {
  async readNpmrc(folderPath: string): Promise<Map<string, string>> {
    try {
      const content = this.fs.readFileSync(`${folderPath}/.npmrc`, 'utf8');
      return this.parseNpmrc(content);
    } catch (err) {
      if (err.code === 'ENOENT') {
        throw new IOError('Registry file not found', {
          path: folderPath,
          originalError: err
        });
      }
      throw new ParseError('Failed to parse .npmrc', {
        path: folderPath,
        originalError: err
      });
    }
  }
}

// CLI catches and handles by type
try {
  const registries = await extractor.readNpmrc(folderPath);
} catch (err) {
  if (err instanceof ConfigError) {
    logger.error(`Config problem: ${err.message}`);
    process.exit(1);
  } else if (err instanceof IOError) {
    logger.error(`I/O problem: ${err.message}`);
    logger.debug(`Context: ${JSON.stringify(err.context)}`);
  } else {
    logger.error(`Unexpected error: ${err.message}`);
    throw err;
  }
}
```

---

## Data Flow

### Complete Refactored Data Flow

```mermaid
sequenceDiagram
    participant CLI as CLI User
    participant App as CliApplication
    participant Val as ConfigValidator
    participant Reg as RegistryExtractor
    participant WD as WorkspaceDetector
    participant PJR as PackageJsonRewriter
    participant DR as DependencyRemover
    participant NI as NpmInstaller
    participant YLG as YarnLockGenerator
    participant FS as FileSystemAdapter
    
    CLI ->> App: Run with args
    App ->> Val: validateConfig(args)
    Val ->> Val: Check required fields
    Val -->> App: Config valid
    
    App ->> Reg: extractRegistries(folderPath)
    Reg ->> FS: readFileSync(.npmrc)
    FS -->> Reg: file content
    Reg ->> Reg: Parse regex patterns
    Reg -->> App: Map<scope, url>
    
    App ->> WD: detectWorkspaces(folderPath)
    WD ->> FS: readFileSync(package.json)
    FS -->> WD: workspaces def
    WD ->> WD: Expand * patterns
    WD ->> FS: readdirSync() per workspace
    FS -->> WD: subfolder list
    WD -->> App: Array<{path, subfolders}>
    
    App ->> PJR: processWorkspaces(all_data)
    
    loop For each subfolder
        PJR ->> FS: readFileSync(package.json)
        FS -->> PJR: Parsed pkg
        PJR ->> DR: removeDependencies(pkg)
        DR ->> DR: Apply strategies
        DR -->> PJR: Filtered pkg
        PJR ->> FS: writeFileSync(modified)
        FS -->> PJR: Written
        
        PJR ->> NI: install(folderPath)
        NI ->> NI: Execute npm install
        NI -->> PJR: Lock created
        
        PJR ->> YLG: generate(path, version)
        YLG ->> YLG: Convert npm lock to yarn
        YLG ->> FS: writeFileSync(yarn.lock)
        FS -->> YLG: Written
    end
    
    PJR -->> App: Complete
    App -->> CLI: Exit 0
```

### Service Interaction Sequence (Zoomed In)

```mermaid
graph TB
    subgraph Flow["Processing Flow"]
        subgraph Phase1["Phase 1: Setup"]
            A["CLI Args"] --> B["ConfigValidator"]
            B --> C["Config object"]
        end
        
        subgraph Phase2["Phase 2: Discovery"]
            C --> D["RegistryExtractor"]
            C --> E["WorkspaceDetector"]
            D --> F["Registry Map"]
            E --> G["Workspace Paths"]
        end
        
        subgraph Phase3["Phase 3: Rewrite"]
            F --> H["PackageJsonRewriter"]
            G --> H
            H --> I["DependencyRemover<br/>(per package)"]
            I --> J["FileSystemAdapter<br/>write"]
        end
        
        subgraph Phase4["Phase 4: Install & Lock"]
            J --> K["NpmInstaller"]
            K --> L["YarnLockGenerator"]
            L --> M["Final Output"]
        end
    end
    
    style Phase1 fill:#ffd43b
    style Phase2 fill:#74c0fc
    style Phase3 fill:#a78bfa
    style Phase4 fill:#94d82d
```

---

## File Structure

### TypeScript Project Structure

```
src/
├── cli/
│   ├── CliApplication.ts         # CLI entry point, coordinates flow
│   ├── index.ts                  # Exports
│   └── types.ts                  # CLI-specific types
│
├── services/
│   ├── ConfigValidator.ts        # Validate config
│   ├── RegistryExtractor.ts      # Extract .npmrc registries
│   ├── WorkspaceDetector.ts      # Detect workspace structure
│   ├── PackageJsonRewriter.ts    # Orchestrate rewrites
│   ├── DependencyRemover.ts      # Remove deps (strategy pattern)
│   ├── NpmInstaller.ts           # Execute npm install
│   ├── YarnLockGenerator.ts      # Generate lock files
│   └── index.ts                  # Exports
│
├── adapters/
│   ├── FileSystemAdapter.ts      # Abstract file I/O
│   ├── LoggerAdapter.ts          # Abstract logging
│   ├── ProcessAdapter.ts         # Abstract process execution
│   └── index.ts                  # Exports
│
├── validators/
│   ├── ConfigValidator.ts        # Input validation logic
│   └── index.ts
│
├── errors/
│   ├── AppError.ts               # Base error class
│   ├── ConfigError.ts            # Config validation errors
│   ├── IOError.ts                # I/O operation errors
│   ├── ValidationError.ts        # Validation errors
│   ├── ParseError.ts             # Parse errors
│   └── index.ts                  # Exports
│
├── containers/
│   ├── DependencyContainer.ts    # DI setup & wiring
│   └── index.ts
│
├── types/
│   ├── index.ts                  # Shared interfaces/types
│   ├── FileSystem.ts             # IFileSystem interface
│   ├── Logger.ts                 # ILogger interface
│   ├── Process.ts                # IProcess interface
│   └── Config.ts                 # IConfig interface
│
└── index.ts                       # Package exports

test/
├── unit/
│   ├── services/
│   │   ├── ConfigValidator.test.ts
│   │   ├── RegistryExtractor.test.ts
│   │   ├── WorkspaceDetector.test.ts
│   │   ├── PackageJsonRewriter.test.ts
│   │   ├── DependencyRemover.test.ts
│   │   ├── NpmInstaller.test.ts
│   │   └── YarnLockGenerator.test.ts
│   ├── validators/
│   │   └── ConfigValidator.test.ts
│   ├── adapters/
│   │   ├── FileSystemAdapter.test.ts
│   │   ├── LoggerAdapter.test.ts
│   │   └── ProcessAdapter.test.ts
│   └── errors/
│       └── ErrorHierarchy.test.ts
│
├── integration/
│   ├── PackageRewriteFlow.test.ts
│   ├── WorkspaceHandling.test.ts
│   └── FullFlow.test.ts
│
├── performance/
│   ├── benchmarks.test.ts
│   └── regression.test.ts
│
├── mocks/
│   ├── MockFileSystem.ts         # In-memory file system
│   ├── MockLogger.ts             # Spy logger
│   ├── MockProcess.ts            # Mock execSync
│   ├── fixtures.ts               # Test data
│   └── index.ts
│
├── jest.setup.ts                 # Jest configuration
├── jest.config.js                # Jest config
└── tsconfig.json                 # TypeScript config

Root files:
├── tsconfig.json                 # TypeScript configuration
├── jest.config.js                # Jest configuration
├── .github/workflows/
│   └── refactoring-tests.yml     # CI for new tests
└── package.json                  # Updated with deps
```

---

## Testing Architecture

### Unit Test Pattern

```mermaid
graph TB
    subgraph Service["Service Under Test"]
        S["RegistryExtractor"]
    end
    
    subgraph Mocks["Mocked Dependencies"]
        M1["MockFileSystem<br/>(in-memory)"]
        M2["MockLogger<br/>(spy)"]
    end
    
    subgraph Test["Test Setup"]
        T["beforeEach: Create mocks"]
        I["Inject into service"]
    end
    
    subgraph Case["Test Case"]
        C1["Arrange: Set mock state"]
        C2["Act: Call service method"]
        C3["Assert: Verify result<br/>+ spy calls"]
    end
    
    Service --> Mocks
    Mocks --> Test
    Test --> Case
    
    style Service fill:#4dabf7
    style Mocks fill:#69db7c
    style Test fill:#ffe066
    style Case fill:#74c0fc
```

### Test Example Structure

```typescript
describe('RegistryExtractor', () => {
  let extractor: RegistryExtractor;
  let fs: MockFileSystem;
  let logger: MockLogger;
  
  beforeEach(() => {
    // Create mocks
    fs = new MockFileSystem();
    logger = new MockLogger();
    
    // Inject dependencies
    extractor = new RegistryExtractor(fs, logger);
  });
  
  describe('extractRegistries', () => {
    it('should extract @scope:registry entries from .npmrc', () => {
      // Arrange
      fs.addFile('/.npmrc', '@company:registry=https://nexus.company.com');
      
      // Act
      const result = extractor.extractRegistries('/', 'read-npm-rc');
      
      // Assert
      expect(result.has('@company')).toBe(true);
      expect(result.get('@company')).toBe('https://nexus.company.com');
      expect(logger.info).toHaveBeenCalledWith(
        expect.stringContaining('found internal registry')
      );
    });
    
    it('should throw IOError if .npmrc missing', () => {
      // Arrange
      // No file added to mock
      
      // Act & Assert
      expect(() => extractor.extractRegistries('/', 'read-npm-rc')).toThrow(IOError);
    });
  });
});
```

### Integration Test Pattern

```typescript
describe('PackageRewriteFlow Integration', () => {
  let orchestrator: Orchestrator;
  let fs: MockFileSystem;
  
  beforeEach(() => {
    // Setup complete mock file system
    fs = createFixtureMonorepo(); // Loads test monorepo structure
    orchestrator = new Orchestrator(fs, ...);
  });
  
  it('should process monorepo and produce valid output', async () => {
    // Act
    await orchestrator.processWorkspaces({
      folder: '/test-monorepo',
      intRepoPrefix: '@internal',
      repoName: 'my-repo'
    });
    
    // Assert
    const updatedPackage = fs.readFileSync('/test-monorepo/packages/auth/package.json');
    expect(JSON.parse(updatedPackage).dependencies).toEqual({});
    
    // Verify lock file was created
    const lockFile = fs.readFileSync('/test-monorepo/packages/auth/yarn.lock');
    expect(lockFile).toBeTruthy();
  });
});
```

### Test Coverage Map

```
Services:
  ConfigValidator           100% (5 tests)
  RegistryExtractor         100% (6 tests)
  WorkspaceDetector         100% (8 tests)
  PackageJsonRewriter       100% (8 tests)
  DependencyRemover         100% (12 tests)
  NpmInstaller              100% (5 tests)
  YarnLockGenerator         100% (10 tests)

Adapters:
  FileSystemAdapter         100% (4 tests)
  LoggerAdapter             100% (3 tests)
  ProcessAdapter            100% (3 tests)

Validators:
  ConfigValidator           100% (6 tests)

Errors:
  Error Hierarchy           100% (3 tests)

Integration:
  PackageRewriteFlow        100% (3 tests)
  WorkspaceHandling         100% (3 tests)
  FullFlow                  100% (3 tests)

Performance:
  Benchmarks (vs original)  -
  Regression                -

Total: ~96 tests, 100% coverage
```

---

## Component Interactions

### ConfigValidator Workflow

```mermaid
graph TB
    subgraph CV["ConfigValidator"]
        A["validateConfig(args)"]
        B["Check --folder present"]
        C["Check --folder valid"]
        D["Validate option formats"]
        E["Return config object"]
        F["Throw ConfigError"]
    end
    
    A --> B
    B -->|missing| F
    B -->|present| C
    C -->|invalid path| F
    C -->|valid| D
    D -->|invalid options| F
    D -->|valid| E
    
    style CV fill:#ffd43b
    style F fill:#fa5252
    style E fill:#74c0fc
```

### RegistryExtractor + WorkspaceDetector Parallel

```mermaid
graph TB
    subgraph RE["RegistryExtractor"]
        RE1["readFileSync(.npmrc)"]
        RE2["Match @scope:registry"]
        RE3["Build Map"]
    end
    
    subgraph WD["WorkspaceDetector"]
        WD1["readFileSync(package.json)"]
        WD2["Get .workspaces"]
        WD3["Expand patterns"]
        WD4["readdirSync per workspace"]
    end
    
    subgraph Results["Results to Orchestrator"]
        R1["registryMap"]
        R2["workspaceList"]
    end
    
    RE1 --> RE2 --> RE3 --> R1
    WD1 --> WD2 --> WD3 --> WD4 --> R2
    
    style RE fill:#74c0fc
    style WD fill:#74c0fc
    style Results fill:#a78bfa
```

### PackageJsonRewriter Orchestration

```mermaid
graph LR
    subgraph PJR["PackageJsonRewriter.processWorkspaces()"]
        A["For each workspace"]
        B["For each subfolder"]
        C["Load package.json"]
        D["Remove dependencies"]
        E["Write to disk"]
        F["Run npm install"]
        G["Generate yarn.lock"]
    end
    
    subgraph Deps["Dependencies Injected"]
        D1["FileSystemAdapter"]
        D2["DependencyRemover"]
        D3["NpmInstaller"]
        D4["YarnLockGenerator"]
    end
    
    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    
    D -.-> D1
    E -.-> D1
    D -.-> D2
    F -.-> D3
    G -.-> D4
    
    style PJR fill:#a78bfa
    style Deps fill:#ffe066
```

### DependencyRemover Strategy Pattern

```mermaid
graph TB
    subgraph Remover["DependencyRemover"]
        A["addStrategy(strategy)"]
        B["removeDependencies(deps)"]
        C["Apply all strategies"]
        D["Return filtered"]
    end
    
    subgraph Strategies["Strategies Implemented"]
        S1["WorkspaceRefStrategy<br/>Remove workspace:*"]
        S2["InternalPrefixStrategy<br/>Remove @internal/*"]
        S3["SelfRefStrategy<br/>Remove repo name"]
    end
    
    A --> Strategies
    Strategies --> B
    B --> C
    C --> D
    
    style Remover fill:#4dabf7
    style Strategies fill:#74c0fc
```

---

## Implementation Phases

### Phase 1: Foundation (Days 1-5)

```mermaid
graph TB
    subgraph P1["Phase 1: Foundation & Infrastructure"]
        E["Error Hierarchy<br/>AppError, ConfigError, IOError, etc.<br/>~100 LOC<br/>3 tests"]
        A1["FileSystemAdapter<br/>IFileSystem interface<br/>~50 LOC<br/>4 tests"]
        A2["LoggerAdapter<br/>ILogger interface<br/>~30 LOC<br/>3 tests"]
        T["Test Infrastructure<br/>jest.config.js, tsconfig.json<br/>MockFileSystem<br/>~200 LOC<br/>0 tests"]
        V["ConfigValidator<br/>Input validation<br/>~80 LOC<br/>6 tests"]
    end
    
    E --> A1
    A1 --> A2
    A2 --> T
    T --> V
    
    style P1 fill:#ffd43b
```

**Deliverables**:
- ✅ 5 new files (errors, adapters, validators, test setup)
- ✅ 13 unit tests
- ✅ 15% coverage
- ✅ Solid foundation for Phase 2

---

### Phase 2: Business Logic (Days 6-10)

```mermaid
graph TB
    subgraph P2["Phase 2: Business Logic Services"]
        RE["RegistryExtractor<br/>~120 LOC<br/>6 tests"]
        WD["WorkspaceDetector<br/>~150 LOC<br/>8 tests"]
        DR["DependencyRemover<br/>Strategy pattern<br/>~100 LOC<br/>12 tests"]
        PJR["PackageJsonRewriter<br/>Orchestrator<br/>~200 LOC<br/>8 tests"]
    end
    
    RE --> WD
    WD --> DR
    DR --> PJR
    
    style P2 fill:#74c0fc
```

**Deliverables**:
- ✅ 4 service files
- ✅ 34 unit tests
- ✅ 45% coverage (cumulative)
- ✅ Core business logic complete and testable

---

### Phase 3: Integration & Execution (Days 11-14)

```mermaid
graph TB
    subgraph P3["Phase 3: CLI & Execution"]
        NI["NpmInstaller<br/>~80 LOC<br/>5 tests"]
        YLG["YarnLockGenerator<br/>~150 LOC<br/>10 tests"]
        C["CliApplication<br/>Main entry<br/>~100 LOC<br/>8 tests"]
        DI["DependencyContainer<br/>Wiring<br/>~200 LOC<br/>4 tests"]
    end
    
    NI --> YLG
    YLG --> C
    C --> DI
    
    style P3 fill:#94d82d
```

**Deliverables**:
- ✅ 4 files (CLI, installer, generator, container)
- ✅ 27 unit tests
- ✅ 75% coverage (cumulative)
- ✅ Full end-to-end flow working

---

### Phase 4: Polish & Completion (Days 15-17)

```mermaid
graph TB
    subgraph P4["Phase 4: Integration Tests & Verification"]
        IT["Integration Tests<br/>Full workflows<br/>3 scenarios<br/>3 tests"]
        PT["Performance Tests<br/>Benchmarks vs original<br/>2 scenarios<br/>2 tests"]
        DT["Deprecation<br/>Mark old code<br/>Update docs<br/>0 tests"]
        F["Final Coverage<br/>Verify 100%<br/>Code review"]
    end
    
    IT --> PT
    PT --> DT
    DT --> F
    
    style P4 fill:#a78bfa
```

**Deliverables**:
- ✅ 20 integration & performance tests
- ✅ 100% coverage (all phases)
- ✅ Performance parity verified
- ✅ All code documented

---

## Comparison: Before → After

### Architecture Improvements

| Aspect | Before | After |
|--------|--------|-------|
| **Structure** | Monolithic | Modular (8 services) |
| **Testability** | None (0%) | 100% with mocks |
| **Dependencies** | Hardcoded | Injected |
| **Error Handling** | Generic | Typed hierarchy |
| **Type Safety** | JavaScript | TypeScript |
| **Code Duplication** | 90% (v2/v3) | 0% (consolidated) |
| **Bundle Size** | 92 KB | ~15 KB (TS) |
| **Debuggability** | Webpack bundle | Direct source |
| **Reusability** | Copy-paste | Via interfaces |
| **Extension** | Hard (modify monolith) | Easy (add strategy) |

### Metrics Improvement

```
Test Coverage:        0% ───► 100%  (96 tests)
Lines of Code:    32,487 ───►15,000 (webpack overhead removed)
Max Function:        200 ───►  40   (refactored to SRP)
Cyclomatic Complexity: 15 ───►   3  (simplified)
Error Types:          1 ───►   5   (specific error classes)
Service Count:        1 ───►   7   (separated concerns)
```

---

## Migration Strategy

### Phase 1-2: Build New Architecture Alongside Old
- Old code remains intact in `helper/` directory
- New code in `src/` directory
- No changes to existing workflows

### Phase 3: Wire New CLI
- Create new entry point: `bin/veracode-pkg-rewrite.js`
- Old CLI still available
- Tests verify feature parity

### Phase 4: Gradual Adoption
- 2-week transition period
- Teams switch at their own pace
- Both CLIs available during transition
- Monitor metrics and rollback if needed

### Post-Refactor
- Old code marked as @deprecated
- New code becomes primary
- Old code available for 1 release cycle
- Then removed entirely

---

## Success Criteria

✅ **Code Quality**:
- 100% test coverage (all source files)
- Zero hardcoded dependencies
- All services independently testable
- <40 LOC max function length

✅ **Functionality**:
- 100% feature parity with original
- All existing workflows unchanged
- Performance same or better
- No breaking changes to output format

✅ **Developer Experience**:
- Clear service responsibilities
- Full TypeScript support
- Easy to add new strategies/features
- Onboarding time <1 hour

✅ **Maintenance**:
- Zero duplicate code
- One yarn lock generator instead of two
- Clear error types
- Comprehensive documentation

---

## Next Steps

1. **Review this proposed architecture** with team for feedback
2. **Approve design decisions** (TypeScript, DI, strategy pattern, etc.)
3. **Set up project structure** (tsconfig.json, jest.config.js, package.json)
4. **Begin Phase 1** with error hierarchy and adapters
5. **Follow REFACTORING_PLAN.md** for detailed implementation

See [ARCHITECTURE_CURRENT.md](ARCHITECTURE_CURRENT.md) for analysis of existing code.
See [REFACTORING_PLAN.md](REFACTORING_PLAN.md) for detailed phase breakdown.
