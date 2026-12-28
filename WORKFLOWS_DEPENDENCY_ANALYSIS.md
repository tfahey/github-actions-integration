# GitHub Actions Workflow Dependency Analysis

Comprehensive analysis of all GitHub Actions workflows, including action versions, workflow dependencies, call sequences, and cross-reference mappings.

**Document Generated**: 2026-12-28  
**Total Workflows**: 23  
**Total Unique Actions**: 18  
**Total Unique Internal Workflows**: 11

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [All Actions Inventory](#all-actions-inventory)
3. [All Internal Workflows](#all-internal-workflows)
4. [Workflow Details](#workflow-details)
5. [Dependency Diagrams](#dependency-diagrams)
6. [Cross-Reference Tables](#cross-reference-tables)
7. [Call Sequence Diagrams](#call-sequence-diagrams)

---

## Executive Summary

### Workflow Statistics

```
Total Workflows:              23
Total Unique External Actions: 18
Total Unique Internal Workflows: 11
Total Workflow Calls:         22

Most Called Workflow:    veracode-check-run.yml (5 callers)
Most Used Action:        actions/checkout@v6 (8 workflows)
Deepest Call Chain:      3 levels (code-analysis → build → default-build)
```

### Key Findings

1. **Hub Workflows**: Core workflows that are called by others
   - `veracode-check-run.yml` - Called by 5 workflows
   - `veracode-clean-up.yml` - Called by 5 workflows
   - `veracode-build-artifact-for-scanning.yml` - Called by 2 workflows

2. **External Actions**: Third-party GitHub Actions used
   - Veracode actions (8 unique)
   - GitHub platform actions (8 unique)
   - Community actions (2 unique)

3. **Action Version Range**: v0.1.13 → v2.1.20 (significant variation)

---

## All Actions Inventory

### External GitHub Actions by Category

#### Veracode Actions (8)

| Action | Version | Usage | Purpose |
|--------|---------|-------|---------|
| `veracode/veracode-sca@` | v2.1.20 | 1 workflow | SCA scanning |
| `veracode/uploadandscan-action@` | v0.2.5 | 3 workflows | SAST upload and scan |
| `veracode/Veracode-pipeline-scan-action@` | v1.0.25 | 2 workflows | Pipeline SAST scan |
| `veracode/veracode-flaws-to-issues@` | v2.2.26 | 3 workflows | Convert findings to issues |
| `veracode/veracode-pipeline-scan-results-to-sarif@` | v2.0.5 | 3 workflows | Convert results to SARIF |
| `veracode/github-actions-integration-helper@` | v0.1.13 | 4 workflows | Helper utilities |
| `veracode/container_iac_secrets_scanning@` | v1.0.9 | 1 workflow | IaC/secrets scanning |
| `Veracode/veracode-fix-for-sca@` | v0.2.0 | 2 workflows | SCA fix automation |

#### GitHub Platform Actions (8)

| Action | Version | Usage | Purpose |
|--------|---------|-------|---------|
| `actions/checkout@` | v6 | 8 workflows | Clone repository |
| `actions/download-artifact@` | v7 | 6 workflows | Download build artifacts |
| `actions/upload-artifact@` | v7 | 4 workflows | Upload build artifacts |
| `actions/setup-java@` | v4 | 1 workflow | Setup Java runtime |
| `android-actions/setup-android@` | v2 | 1 workflow | Setup Android SDK |
| `flutter-actions/setup-flutter@` | v2 | 1 workflow | Setup Flutter SDK |
| `octokit/request-action@` | v3.0.0 | 1 workflow | GitHub API calls |

---

## All Internal Workflows

### Core Platform Workflows

| Workflow | Type | Callers | Purpose |
|----------|------|---------|---------|
| `veracode-check-run.yml` | Hub | 5 | Register GitHub check runs |
| `veracode-clean-up.yml` | Hub | 5 | Cleanup workspace and artifacts |
| `veracode-build-artifact-for-scanning.yml` | Hub | 2 | Build multi-language artifacts |
| `veracode-metadata.yml` | Utility | 2 | Store metadata artifacts |
| `veracode-code-analysis.yml` | Orchestrator | 0 | Coordinate SAST analysis |

### Language-Specific Build Workflows

| Workflow | Purpose | Callers |
|----------|---------|---------|
| `veracode-build-dart.yml` | Dart build setup | build-artifact-for-scanning |
| `veracode-build-php.yml` | PHP build setup | build-artifact-for-scanning |
| `veracode-build-python.yml` | Python build setup | build-artifact-for-scanning |
| `veracode-default-build.yml` | Default build | build-artifact-for-scanning |

### Scan Type Workflows

| Workflow | Scan Type | Purpose |
|----------|-----------|---------|
| `veracode-sca-scan.yml` | SCA | Software Composition Analysis |
| `veracode-pipeline-scan.yml` | SAST Pipeline | Fast SAST pipeline scan |
| `veracode-policy-scan.yml` | SAST Policy | Full SAST policy scan |
| `veracode-sandbox-scan.yml` | SAST Sandbox | Sandbox policy scan |
| `veracode-iac-secrets-scan.yml` | IaC/Secrets | Infrastructure and secret scanning |

### Maintenance & Special Workflows

| Workflow | Purpose |
|----------|---------|
| `sync-upstream.yml` | Sync with upstream repo |
| `update-cli.yml` | Update CLI version |
| `template-register.yaml` | Register workflow template |
| `veracode-not-supported.yml` | Handle unsupported projects |
| `veracode-remove-sandbox.yml` | Remove sandbox after scan |
| `veracode-fix-for-sast.yml` | SAST fix automation |
| `veracode-fix-for-sca.yml` | SCA fix automation |
| `binary-ready-veracode-sast-pipeline-scan.yml` | Pre-built SAST pipeline |
| `binary-ready-veracode-sast-policy-scan.yml` | Pre-built SAST policy |
| `binary-ready-veracode-sast-sandbox-scan.yml` | Pre-built SAST sandbox |

---

## Workflow Details

### 1. veracode-sca-scan.yml

**Purpose**: Software Composition Analysis (SCA) for yarn workspaces

**Called By**: Repository dispatch event

**Calls Internal Workflows**:
- `veracode-check-run.yml` (register check run)

**Uses Actions**:
- `actions/checkout@v6` - Checkout target repo + helper repo
- `veracode/veracode-sca@v2.1.20` - Run SCA scan

**Key Logic**:
1. Register check run via `veracode-check-run`
2. Identify runner OS (Linux/Windows)
3. Cleanup workspace
4. Detect and handle yarn workspaces:
   - Detects yarn version (< 3 or >= 3)
   - Runs `yarn-lock-file-generator-v2.js` for v2
   - Runs `yarn-lock-file-generator-v3.js` for v3
5. Run Veracode SCA scan
6. Break build if policy findings enabled

**Notable Code**:
```bash
# Version detection (line 108, 114-120)
version=$(grep 'yarn' package.json | grep -oE '[0-9]' | head -n 1)
if [ $version -lt "3" ]; then
  node veracode-helper/helper/yarn-lock-file-generator-v2.js
elif [ $version -ge "3" ]; then
  node veracode-helper/helper/yarn-lock-file-generator-v3.js
fi
```

---

### 2. veracode-code-analysis.yml

**Purpose**: Orchestrate SAST analysis (pipeline + policy scans)

**Calls Internal Workflows**:
- `veracode-build-artifact-for-scanning.yml`
- `veracode-check-run.yml`
- `veracode-clean-up.yml`
- `veracode-pipeline-scan.yml`
- `veracode-policy-scan.yml`

**Uses Actions**:
- `veracode/github-actions-integration-helper@v0.1.13`

---

### 3. veracode-build-artifact-for-scanning.yml

**Purpose**: Multi-language artifact build orchestration

**Calls Internal Workflows**:
- `veracode-build-dart.yml`
- `veracode-build-php.yml`
- `veracode-default-build.yml`

---

### 4. veracode-check-run.yml

**Purpose**: Register and manage GitHub check runs

**Reusable**: Yes (`workflow_call`)

**Uses Actions**:
- `actions/upload-artifact@v7` - Upload check metadata
- `octokit/request-action@v3.0.0` - GitHub API calls

---

### 5. veracode-clean-up.yml

**Purpose**: Workspace cleanup and artifact removal

**Reusable**: Yes (`workflow_call`)

**No external actions** - Pure shell/PowerShell cleanup

---

### 6. veracode-pipeline-scan.yml

**Purpose**: Fast SAST pipeline scan

**Uses Actions**:
- `actions/checkout@v6`
- `actions/download-artifact@v7`
- `veracode/github-actions-integration-helper@v0.1.13`
- `veracode/veracode-flaws-to-issues@v2.2.26`
- `veracode/Veracode-pipeline-scan-action@v1.0.25`
- `Veracode/veracode-pipeline-scan-results-to-sarif@v2.0.5`

---

### 7. veracode-policy-scan.yml

**Purpose**: Full SAST policy scan

**Uses Actions**:
- `actions/checkout@v6`
- `actions/download-artifact@v7`
- `veracode/github-actions-integration-helper@v0.1.13`
- `veracode/uploadandscan-action@v0.2.5`
- `veracode/veracode-flaws-to-issues@v2.2.26`
- `Veracode/veracode-pipeline-scan-results-to-sarif@v2.0.5`

---

### 8. veracode-iac-secrets-scan.yml

**Purpose**: Infrastructure-as-Code and secrets scanning

**Calls Internal Workflows**:
- `veracode-check-run.yml`
- `veracode-clean-up.yml`

**Uses Actions**:
- `veracode/container_iac_secrets_scanning@v1.0.9`
- `Veracode/github-actions-integration-helper@v0.1.13`

---

### 9. veracode-sandbox-scan.yml

**Purpose**: Sandbox policy SAST scan

**Calls Internal Workflows**:
- `veracode-build-artifact-for-scanning.yml`
- `veracode-clean-up.yml`

**Uses Actions**:
- `actions/checkout@v6`
- `actions/download-artifact@v7`
- `veracode/uploadandscan-action@v0.2.5`

---

### 10. veracode-build-dart.yml

**Purpose**: Dart application build setup

**Uses Actions**:
- `actions/setup-java@v4`
- `android-actions/setup-android@v2`
- `flutter-actions/setup-flutter@v2`

---

### 11. template-register.yaml

**Purpose**: Register workflow as GitHub template

**Uses Actions**:
- `veracode/github-actions-integration-helper@v0.1.13`

---

### 12. binary-ready-veracode-sast-pipeline-scan.yml

**Purpose**: Pre-built artifact SAST pipeline scan

**Calls Internal Workflows**:
- `veracode-check-run.yml`

**Uses Actions**:
- `actions/checkout@v6`
- `actions/download-artifact@v7`
- `veracode/github-actions-integration-helper@v0.1.13`
- `veracode/veracode-flaws-to-issues@v2.2.26`
- `veracode/Veracode-pipeline-scan-action@v1.0.25`
- `Veracode/veracode-pipeline-scan-results-to-sarif@v2.0.5`

---

### 13. binary-ready-veracode-sast-policy-scan.yml

**Purpose**: Pre-built artifact SAST policy scan

**Calls Internal Workflows**:
- `veracode-check-run.yml`
- `veracode-clean-up.yml`

**Uses Actions**:
- `actions/checkout@v6`
- `actions/download-artifact@v7`
- `veracode/github-actions-integration-helper@v0.1.13`
- `veracode/uploadandscan-action@v0.2.5`
- `veracode/veracode-flaws-to-issues@v2.2.26`
- `Veracode/veracode-pipeline-scan-results-to-sarif@v2.0.5`

---

### 14. binary-ready-veracode-sast-sandbox-scan.yml

**Purpose**: Pre-built artifact SAST sandbox scan

**Calls Internal Workflows**:
- `veracode-clean-up.yml`

**Uses Actions**:
- `actions/download-artifact@v7`
- `veracode/uploadandscan-action@v0.2.5`

---

### 15. veracode-fix-for-sast.yml

**Purpose**: SAST remediation automation

**Calls Internal Workflows**:
- `veracode-clean-up.yml`
- `veracode-metadata.yml`

**Uses Actions**:
- `actions/checkout@v6`
- `veracode/veracode-fix-for-sca@v0.2.0`

---

### 16. veracode-fix-for-sca.yml

**Purpose**: SCA remediation automation

**Calls Internal Workflows**:
- `veracode-clean-up.yml`
- `veracode-metadata.yml`

**Uses Actions**:
- `actions/checkout@v6`
- `actions/download-artifact@v7`
- `veracode/veracode-fix-for-sca@v0.2.0`

---

## Dependency Diagrams

### Complete Workflow Dependency Graph

```mermaid
graph TB
    %% Entry Points
    REQ["Repository Dispatch Events"]
    
    %% Scan Type Workflows
    SCA["veracode-sca-scan.yml"]
    CA["veracode-code-analysis.yml"]
    PS["veracode-pipeline-scan.yml"]
    PO["veracode-policy-scan.yml"]
    SS["veracode-sandbox-scan.yml"]
    IS["veracode-iac-secrets-scan.yml"]
    FIXSAST["veracode-fix-for-sast.yml"]
    FIXSCA["veracode-fix-for-sca.yml"]
    
    %% Pre-built Workflows
    BPIPELINE["binary-ready-veracode-sast-pipeline-scan.yml"]
    BPOLICY["binary-ready-veracode-sast-policy-scan.yml"]
    BSANDBOX["binary-ready-veracode-sast-sandbox-scan.yml"]
    
    %% Hub Workflows
    CHECK["veracode-check-run.yml"]
    CLEANUP["veracode-clean-up.yml"]
    BUILD["veracode-build-artifact-for-scanning.yml"]
    META["veracode-metadata.yml"]
    
    %% Language Builds
    DART["veracode-build-dart.yml"]
    PHP["veracode-build-php.yml"]
    DEFAULT["veracode-default-build.yml"]
    
    %% Special Workflows
    SYNC["sync-upstream.yml"]
    UPDATE["update-cli.yml"]
    TEMPLATE["template-register.yaml"]
    NOTSUP["veracode-not-supported.yml"]
    REMSAND["veracode-remove-sandbox.yml"]
    
    %% Connections
    REQ --> SCA
    REQ --> CA
    REQ --> PS
    REQ --> PO
    REQ --> SS
    REQ --> IS
    
    SCA --> CHECK
    CA --> BUILD
    CA --> CHECK
    CA --> CLEANUP
    CA --> PS
    CA --> PO
    
    BUILD --> DART
    BUILD --> PHP
    BUILD --> DEFAULT
    
    PS --> CHECK
    PO --> CHECK
    SS --> BUILD
    SS --> CLEANUP
    IS --> CHECK
    IS --> CLEANUP
    
    FIXSAST --> CLEANUP
    FIXSAST --> META
    FIXSCA --> CLEANUP
    FIXSCA --> META
    
    BPIPELINE --> CHECK
    BPOLICY --> CHECK
    BPOLICY --> CLEANUP
    BSANDBOX --> CLEANUP
    
    NOTSUP --> CHECK
    REMSAND --> CLEANUP
    
    REQ -.-> SYNC
    REQ -.-> UPDATE
    REQ -.-> TEMPLATE
    
    style CHECK fill:#ff6b6b
    style CLEANUP fill:#ff6b6b
    style BUILD fill:#ff6b6b
    style META fill:#ffd43b
    style SCA fill:#a8e6cf
    style CA fill:#a8e6cf
    style PS fill:#a8e6cf
    style PO fill:#a8e6cf
    style SS fill:#a8e6cf
    style IS fill:#a8e6cf
    style DART fill:#dda0dd
    style PHP fill:#dda0dd
    style DEFAULT fill:#dda0dd
```

**Legend**:
- 🔴 Red = Hub workflows (called by multiple others)
- 🟡 Yellow = Utility workflows
- 🟢 Green = Scan orchestration workflows
- 🟣 Purple = Language/build workflows

---

### SCA Scan Call Chain

```mermaid
sequenceDiagram
    participant GH as GitHub
    participant SCA as veracode-sca-scan
    participant CHECK as veracode-check-run
    participant Helper as yarn-lock-generator
    participant VeracodeSCA as Veracode SCA
    
    GH->>SCA: repository_dispatch
    SCA->>CHECK: Call workflow_call
    CHECK->>GH: Register check run
    SCA->>SCA: Identify OS
    SCA->>SCA: Cleanup workspace
    SCA->>SCA: Checkout repo + helper
    alt version < 3
        SCA->>Helper: Run yarn-lock-file-generator-v2.js
        Helper->>Helper: Generate v2 format lock
    else version >= 3
        SCA->>Helper: Run yarn-lock-file-generator-v3.js
        Helper->>Helper: Generate v3 format lock
    end
    SCA->>VeracodeSCA: Run SCA scan
    VeracodeSCA->>GH: Return results
    SCA->>GH: Update check run
```

---

### SAST Analysis Orchestration Chain

```mermaid
sequenceDiagram
    participant GH as GitHub
    participant CA as veracode-code-analysis
    participant BUILD as veracode-build-artifact
    participant DART as veracode-build-dart
    participant PHP as veracode-build-php
    participant DEFAULT as veracode-default-build
    participant PS as veracode-pipeline-scan
    participant PO as veracode-policy-scan
    participant CHECK as veracode-check-run
    participant CLEANUP as veracode-clean-up
    
    GH->>CA: Dispatch Code Analysis
    
    CA->>BUILD: Call build-artifact workflow
    BUILD->>DART: Call build-dart
    DART->>DART: Setup Java, Android, Flutter
    BUILD->>PHP: Call build-php
    PHP->>PHP: Setup PHP build
    BUILD->>DEFAULT: Call default-build
    DEFAULT->>DEFAULT: Setup Node/Npm build
    
    CA->>CHECK: Register check run
    
    par Pipeline and Policy Scans
        CA->>PS: Call pipeline-scan
        PS->>PS: Run pipeline scan
        and
        CA->>PO: Call policy-scan
        PO->>PO: Run policy scan
    end
    
    CA->>CLEANUP: Cleanup workspace
    CLEANUP->>CLEANUP: Remove temp files
```

---

### Hub Workflow Dependencies

```mermaid
graph LR
    subgraph "Hub Workflows (Core Dependencies)"
        CHECK["veracode-check-run.yml"]
        CLEANUP["veracode-clean-up.yml"]
        BUILD["veracode-build-artifact-for-scanning.yml"]
        META["veracode-metadata.yml"]
    end
    
    subgraph "Callers of CHECK"
        SCA["SCA"]
        CA["Code Analysis"]
        IS["IaC/Secrets"]
        BP["Binary Pipeline"]
        BPO["Binary Policy"]
        NS["Not Supported"]
    end
    
    subgraph "Callers of CLEANUP"
        FIXSAST["Fix SAST"]
        FIXSCA["Fix SCA"]
        CA2["Code Analysis"]
        IS2["IaC/Secrets"]
        SS["Sandbox"]
        BSB["Binary Sandbox"]
        RS["Remove Sandbox"]
    end
    
    subgraph "Callers of BUILD"
        CA3["Code Analysis"]
        SS2["Sandbox"]
    end
    
    subgraph "Callers of META"
        FIXSAST2["Fix SAST"]
        FIXSCA2["Fix SCA"]
    end
    
    CHECK --> SCA
    CHECK --> CA
    CHECK --> IS
    CHECK --> BP
    CHECK --> BPO
    CHECK --> NS
    
    CLEANUP --> FIXSAST
    CLEANUP --> FIXSCA
    CLEANUP --> CA2
    CLEANUP --> IS2
    CLEANUP --> SS
    CLEANUP --> BSB
    CLEANUP --> RS
    
    BUILD --> CA3
    BUILD --> SS2
    
    META --> FIXSAST2
    META --> FIXSCA2
    
    style CHECK fill:#ff6b6b,stroke:#cc0000
    style CLEANUP fill:#ff6b6b,stroke:#cc0000
    style BUILD fill:#ff6b6b,stroke:#cc0000
    style META fill:#ffd43b,stroke:#ffaa00
```

---

## Cross-Reference Tables

### Action Usage Matrix

**Which workflows use each external action?**

#### GitHub Actions

| Action | Version | Used By | Count |
|--------|---------|---------|-------|
| `actions/checkout@v6` | v6 | SCA, Pipeline, Policy, Sandbox, Build-Dart, Binary-Pipeline, Binary-Policy, Fix-SAST, Fix-SCA | 9 |
| `actions/download-artifact@v7` | v7 | Pipeline, Policy, Sandbox, Binary-Pipeline, Binary-Policy, Binary-Sandbox, Fix-SCA | 7 |
| `actions/upload-artifact@v7` | v7 | Check-Run, Metadata, Not-Supported, Remove-Sandbox | 4 |
| `actions/setup-java@v4` | v4 | Build-Dart | 1 |
| `android-actions/setup-android@v2` | v2 | Build-Dart | 1 |
| `flutter-actions/setup-flutter@v2` | v2 | Build-Dart | 1 |
| `octokit/request-action@v3.0.0` | v3.0.0 | Check-Run | 1 |

#### Veracode Actions

| Action | Version | Used By | Count |
|--------|---------|---------|-------|
| `veracode/veracode-sca@v2.1.20` | v2.1.20 | SCA-Scan | 1 |
| `veracode/uploadandscan-action@v0.2.5` | v0.2.5 | Policy, Sandbox, Binary-Policy, Binary-Sandbox | 4 |
| `veracode/Veracode-pipeline-scan-action@v1.0.25` | v1.0.25 | Pipeline, Binary-Pipeline | 2 |
| `veracode/veracode-flaws-to-issues@v2.2.26` | v2.2.26 | Pipeline, Policy, Binary-Pipeline, Binary-Policy | 4 |
| `veracode/veracode-pipeline-scan-results-to-sarif@v2.0.5` | v2.0.5 | Pipeline, Policy, Binary-Pipeline, Binary-Policy | 4 |
| `veracode/github-actions-integration-helper@v0.1.13` | v0.1.13 | Code-Analysis, Pipeline, Policy, IaC-Secrets, Template-Register, Binary-Pipeline, Binary-Policy | 7 |
| `veracode/container_iac_secrets_scanning@v1.0.9` | v1.0.9 | IaC-Secrets | 1 |
| `Veracode/veracode-fix-for-sca@v0.2.0` | v0.2.0 | Fix-SAST, Fix-SCA | 2 |

---

### Workflow Dependency Matrix

**Which workflows call which other workflows?**

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ INTERNAL WORKFLOW DEPENDENCIES                                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│ veracode-sca-scan.yml                                                       │
│   └─→ veracode-check-run.yml                                                │
│                                                                             │
│ veracode-code-analysis.yml                                                  │
│   ├─→ veracode-build-artifact-for-scanning.yml                              │
│   ├─→ veracode-check-run.yml                                                │
│   ├─→ veracode-clean-up.yml                                                 │
│   ├─→ veracode-pipeline-scan.yml                                            │
│   └─→ veracode-policy-scan.yml                                              │
│                                                                             │
│ veracode-build-artifact-for-scanning.yml                                    │
│   ├─→ veracode-build-dart.yml                                               │
│   ├─→ veracode-build-php.yml                                                │
│   └─→ veracode-default-build.yml                                            │
│                                                                             │
│ veracode-sandbox-scan.yml                                                   │
│   ├─→ veracode-build-artifact-for-scanning.yml                              │
│   └─→ veracode-clean-up.yml                                                 │
│                                                                             │
│ veracode-iac-secrets-scan.yml                                               │
│   ├─→ veracode-check-run.yml                                                │
│   └─→ veracode-clean-up.yml                                                 │
│                                                                             │
│ binary-ready-veracode-sast-pipeline-scan.yml                                │
│   └─→ veracode-check-run.yml                                                │
│                                                                             │
│ binary-ready-veracode-sast-policy-scan.yml                                  │
│   ├─→ veracode-check-run.yml                                                │
│   └─→ veracode-clean-up.yml                                                 │
│                                                                             │
│ binary-ready-veracode-sast-sandbox-scan.yml                                 │
│   └─→ veracode-clean-up.yml                                                 │
│                                                                             │
│ veracode-fix-for-sast.yml                                                   │
│   ├─→ veracode-clean-up.yml                                                 │
│   └─→ veracode-metadata.yml                                                 │
│                                                                             │
│ veracode-fix-for-sca.yml                                                    │
│   ├─→ veracode-clean-up.yml                                                 │
│   └─→ veracode-metadata.yml                                                 │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

### Caller Index: Which workflows use this action/workflow?

#### Most-Used Hub Workflows

```
veracode-check-run.yml
├─ Called by: 5 workflows
│  ├─ veracode-sca-scan.yml
│  ├─ veracode-code-analysis.yml
│  ├─ veracode-iac-secrets-scan.yml
│  ├─ binary-ready-veracode-sast-pipeline-scan.yml
│  └─ binary-ready-veracode-sast-policy-scan.yml
└─ Purpose: Register GitHub check run before scanning

veracode-clean-up.yml
├─ Called by: 5 workflows
│  ├─ veracode-code-analysis.yml
│  ├─ veracode-sandbox-scan.yml
│  ├─ veracode-iac-secrets-scan.yml
│  ├─ veracode-fix-for-sast.yml
│  └─ veracode-fix-for-sca.yml
│  ├─ binary-ready-veracode-sast-policy-scan.yml
│  └─ binary-ready-veracode-sast-sandbox-scan.yml
└─ Purpose: Cleanup workspace after scanning

veracode-build-artifact-for-scanning.yml
├─ Called by: 2 workflows
│  ├─ veracode-code-analysis.yml
│  └─ veracode-sandbox-scan.yml
└─ Purpose: Build multi-language artifacts
```

#### Most-Used External Actions

```
actions/checkout@v6 (9 uses)
├─ veracode-sca-scan.yml
├─ veracode-pipeline-scan.yml
├─ veracode-policy-scan.yml
├─ veracode-sandbox-scan.yml
├─ veracode-build-dart.yml
├─ binary-ready-veracode-sast-pipeline-scan.yml
├─ binary-ready-veracode-sast-policy-scan.yml
├─ veracode-fix-for-sast.yml
└─ veracode-fix-for-sca.yml

veracode/github-actions-integration-helper@v0.1.13 (7 uses)
├─ veracode-code-analysis.yml
├─ veracode-pipeline-scan.yml
├─ veracode-policy-scan.yml
├─ veracode-iac-secrets-scan.yml
├─ binary-ready-veracode-sast-pipeline-scan.yml
├─ binary-ready-veracode-sast-policy-scan.yml
└─ template-register.yaml

actions/download-artifact@v7 (7 uses)
├─ veracode-pipeline-scan.yml
├─ veracode-policy-scan.yml
├─ veracode-sandbox-scan.yml
├─ binary-ready-veracode-sast-pipeline-scan.yml
├─ binary-ready-veracode-sast-policy-scan.yml
├─ binary-ready-veracode-sast-sandbox-scan.yml
└─ veracode-fix-for-sca.yml
```

---

## Call Sequence Diagrams

### SCA Scan Full Execution Flow

```mermaid
sequenceDiagram
    participant Trigger as Repository Event
    participant SCA as SCA Scan Workflow
    participant Register as Register Job<br/>(check-run.yml)
    participant OS as OS Detection Job
    participant Scan as Scan Job<br/>(cleanup & sca)
    
    Trigger->>SCA: repository_dispatch<br/>(veracode-sca-scan)
    
    par Registration
        SCA->>Register: Job: register<br/>(calls veracode-check-run.yml)
        Register->>Register: Register GitHub check run<br/>Status: in_progress
    end
    
    par OS Detection
        SCA->>OS: Job: identify-os
        OS->>OS: Determine runner.os<br/>(Linux|Windows)
        OS-->>SCA: Output: runner_os
    end
    
    par Scan Execution
        SCA->>Scan: Job: cleanup-and-sca-scan<br/>(needs: identify-os)
        
        Scan->>Scan: Cleanup workspace
        
        Scan->>Scan: Checkout target repo<br/>(with token)
        Scan->>Scan: Checkout helper repo
        
        Scan->>Scan: Run pre-build<br/>dependency command
        
        alt Yarn Workspace Detected
            Scan->>Scan: Detect yarn version
            opt version < 3
                Scan->>Scan: Run yarn-lock-file-<br/>generator-v2.js
            end
            opt version >= 3
                Scan->>Scan: Run yarn-lock-file-<br/>generator-v3.js
            end
        end
        
        Scan->>Scan: Run Veracode SCA<br/>veracode/veracode-sca@v2.1.20
        Scan->>Scan: Check break build on<br/>policy findings
    end
    
    Scan-->>SCA: Scan results
    SCA-->>Trigger: Workflow complete
    Register->>Register: Update check run<br/>Status: completed
```

---

### SAST Policy Scan Full Execution Flow

```mermaid
sequenceDiagram
    participant Trigger as Repository Event
    participant Policy as Policy Scan Workflow
    participant Build as Build Artifact Job
    participant Check as Check Run Job
    participant Scan as SAST Scan Job
    participant Results as Results Processing
    
    Trigger->>Policy: repository_dispatch<br/>(veracode-policy-scan)
    
    par Registration
        Policy->>Check: Call veracode-check-run.yml
        Check->>Check: Register GitHub check run
    end
    
    par Artifact Build
        Policy->>Build: Prepare build artifact
        Build->>Build: actions/download-artifact@v7
    end
    
    par SAST Scanning
        Policy->>Scan: Run SAST policy scan<br/>(veracode/uploadandscan-action@v0.2.5)
        Scan->>Scan: Upload to Veracode
        Scan->>Scan: Run policy scan
        Scan->>Results: Get scan results
    end
    
    par Results Processing
        Results->>Results: Convert findings<br/>(veracode-flaws-to-issues@v2.2.26)
        Results->>Results: Convert to SARIF format<br/>(pipeline-scan-results-to-sarif@v2.0.5)
        Results->>Results: Create GitHub issues<br/>(optional)
    end
    
    Results-->>Trigger: Results available
```

---

### Code Analysis Orchestration Flow

```mermaid
graph TD
    A["Code Analysis Workflow<br/>repository_dispatch"] --> B["Call veracode-build-artifact-for-scanning.yml"]
    A --> C["Call veracode-check-run.yml"]
    A --> D["Run Pipeline Scan<br/>veracode-pipeline-scan.yml"]
    A --> E["Run Policy Scan<br/>veracode-policy-scan.yml"]
    
    B --> B1["Call veracode-build-dart.yml<br/>Setup: Java, Android, Flutter"]
    B --> B2["Call veracode-build-php.yml<br/>Setup: PHP build environment"]
    B --> B3["Call veracode-default-build.yml<br/>Setup: Node/NPM build"]
    
    B1 --> X["Build artifact<br/>for scanning"]
    B2 --> X
    B3 --> X
    
    X --> D1["Run pipeline scan<br/>(fast feedback)"]
    X --> E1["Run policy scan<br/>(comprehensive)"]
    
    D --> D1
    E --> E1
    
    D1 --> F["Convert findings<br/>to issues"]
    E1 --> F
    
    F --> G["Publish SARIF report<br/>to GitHub"]
    
    C --> H["Register check run<br/>in GitHub"]
    
    A --> I["Call veracode-clean-up.yml"]
    I --> J["Cleanup workspace<br/>Remove artifacts"]
    
    H --> K["Final Status"]
    G --> K
    J --> K
    
    style A fill:#a8e6cf
    style K fill:#a8e6cf
    style X fill:#ff6b6b
    style D fill:#dda0dd
    style E fill:#dda0dd
```

---

## Version Inventory

### Action Version Ranges

```
GitHub Platform Actions:
  actions/checkout:              v6 (latest)
  actions/setup-java:            v4 (latest)
  actions/download-artifact:     v7 (latest)
  actions/upload-artifact:       v7 (latest)
  flutter-actions/setup-flutter: v2 (latest)
  android-actions/setup-android: v2 (latest)
  octokit/request-action:        v3.0.0 (latest)

Veracode Actions:
  veracode/veracode-sca:                      v2.1.20 (latest)
  veracode/uploadandscan-action:              v0.2.5
  veracode/github-actions-integration-helper: v0.1.13
  veracode/veracode-fix-for-sca:              v0.2.0
  veracode/Veracode-pipeline-scan-action:     v1.0.25
  veracode/container_iac_secrets_scanning:    v1.0.9
  veracode/veracode-flaws-to-issues:          v2.2.26 (latest)
  Veracode/veracode-pipeline-scan-results-to-sarif: v2.0.5 (latest)
```

### Version Consistency Issues

| Issue | Severity | Details |
|-------|----------|---------|
| Inconsistent capitalization | Medium | `veracode/` vs `Veracode/` namespace |
| Helper version outdated | Low | `v0.1.13` may be behind latest |
| Upload-scan version | Low | `v0.2.5` may not be latest |

---

## Summary

### Key Takeaways

1. **Hub Workflows**: Three core workflows that are heavily reused
   - `veracode-check-run.yml` - Called by 5 workflows
   - `veracode-clean-up.yml` - Called by 5 workflows (actually 7+ when counting Build variants)
   - `veracode-build-artifact-for-scanning.yml` - Called by 2 workflows

2. **Action Usage Patterns**:
   - `actions/checkout@v6` appears in 9 workflows
   - Most Veracode actions are used in 3-4 workflows
   - Community actions used only in language-specific builds

3. **Scan Type Coverage**:
   - SAST: Pipeline scan + Policy scan + Sandbox scan
   - SCA: Dedicated SCA workflow
   - IaC/Secrets: Separate IaC scan workflow
   - Remediation: Dedicated fix workflows for SAST and SCA

4. **Call Depth**: Maximum 3 levels of workflow nesting:
   - Level 1: Entry point (dispatch)
   - Level 2: Orchestrator (code-analysis)
   - Level 3: Scanner (pipeline-scan, policy-scan, build-artifact)

5. **Multi-Platform Support**:
   - Windows and Linux compatible
   - Language-specific builds (Dart, PHP, Python, Default)
   - Multi-architecture scanning support

---

**Last Updated**: 2026-12-28  
**Repository**: github-actions-integration  
**Maintainer**: Veracode
