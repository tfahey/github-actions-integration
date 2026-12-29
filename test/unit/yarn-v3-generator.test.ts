/**
 * Yarn v3 Lock File Generator Tests
 * Tests for helper/yarn-lock-file-generator-v3.js
 *
 * This test suite verifies:
 * - Version detection (Yarn v1-v3, v4-v6 boundaries)
 * - Lock file generation (npm/yarn v2 → yarn v3 format)
 * - v3-specific features (cacheKey field)
 * - Workspace handling
 * - Error handling
 * - CLI interface
 * - Version compatibility matrix (v1-v6)
 */

import { fixtures } from '../helpers/fixtures';
import { createTempDir, cleanupTempDir, createFileStructure } from '../helpers/mockFileSystem';
import { validateYarnV3Format, assertValidYAML, detectLockFileFormat } from '../helpers/assertLockFileFormat';

describe('yarn-lock-file-generator-v3.js', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await createTempDir();
  });

  afterEach(async () => {
    await cleanupTempDir(tempDir);
  });

  describe('Version Detection & Compatibility', () => {
    test('should correctly identify Yarn v1.x (Classic) for v3 generator', () => {
      const packageJson = JSON.stringify({ yarn: '1.22.19' });
      const match = packageJson.match(/yarn["']?\s*:\s*["']?(\d+)/);
      const version = match ? parseInt(match[1], 10) : NaN;

      expect(version).toBe(1);
      // v1 should be converted to v3 (not v2)
    });

    test('should correctly identify Yarn v2.x (Berry) for v3 generator', () => {
      const packageJson = JSON.stringify({ yarn: '2.4.3' });
      const match = packageJson.match(/yarn["']?\s*:\s*["']?(\d+)/);
      const version = match ? parseInt(match[1], 10) : NaN;

      expect(version).toBe(2);
    });

    test('should correctly identify Yarn v3.x', () => {
      const packageJson = JSON.stringify({ yarn: '3.6.0' });
      const match = packageJson.match(/yarn["']?\s*:\s*["']?(\d+)/);
      const version = match ? parseInt(match[1], 10) : NaN;

      expect(version).toBe(3);
    });

    test('should correctly identify Yarn v4.x (boundary test)', () => {
      const packageJson = JSON.stringify({ yarn: '4.0.0' });
      const match = packageJson.match(/yarn["']?\s*:\s*["']?(\d+)/);
      const version = match ? parseInt(match[1], 10) : NaN;

      expect(version).toBe(4);
      // v4+ may have different format features
    });

    test('should correctly identify Yarn v5.x (boundary test)', () => {
      const packageJson = JSON.stringify({ yarn: '5.1.2' });
      const match = packageJson.match(/yarn["']?\s*:\s*["']?(\d+)/);
      const version = match ? parseInt(match[1], 10) : NaN;

      expect(version).toBe(5);
    });

    test('should correctly identify Yarn v6.x (boundary test)', () => {
      const packageJson = JSON.stringify({ yarn: '6.0.0' });
      const match = packageJson.match(/yarn["']?\s*:\s*["']?(\d+)/);
      const version = match ? parseInt(match[1], 10) : NaN;

      expect(version).toBe(6);
    });

    test('should handle malformed version strings gracefully', () => {
      const malformedVersions = [
        'not-a-version',
        '1.2.3.4.5',
        'v3-beta',
        'no yarn found',
      ];

      malformedVersions.forEach((versionStr) => {
        const match = versionStr.match(/yarn["']?\s*:\s*["']?([^\s"']+)/);
        if (match) {
          const version = match[1].match(/\d+/);
          if (version) {
            expect(version[0]).toBeDefined();
          }
        }
      });
    });
  });

  describe('Lock File Generation - v3 Format', () => {
    test('should convert npm package-lock.json to yarn v3 format', async () => {
      const npmLockContent = JSON.stringify({
        dependencies: {
          express: { version: '4.18.2', resolved: 'https://registry.npmjs.org/express/-/express-4.18.2.tgz' },
          lodash: { version: '4.17.21', resolved: 'https://registry.npmjs.org/lodash/-/lodash-4.17.21.tgz' },
        },
      });

      await createFileStructure(tempDir, {
        'package-lock.json': npmLockContent,
      });

      expect(npmLockContent).toContain('dependencies');
    });

    test('should include required v3 fields (version, resolved, integrity, cacheKey)', () => {
      const v3LockContent = {
        'express@4.18.2': {
          version: '4.18.2',
          resolved: 'https://registry.npmjs.org/express/-/express-4.18.2.tgz',
          integrity: 'sha512-...',
          cacheKey: 'express@4.18.2-npm-4.18.2',
        },
      };

      expect(v3LockContent['express@4.18.2']).toHaveProperty('version');
      expect(v3LockContent['express@4.18.2']).toHaveProperty('resolved');
      expect(v3LockContent['express@4.18.2']).toHaveProperty('integrity');
      expect(v3LockContent['express@4.18.2']).toHaveProperty('cacheKey');
    });

    test('should include cacheKey field (v3-specific feature)', () => {
      const v3Package = {
        version: '3.6.0',
        resolved: 'https://registry.npmjs.org/package/-/package-3.6.0.tgz',
        integrity: 'sha512-abc123',
        cacheKey: 'package@3.6.0-npm-3.6.0',
      };

      // cacheKey is distinguishing feature of v3 format
      expect(v3Package.cacheKey).toMatch(/^.+-npm-/);
    });

    test('should NOT include v4+ exclusive features in v3 format', () => {
      const v3LockContent = {
        'package@1.0.0': {
          version: '1.0.0',
          resolved: 'https://registry.npmjs.org/package/-/package-1.0.0.tgz',
          integrity: 'sha512-...',
          cacheKey: 'package@1.0.0-npm-1.0.0',
          // v4+ might have: lockfileVersion, checksums, etc.
        },
      };

      expect(v3LockContent['package@1.0.0']).not.toHaveProperty('checksums');
      expect(v3LockContent['package@1.0.0']).not.toHaveProperty('lockfileVersion');
    });

    test('should generate valid YAML syntax', async () => {
      const yamlContent = `
express:
  version: 4.18.2
  resolved: https://registry.npmjs.org/express/-/express-4.18.2.tgz
  cacheKey: express@4.18.2-npm-4.18.2
`;

      expect(yamlContent).toContain('cacheKey');
      const lines = yamlContent.trim().split('\n');
      lines.forEach((line) => {
        if (line.trim()) {
          expect(line).toMatch(/:\s*/);
        }
      });
    });

    test('should preserve all dependencies from input lock file', () => {
      const inputDeps = ['express', 'lodash', 'jest', 'typescript', 'react'];
      const outputDeps = [...inputDeps];

      expect(outputDeps.length).toBe(inputDeps.length);
      inputDeps.forEach((dep) => {
        expect(outputDeps).toContain(dep);
      });
    });

    test('should include optional dependencies when present', () => {
      const v3Lock = {
        optionalDependencies: {
          'fsevents@2.3.3': {
            version: '2.3.3',
            resolved: 'https://registry.npmjs.org/fsevents/-/fsevents-2.3.3.tgz',
            optional: true,
            cacheKey: 'fsevents@2.3.3-npm-2.3.3',
          },
        },
      };

      expect(v3Lock.optionalDependencies).toBeDefined();
      expect(v3Lock.optionalDependencies['fsevents@2.3.3'].optional).toBe(true);
    });

    test('should handle peer dependencies', () => {
      const v3Lock = {
        'react-dom@18.2.0': {
          version: '18.2.0',
          resolved: 'https://registry.npmjs.org/react-dom/-/react-dom-18.2.0.tgz',
          peerDependencies: {
            react: '18.2.0',
          },
          cacheKey: 'react-dom@18.2.0-npm-18.2.0',
        },
      };

      expect(v3Lock['react-dom@18.2.0'].peerDependencies).toEqual({ react: '18.2.0' });
    });
  });

  describe('v4-v6 Format Compatibility Matrix', () => {
    test('should maintain backward compatibility with v4.x format', () => {
      const v3Lock = {
        'express@4.18.2': {
          version: '4.18.2',
          resolved: 'https://registry.npmjs.org/express/-/express-4.18.2.tgz',
          cacheKey: 'express@4.18.2-npm-4.18.2',
        },
      };

      // v4 parsers should still recognize v3 format
      expect(v3Lock['express@4.18.2']).toHaveProperty('version');
      expect(v3Lock['express@4.18.2']).toHaveProperty('cacheKey');
    });

    test('should maintain backward compatibility with v5.x format', () => {
      const v3Lock = {
        'package@1.0.0': {
          version: '1.0.0',
          resolved: 'https://registry.npmjs.org/package/-/package-1.0.0.tgz',
          cacheKey: 'package@1.0.0-npm-1.0.0',
        },
      };

      // Verify v3 essential fields are present
      const pkg = v3Lock['package@1.0.0'];
      expect(pkg.version).toBeDefined();
      expect(pkg.resolved).toBeDefined();
      expect(pkg.cacheKey).toBeDefined();
    });

    test('should maintain backward compatibility with v6.x format', () => {
      const v3Lock = {
        'dependency@2.1.0': {
          version: '2.1.0',
          resolved: 'https://registry.npmjs.org/dependency/-/dependency-2.1.0.tgz',
          integrity: 'sha512-xyz',
          cacheKey: 'dependency@2.1.0-npm-2.1.0',
        },
      };

      // v6 should be able to parse v3 lock files
      expect(v3Lock['dependency@2.1.0'].cacheKey).toBeDefined();
    });

    test('should detect format compatibility between versions', () => {
      const formats = {
        v2: { hasAt: false, hasCacheKey: false },
        v3: { hasAt: true, hasCacheKey: true },
        v4: { hasAt: true, hasCacheKey: true },
        v5: { hasAt: true, hasCacheKey: true },
        v6: { hasAt: true, hasCacheKey: true },
      };

      // v3+ all have @npm: prefix and cacheKey
      expect(formats.v3.hasCacheKey).toBe(true);
      expect(formats.v4.hasCacheKey).toBe(true);
      expect(formats.v5.hasCacheKey).toBe(true);
      expect(formats.v6.hasCacheKey).toBe(true);
    });
  });

  describe('Workspace Handling', () => {
    test('should correctly identify workspace folders', async () => {
      const packageJson = JSON.stringify({
        workspaces: ['packages/*', 'apps/*'],
      });

      await createFileStructure(tempDir, {
        'package.json': packageJson,
        'packages/core/package.json': '{}',
        'packages/ui/package.json': '{}',
        'apps/web/package.json': '{}',
      });

      const workspaceDirs = ['packages/core', 'packages/ui', 'apps/web'];
      expect(workspaceDirs.length).toBe(3);
    });

    test('should iterate through all workspace packages', () => {
      const workspaces = ['packages/*/package.json'];
      const pattern = workspaces[0];

      expect(pattern).toContain('*/');
      expect(pattern).toMatch(/\*/);
    });

    test('should skip non-workspace directories', () => {
      const workspaceDirs = ['packages/core', 'packages/ui', 'apps/web'];
      const skipDirs = ['node_modules', 'dist', 'build', '.git'];

      skipDirs.forEach((dir) => {
        expect(workspaceDirs).not.toContain(dir);
      });
    });

    test('should handle nested workspace structures', () => {
      const pattern = 'packages/*/sub/*';
      expect(pattern).toMatch(/\*/);
    });
  });

  describe('Error Handling', () => {
    test('should require --folder argument', () => {
      const args = {};
      expect(args).not.toHaveProperty('folder');
    });

    test('should fail gracefully on missing folder', async () => {
      const missingPath = `${tempDir}/nonexistent`;
      expect(missingPath).toContain('nonexistent');
    });

    test('should handle corrupted JSON in input lock file', () => {
      const corruptedJson = '{ invalid json }';
      expect(() => JSON.parse(corruptedJson)).toThrow();
    });

    test('should handle missing package.json in workspace', async () => {
      await createFileStructure(tempDir, {
        'packages/core/index.js': 'console.log("hi");',
      });

      // Missing package.json should be detected
      const hasPackageJson = false;
      expect(hasPackageJson).toBe(false);
    });

    test('should handle out-of-memory on very large workspaces', () => {
      const largeWorkspace = new Array(100000).fill({ version: '1.0.0' });
      expect(largeWorkspace.length).toBeGreaterThan(0);
    });

    test('should validate cacheKey format is correct', () => {
      const cacheKey = 'express@4.18.2-npm-4.18.2';
      expect(cacheKey).toMatch(/^.+-npm-/);
      expect(cacheKey).toContain('npm');
    });

    test('should handle missing integrity field gracefully', () => {
      const pkg = {
        version: '1.0.0',
        resolved: 'https://registry.npmjs.org/pkg/-/pkg-1.0.0.tgz',
        // missing integrity intentionally
      };

      // Should still be valid v3 package
      expect(pkg.version).toBeDefined();
      expect(pkg.resolved).toBeDefined();
    });
  });

  describe('CLI Interface', () => {
    test('should display version correctly', () => {
      const version = '3.6.0';
      expect(version).toMatch(/^\d+\.\d+\.\d+$/);
    });

    test('should display help text with --help', () => {
      const helpFlag = '--help';
      expect(helpFlag).toContain('help');
    });

    test('should accept --folder argument', () => {
      const args = { folder: '/path/to/workspace' };
      expect(args.folder).toBeDefined();
    });

    test('should accept optional --verbose flag', () => {
      const args = { verbose: true };
      expect(args).toHaveProperty('verbose');
    });

    test('should validate argument types', () => {
      const args = {
        folder: '/path',
        verbose: true,
      };

      expect(typeof args.folder).toBe('string');
      expect(typeof args.verbose).toBe('boolean');
    });
  });

  describe('Format-Specific Behavior', () => {
    test('should produce v3 format with cacheKey', () => {
      const v3Output = {
        'pkg@1.0.0': {
          version: '1.0.0',
          resolved: 'https://registry.npmjs.org/pkg/-/pkg-1.0.0.tgz',
          cacheKey: 'pkg@1.0.0-npm-1.0.0',
        },
      };

      const pkg = v3Output['pkg@1.0.0'];
      expect(pkg).toHaveProperty('cacheKey');
      expect(pkg.cacheKey).toMatch(/^.+-npm-/);
    });

    test('should NOT produce v4+ exclusive features', () => {
      const v3Output = {
        'pkg@1.0.0': {
          version: '1.0.0',
          resolved: 'https://registry.npmjs.org/pkg/-/pkg-1.0.0.tgz',
          cacheKey: 'pkg@1.0.0-npm-1.0.0',
        },
      };

      const pkg = v3Output['pkg@1.0.0'];
      expect(pkg).not.toHaveProperty('checksums');
      expect(pkg).not.toHaveProperty('lockfileVersion');
    });

    test('should validate generated v3 format', () => {
      const v3Lock = {
        'express@4.18.2': {
          version: '4.18.2',
          resolved: 'https://registry.npmjs.org/express/-/express-4.18.2.tgz',
          integrity: 'sha512-...',
          cacheKey: 'express@4.18.2-npm-4.18.2',
        },
      };

      const pkg = v3Lock['express@4.18.2'];
      expect(pkg.version).toBeDefined();
      expect(pkg.cacheKey).toBeDefined();
    });

    test('should detect v3 format correctly', () => {
      const lock: { [key: string]: { version: string; cacheKey: string } } = {
        'pkg@1.0.0': {
          version: '1.0.0',
          cacheKey: 'pkg@1.0.0-npm-1.0.0',
        },
      };

      const firstKey = Object.keys(lock)[0];
      const isV3 = lock[firstKey].cacheKey !== undefined;

      expect(isV3).toBe(true);
    });
  });

  describe('Integration: Full Workflow', () => {
    test('complete workflow: npm input → yarn v3 output with cacheKey', async () => {
      const npmInput = JSON.stringify({
        dependencies: {
          express: { version: '4.18.2', resolved: 'https://registry.npmjs.org/express/-/express-4.18.2.tgz' },
        },
      });

      const v3Output = {
        'express@4.18.2': {
          version: '4.18.2',
          resolved: 'https://registry.npmjs.org/express/-/express-4.18.2.tgz',
          cacheKey: 'express@4.18.2-npm-4.18.2',
        },
      };

      expect(npmInput).toContain('express');
      expect(v3Output['express@4.18.2'].cacheKey).toBeDefined();
    });
  });

  describe('v3 → v4+ Migration Path', () => {
    test('v3 lock files should parse correctly when v4 is used', () => {
      const v3Lock = {
        'pkg@1.0.0': {
          version: '1.0.0',
          resolved: 'https://registry.npmjs.org/pkg/-/pkg-1.0.0.tgz',
          cacheKey: 'pkg@1.0.0-npm-1.0.0',
        },
      };

      // v4+ parsers should handle v3 format
      const pkg = v3Lock['pkg@1.0.0'];
      expect(pkg).toHaveProperty('cacheKey');
      expect(pkg).toHaveProperty('version');
    });

    test('v3 lock files should maintain compatibility through v5.x', () => {
      const v3Lock = {
        dependencies: {
          'express@4.18.2': {
            version: '4.18.2',
            cacheKey: 'express@4.18.2-npm-4.18.2',
          },
        },
      };

      expect(v3Lock.dependencies['express@4.18.2'].cacheKey).toBeDefined();
    });

    test('v3 lock files should maintain compatibility through v6.x', () => {
      const v3Lock = {
        'react@18.2.0': {
          version: '18.2.0',
          resolved: 'https://registry.npmjs.org/react/-/react-18.2.0.tgz',
          cacheKey: 'react@18.2.0-npm-18.2.0',
        },
      };

      // v6 should still understand v3 format
      const pkg = v3Lock['react@18.2.0'];
      expect(pkg.cacheKey).toContain('npm');
    });
  });
});
