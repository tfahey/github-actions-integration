# Workflow Test Plan - 22 GitHub Actions Workflows

**Project**: Veracode GitHub Actions Integration  
**Objective**: Comprehensive testing of all 22 production workflows  
**Approach**: External test repositories to trigger workflows  
**Status**: Test Plan (Ready for Implementation)

---

## Executive Summary

This document outlines a test plan for the 22 GitHub Actions workflows in this repository. Each workflow handles different aspects of Veracode security scanning (SAST, SCA, IaC, Secrets). Testing requires external repositories to trigger the workflows through the GitHub app integration.

---

## Workflow Categories

### Group 1: SAST Scanning (5 workflows)

| Workflow | Trigger | Purpose | Test Scenario |
|----------|---------|---------|---------------|
| veracode-code-analysis.yml | Push/PR | Full static code analysis | Test with various code types |
| veracode-pipeline-scan.yml | Push/PR | Lightweight pipeline scan | Test fast feedback loop |
| veracode-policy-scan.yml | Push/PR | Policy-based scan | Test policy enforcement |
| veracode-sandbox-scan.yml | PR event | Sandbox environment scan | Test PR-specific scanning |
| binary-ready-veracode-sast-*.yml (3 variants) | Binary ready event | Pre-built binary scanning | Test binary artifact handling |

### Group 2: SCA Scanning (1 workflow)

| Workflow | Trigger | Purpose | Test Scenario |
|----------|---------|---------|---------------|
| veracode-sca-scan.yml | Push/PR | Software composition analysis | Test dependency scanning |

### Group 3: Security & Compliance (3 workflows)

| Workflow | Trigger | Purpose | Test Scenario |
|----------|---------|---------|---------------|
| veracode-iac-secrets-scan.yml | Push/PR | Infrastructure & secrets scan | Test secret detection |
| veracode-fix-for-sast.yml | Workflow dispatch | SAST issue remediation | Test remediation workflow |
| veracode-fix-for-sca.yml | Workflow dispatch | SCA issue remediation | Test dependency fixes |

### Group 4: Build & Packaging (5 workflows)

| Workflow | Trigger | Purpose | Test Scenario |
|----------|---------|---------|---------------|
| veracode-default-build.yml | Auto | Default build process | Test standard build |
| veracode-build-artifact-for-scanning.yml | Auto | Prepare scan artifact | Test artifact creation |
| veracode-build-dart.yml | Auto | Dart language build | Test language-specific build |
| veracode-build-php.yml | Auto | PHP language build | Test language-specific build |
| template-register.yaml | Auto | Register build template | Test template registration |

### Group 5: Housekeeping & Management (3 workflows)

| Workflow | Trigger | Purpose | Test Scenario |
|----------|---------|---------|---------------|
| veracode-metadata.yml | Auto | Create metadata artifact | Test artifact metadata |
| veracode-clean-up.yml | Auto | Cleanup after scan | Test cleanup operations |
| veracode-remove-sandbox.yml | PR close | Remove sandbox environment | Test cleanup on PR close |
| veracode-not-supported.yml | Auto | Handle unsupported repos | Test error handling |
| veracode-check-run.yml | Auto | Check run creation | Test GitHub check status |
| update-cli.yml | Schedule/Manual | Update Veracode CLI | Test CLI updates |

---

## External Test Repository Strategy

### Repository Structure

Create multiple test repositories to simulate different scenarios:

#### Interpreted Languages (Source Code Scanning)
- `veracode-test-nodejs`         - Node.js project - SAST/SCA
- `veracode-test-python`         - Python project - SAST/SCA
- `veracode-test-php`            - PHP project - SAST/SCA
- `veracode-test-dart`           - Dart project - SAST/Build

#### Compiled Languages - Source & Binary (Dual Mode)
- `veracode-test-java`          - Java source + compiled JAR - SAST & Binary scanning
- `veracode-test-dotnet`        - C# .NET source + DLL/EXE - SAST & Binary scanning
- `veracode-test-cpp`           - C++ source + compiled binary - SAST & Binary scanning

#### Special Scenarios
- `veracode-test-secrets`        - Intentional test secrets - IaC/Secrets scan
- `veracode-test-iac`            - Docker/Terraform files - IaC scan
- `veracode-test-monorepo`       - Multiple languages - Full workflow

**Total: 10 Test Repositories**

**Key Design Choice: Combined Source + Binary Repos**

Each compiled language repo (Java, C#, C++) includes:
- ✅ Full source code (for SAST scanning)
- ✅ Compiled binaries/artifacts (for binary scanning)
- ✅ Single trigger workflow in test repo
- ✅ GitHub app selects which scanning path to use

**How it Works:**
- GitHub app detects push/PR event in test repo
- App analyzes repo content to determine scanning mode
- App sends appropriate `repository_dispatch` event:
  - `source-code-pipeline-scan` → triggers SAST workflows
  - `binary-ready-veracode-sast-pipeline-scan` → triggers binary workflows
- Same test repo validates both SAST and binary scanning paths

### Test Repository Characteristics

Each test repo should:
- Have real but simple code
- Include lock files (package-lock.json, yarn.lock, etc.)
- Have known vulnerabilities (for testing detection)
- Include CI/CD workflows that trigger the main repo workflows
- Have configurable `veracode.yml` to test different settings

---

## Test Cases by Workflow

### SAST Workflows

#### TC-SAST-001: veracode-code-analysis.yml - Basic Trigger
**Preconditions**:
- Node.js test repo created
- Push trigger configured

**Steps**:
1. Push code to main branch
2. Verify workflow triggers
3. Verify workflow completes successfully
4. Verify Veracode results available

**Expected Result**: Workflow executes, scan completes, results posted

---

#### TC-SAST-002: veracode-code-analysis.yml - Branch Filtering
**Preconditions**:
- Multiple branch test repo
- Workflow branch filter configured

**Steps**:
1. Push to configured branch (e.g., `main`)
2. Verify workflow runs
3. Push to non-configured branch (e.g., `dev`)
4. Verify workflow does NOT run

**Expected Result**: Branch filter works correctly

---

#### TC-SAST-003: veracode-pipeline-scan.yml - Fast Feedback
**Preconditions**:
- Simple code repo
- Pipeline scan configured for speed

**Steps**:
1. Push code change
2. Measure execution time
3. Verify results available within SLA (< 10 min)
4. Verify fast feedback comments on PR

**Expected Result**: Pipeline scan completes quickly

---

#### TC-SAST-004: veracode-pipeline-scan.yml - Fail on High Severity
**Preconditions**:
- Code with known high-severity vulnerability
- Policy configured to fail on severity

**Steps**:
1. Push vulnerable code
2. Workflow triggers
3. Scan finds vulnerability
4. Workflow fails (exit code 1)

**Expected Result**: Workflow fails as configured

---

#### TC-SAST-005: veracode-policy-scan.yml - Policy Enforcement
**Preconditions**:
- Veracode policy defined
- Policy scan configured

**Steps**:
1. Push code
2. Scan against policy
3. Verify policy violations detected
4. Verify report shows policy status

**Expected Result**: Policy violations reported

---

#### TC-SAST-006: veracode-sandbox-scan.yml - PR Sandboxing
**Preconditions**:
- Sandbox environment configured
- PR trigger enabled

**Steps**:
1. Create PR with code changes
2. Verify workflow triggers
3. Verify sandbox scans PR changes only
4. Verify results posted to PR

**Expected Result**: PR gets scanned in sandbox

---

#### TC-SAST-007: binary-ready-veracode-sast-pipeline-scan.yml - Binary Scanning
**Preconditions**:
- Pre-compiled binary artifact
- Binary upload configured

**Steps**:
1. Upload binary artifact
2. Trigger binary scanning workflow
3. Verify binary scanned (not source)
4. Verify results available

**Expected Result**: Binary scanned successfully

---

#### TC-SAST-008: binary-ready-veracode-sast-policy-scan.yml - Binary Policy Scan
**Preconditions**:
- Binary artifact prepared
- Policy configured

**Steps**:
1. Upload binary
2. Policy scan triggered
3. Verify policy results
4. Verify no source code scan

**Expected Result**: Binary policy scan completes

---

#### TC-SAST-009: binary-ready-veracode-sast-sandbox-scan.yml - Binary Sandbox Scan
**Preconditions**:
- Binary artifact
- Sandbox configured

**Steps**:
1. Upload binary to sandbox
2. Scan completes
3. Verify sandbox results
4. Verify cleanup

**Expected Result**: Binary sandbox scan works

---

### SCA Workflow

#### TC-SCA-001: veracode-sca-scan.yml - Dependency Detection
**Preconditions**:
- Node/Python project with dependencies
- Lock file present (package-lock.json, requirements.txt)

**Steps**:
1. Push code with dependencies
2. SCA workflow triggers
3. Verify dependencies detected
4. Verify vulnerability scan

**Expected Result**: Dependencies scanned for vulnerabilities

---

#### TC-SCA-002: veracode-sca-scan.yml - Multiple Lock File Formats
**Preconditions**:
- Monorepo with npm, pip, gradle, maven

**Steps**:
1. Push monorepo with multiple lock formats
2. SCA triggers
3. Verify all formats detected
4. Verify all dependencies scanned

**Expected Result**: All lock file formats handled

---

#### TC-SCA-003: veracode-sca-scan.yml - Vulnerability Report
**Preconditions**:
- Dependencies with known vulnerabilities

**Steps**:
1. Push code with vulnerable deps
2. SCA completes
3. Verify vulnerabilities reported
4. Verify severity levels assigned

**Expected Result**: Vulnerabilities detected and reported

---

### Security & Compliance Workflows

#### TC-SEC-001: veracode-iac-secrets-scan.yml - Secret Detection
**Preconditions**:
- Repo with intentional test secrets (fake keys)
- IaC files (Terraform, CloudFormation)

**Steps**:
1. Push repo with test secrets
2. IaC/Secrets workflow triggers
3. Verify secrets detected
4. Verify no false positives on comments

**Expected Result**: Secrets and IaC issues detected

---

#### TC-SEC-002: veracode-iac-secrets-scan.yml - IaC Validation
**Preconditions**:
- Terraform/CloudFormation files with issues
- IaC scan enabled

**Steps**:
1. Push IaC with security misconfigurations
2. Workflow scans IaC
3. Verify misconfigurations found
4. Verify recommendations provided

**Expected Result**: IaC issues reported

---

#### TC-SEC-003: veracode-fix-for-sast.yml - Remediation Flow
**Preconditions**:
- SAST issues identified
- Remediation workflow available

**Steps**:
1. Trigger remediation workflow
2. Workflow creates fix suggestions
3. Verify suggestions accurate
4. Verify PR created for fixes

**Expected Result**: Remediation PR created

---

#### TC-SEC-004: veracode-fix-for-sca.yml - Dependency Update
**Preconditions**:
- Vulnerable dependencies
- SCA scan completed

**Steps**:
1. Trigger dependency fix workflow
2. Workflow proposes updates
3. Verify safe versions proposed
4. Verify PR created

**Expected Result**: Dependency update PR created

---

### Build & Packaging Workflows

#### TC-BUILD-001: veracode-default-build.yml - Standard Build
**Preconditions**:
- Simple project with standard build

**Steps**:
1. Push code
2. Default build workflow triggers
3. Verify build completes
4. Verify artifacts created

**Expected Result**: Build succeeds

---

#### TC-BUILD-002: veracode-build-artifact-for-scanning.yml - Artifact Prep
**Preconditions**:
- Scannable project
- Build output prepared

**Steps**:
1. Build runs
2. Artifact prep triggered
3. Verify correct artifact format
4. Verify upload ready

**Expected Result**: Artifact ready for scanning

---

#### TC-BUILD-003: veracode-build-dart.yml - Dart Build
**Preconditions**:
- Dart project
- Dart build configured

**Steps**:
1. Push Dart code
2. Dart build workflow triggers
3. Verify Dart build completes
4. Verify binaries created

**Expected Result**: Dart build succeeds

---

#### TC-BUILD-004: veracode-build-php.yml - PHP Build
**Preconditions**:
- PHP project
- PHP build configured

**Steps**:
1. Push PHP code
2. PHP build workflow triggers
3. Verify PHP build completes
4. Verify package created

**Expected Result**: PHP build succeeds

---

#### TC-BUILD-005: template-register.yaml - Template Registration
**Preconditions**:
- Build template defined
- Template registration enabled

**Steps**:
1. Build runs
2. Template registration triggered
3. Verify template registered
4. Verify reusable in future

**Expected Result**: Template registered

---

### Housekeeping Workflows

#### TC-HOUSE-001: veracode-metadata.yml - Metadata Creation
**Preconditions**:
- Workflow run with metadata

**Steps**:
1. Workflow executes
2. Metadata artifact generated
3. Verify metadata contains run info
4. Verify artifact available

**Expected Result**: Metadata artifact created

---

#### TC-HOUSE-002: veracode-clean-up.yml - Cleanup After Scan
**Preconditions**:
- Scan completed
- Cleanup configured

**Steps**:
1. Scan workflow completes
2. Cleanup triggered
3. Verify temporary files removed
4. Verify resources freed

**Expected Result**: Cleanup completes

---

#### TC-HOUSE-003: veracode-remove-sandbox.yml - PR Sandbox Cleanup
**Preconditions**:
- PR with sandbox scan
- Sandbox configured

**Steps**:
1. Create PR (sandbox created)
2. Scan completes
3. Close PR
4. Verify sandbox removed

**Expected Result**: Sandbox cleaned up on PR close

---

#### TC-HOUSE-004: veracode-not-supported.yml - Unsupported Repo
**Preconditions**:
- Repo type not supported by Veracode

**Steps**:
1. Push to unsupported repo
2. Workflow triggers
3. Verify clear error message
4. Verify no failed scan results

**Expected Result**: User-friendly error message shown

---

#### TC-HOUSE-005: veracode-check-run.yml - GitHub Check Status
**Preconditions**:
- Workflow with check run creation
- GitHub checks enabled

**Steps**:
1. Workflow runs
2. Check run created
3. Verify status shows in PR
4. Verify details link provided

**Expected Result**: Check run shows in GitHub UI

---

#### TC-HOUSE-006: update-cli.yml - CLI Update Check
**Preconditions**:
- Scheduled CLI update enabled

**Steps**:
1. Scheduled update runs
2. CLI version checked
3. If update available, verify notification
4. If up-to-date, verify success

**Expected Result**: CLI status verified

---

## Error Handling Test Cases

#### TC-ERROR-001: Network Failure Recovery
**Steps**:
1. Simulate network timeout during scan
2. Verify workflow handles gracefully
3. Verify retry logic works
4. Verify notification sent

**Expected Result**: Workflow retries and recovers

---

#### TC-ERROR-002: Authentication Failure
**Steps**:
1. Use invalid Veracode credentials
2. Verify clear error message
3. Verify no partial results posted
4. Verify failure logged

**Expected Result**: Clean auth error handling

---

#### TC-ERROR-003: Timeout Handling
**Steps**:
1. Large scan timeout triggers
2. Verify timeout message clear
3. Verify partial results not used
4. Verify retry offered

**Expected Result**: Timeout handled gracefully

---

#### TC-ERROR-004: Invalid Configuration
**Steps**:
1. Push with malformed veracode.yml
2. Verify validation fails
3. Verify error message helpful
4. Verify scanning doesn't proceed

**Expected Result**: Config validation prevents scan

---

## Integration Test Cases

#### TC-INT-001: Full SAST → SCA Flow
**Steps**:
1. Push code to repo
2. SAST workflow triggers
3. SCA workflow triggers
4. Both results available together

**Expected Result**: Both scans complete successfully

---

#### TC-INT-002: Sandbox Scan → Cleanup Flow
**Steps**:
1. Create PR (triggers sandbox)
2. Scan completes
3. Close PR
4. Verify cleanup executes

**Expected Result**: Sandbox lifecycle complete

---

#### TC-INT-003: Multiple Workflow Parallelization
**Steps**:
1. Push triggers multiple workflows
2. Verify workflows run in parallel (not sequentially)
3. Verify resource contention handled
4. Verify all results available

**Expected Result**: Workflows execute efficiently in parallel

---

## Performance Test Cases

#### TC-PERF-001: Pipeline Scan Speed
**Expected**: < 10 minutes
**Steps**: Measure pipeline scan execution time

#### TC-PERF-002: Policy Scan Speed
**Expected**: < 15 minutes
**Steps**: Measure policy scan execution time

#### TC-PERF-003: SCA Scan Speed
**Expected**: < 5 minutes
**Steps**: Measure SCA execution time

#### TC-PERF-004: Large Artifact Handling
**Expected**: Handle 500MB+ artifacts
**Steps**: Test with large binary/artifact

---

## Test Repository Setup

### Repository Naming Convention

```
veracode-test-{language} or veracode-test-{scenario}
  
Examples:
- veracode-test-nodejs        (source code scanning)
- veracode-test-python        (source code scanning)
- veracode-test-java-source   (source code scanning)
- veracode-test-java-binary   (binary scanning)
- veracode-test-dotnet-source (source code scanning)
- veracode-test-dotnet-binary (binary scanning)
- veracode-test-cpp-source    (source code scanning)
- veracode-test-cpp-binary    (binary scanning)
- veracode-test-php           (source code scanning)
- veracode-test-dart          (source code scanning)
- veracode-test-binary-ready  (multi-binary scanning)
- veracode-test-secrets       (secrets detection)
- veracode-test-iac           (infrastructure as code)
- veracode-test-monorepo      (multi-language)
```

### Minimum Repository Contents

#### Source Code Repos (Node, Python, PHP, Dart)

```
test-repo-source/
├── README.md                        # Description of test scenario
├── .github/
│   └── workflows/
│       └── trigger.yml              # Triggers main repo workflows
├── veracode.yml                     # Veracode configuration
├── src/
│   ├── main.js (or .py, .php)      # Sample code
│   └── vulnerable-code.js           # Known vulnerability
├── package.json (or requirements.txt, composer.json, etc)  # Dependencies
└── package-lock.json (or equivalent lock file)  # Locked dependencies
```

#### Java/C#/.NET Source Repos

```
test-repo-java-source/
├── README.md
├── .github/workflows/trigger.yml
├── veracode.yml
├── src/
│   ├── Main.java                    # Main application code
│   ├── Vulnerable.java              # Known vulnerability
│   └── build.xml (or pom.xml)       # Build configuration
├── build.xml (or pom.xml)           # Maven/Gradle config
└── build/                           # Pre-compiled classes (optional)
```

```
test-repo-dotnet-source/
├── README.md
├── .github/workflows/trigger.yml
├── veracode.yml
├── src/
│   ├── Program.cs                   # Main application
│   ├── Vulnerable.cs                # Known vulnerability
│   └── App.csproj                   # Project file
├── App.sln                          # Solution file
└── bin/                             # Pre-compiled binaries (optional)
```

#### C++ Source Repo

```
test-repo-cpp-source/
├── README.md
├── .github/workflows/trigger.yml
├── veracode.yml
├── src/
│   ├── main.cpp                     # Main application
│   ├── vulnerable.cpp               # Known vulnerability
│   └── CMakeLists.txt               # Build configuration
├── Makefile
└── build/                           # Pre-compiled binary (optional)
```

#### Binary Repos (Compiled binaries only)

```
test-repo-java-binary/
├── README.md
├── .github/workflows/trigger.yml
├── veracode.yml
├── build/
│   ├── app.jar                      # Compiled Java archive
│   └── libs/                        # Dependencies
└── build-artifacts/
```

```
test-repo-dotnet-binary/
├── README.md
├── .github/workflows/trigger.yml
├── veracode.yml
├── bin/
│   ├── Release/
│   │   ├── app.exe                  # Compiled .NET executable
│   │   └── app.dll                  # Compiled library
└── build-artifacts/
```

```
test-repo-cpp-binary/
├── README.md
├── .github/workflows/trigger.yml
├── veracode.yml
├── bin/
│   ├── app                          # Linux binary
│   ├── app.exe                      # Windows binary
│   └── app.dylib                    # macOS binary
└── build-artifacts/
```

#### Special Scenario Repos

```
test-repo-secrets/
├── README.md
├── veracode.yml
├── terraform/
│   ├── main.tf                      # IaC with secrets
│   └── variables.tf
├── docker/
│   ├── Dockerfile                   # Docker with hardcoded secrets
│   └── .env.example
├── config/
│   └── aws-config (fake)            # Test secret files
└── src/
    └── app.js                       # Code with embedded secrets
```

```
test-repo-iac/
├── README.md
├── veracode.yml
├── terraform/
│   ├── main.tf                      # Terraform IaC
│   ├── variables.tf
│   └── security-issues.tf
├── cloudformation/
│   ├── template.yaml                # CloudFormation template
│   └── insecure-config.yaml
├── docker/
│   └── Dockerfile
└── kubernetes/
    └── deployment.yaml              # K8s manifest
```

### Trigger Workflow Example

```yaml
name: Trigger Main Repo Workflows

on:
  push:
    branches: [main, develop]
  pull_request:
  workflow_dispatch:

jobs:
  trigger:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Trigger workflows
        env:
          GH_TOKEN: ${{ secrets.GH_TOKEN }}
        run: |
          # This is detected by the GitHub app and triggers
          # workflows in github-actions-integration
          echo "Triggering via GitHub app detection..."
```

---

## Test Execution Schedule

### Phase 1: Initial Setup (Week 1)
- [ ] Create test repositories
- [ ] Configure GitHub app to monitor them
- [ ] Add sample code and configurations
- [ ] Verify trigger mechanism works

### Phase 2: Core Workflow Tests (Week 2-3)
- [ ] Test all 22 workflows individually
- [ ] Document results for each workflow
- [ ] Identify and fix any issues

### Phase 3: Integration Tests (Week 4)
- [ ] Test workflow interactions
- [ ] Test error scenarios
- [ ] Test performance characteristics

### Phase 4: Continuous Testing (Ongoing)
- [ ] Run test suite on schedule
- [ ] Add new test cases as needed
- [ ] Monitor for regressions

---

## Success Criteria

Each workflow test must:
- ✅ Execute without errors
- ✅ Complete within expected time
- ✅ Produce expected outputs
- ✅ Handle errors gracefully
- ✅ Provide clear error messages
- ✅ Not corrupt state on failure
- ✅ Not leave orphaned resources

---

## Tools & Utilities

### For Test Execution

```bash
# Monitor workflow status
gh run list --workflow=test.yml

# Watch active workflow
gh run watch <run-id>

# View workflow logs
gh run view <run-id> --log

# Trigger workflow manually
gh workflow run test.yml

# API trigger
gh api repos/OWNER/REPO/dispatches -f event_type=test-trigger
```

### For Test Repository Setup

```bash
# Clone test repo
git clone https://github.com/tfahey/veracode-test-sast-nodejs

# Make test change
echo "test" >> src/main.js
git add .
git commit -m "test: trigger workflows"
git push

# Monitor workflows
gh run list --repo tfahey/github-actions-integration
```

---

## Risks & Mitigation

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Test repos become stale | Invalid test results | Auto-update deps quarterly |
| Veracode API rate limit | Tests fail | Stagger test execution |
| Sandbox quota exceeded | Tests fail | Clean up aggressively |
| Workflow changes break tests | Test invalidation | Version workflows carefully |
| Test data exposure | Security issue | Use fake credentials only |

---

## Success Metrics

After implementing this test plan:

- ✅ 22/22 workflows have documented test cases
- ✅ All workflows tested in realistic scenarios
- ✅ Error paths tested and validated
- ✅ Performance characteristics known
- ✅ Integration points verified
- ✅ No regressions introduced

---

## Next Steps

1. **Review this test plan** with stakeholders
2. **Create test repositories** (8 initial repos)
3. **Configure GitHub app** to monitor test repos
4. **Implement test cases** starting with critical workflows
5. **Document results** as tests complete
6. **Iterate** based on findings

---

**Document Version**: 1.0  
**Created**: 2026-12-30  
**Status**: Ready for Implementation
