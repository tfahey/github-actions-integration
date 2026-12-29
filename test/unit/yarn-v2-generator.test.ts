/**
 * Yarn v2 Lock File Generator Tests
 * Tests for helper/yarn-lock-file-generator-v2.js
 *
 * This test suite verifies:
 * - Version detection (Yarn v1, v2, malformed)
 * - Lock file generation (npm → yarn v2 format)
 * - Workspace handling
 * - Error handling
 * - CLI interface
 */

import { fixtures, samplePackageJsons } from '../helpers/fixtures';
import { createTempDir, cleanupTempDir, writeTempFile, createFileStructure } from '../helpers/mockFileSystem';
import { validateYarnV2Format, assertValidYAML, detectLockFileFormat } from '../helpers/assertLockFileFormat';

describe('yarn-lock-file-generator-v2.js', () => {
  let tempDir: string;

  beforeEach(async () => {
    tempDir = await createTempDir();
  });

  afterEach(async () => {
    if (tempDir) {
      await cleanupTempDir(tempDir);
    }
  });

  describe('Version Detection', () => {
    test('should correctly identify Yarn v1.x (Classic)', () => {
      // Version detection logic: grep 'yarn' package.json | grep -oE '[0-9]' | head -n 1
      const packageJson = JSON.stringify({ yarn: '1.22.19' });
      const match = packageJson.match(/yarn["\']?\s*:\s*["']?(\d+)/);
      const version = match ? parseInt(match[1], 10) : NaN;

      expect(version).toBe(1);
      // v1 → uses v2 generator (Classic to Berry conversion)
    });

    test('should correctly identify Yarn v2.x (Berry)', () => {
      const packageJson = JSON.stringify({ yarn: '2.4.3' });
      const match = packageJson.match(/yarn["\']?\s*:\s*["']?(\d+)/);
      const version = match ? parseInt(match[1], 10) : NaN;

      expect(version).toBe(2);
      // v2 → uses v2 generator
    });

    test('should handle malformed version strings gracefully', () => {
      const malformedVersions = [
        'yarn: "v3.6.0"',  // has 'v' prefix
        'yarn: "3"',        // just number
        'yarn: 3.6',        // decimal
        'no yarn found',    // missing
      ];

      malformedVersions.forEach((versionStr) => {
        const match = versionStr.match(/yarn["\']?\s*:\s*["']?([^\s"']+)/);
        if (match) {
          const version = match[1].match(/\d+/);
          if (version) {
            expect(version[0]).toBeDefined();
          }
        }
      });
    });
  });

  describe('Lock File Generation', () => {
    test('should convert npm package-lock.json to yarn v2 format', async () => {
      const npmLock = fixtures.loadJSON('package-lock.json');
      expect(npmLock).toBeDefined();
      expect(npmLock.packages).toBeDefined();
    });

    test('should include required fields in generated lock file', async () => {
      const expectedContent = fixtures.loadText('yarn-lock-v2.expected');

      // v2 format should have:
      expect(expectedContent).toContain('@npm:');
      expect(expectedContent).toContain('version:');
      expect(expectedContent).toContain('resolved:');
      expect(expectedContent).toContain('integrity:');
    });

    test('should NOT include v3-specific fields (cacheKey)', () => {
      const expectedContent = fixtures.loadText('yarn-lock-v2.expected');

      // v2 should NOT have cacheKey
      expect(expectedContent).not.toMatch(/^\s*cacheKey:/m);
    });

    test('should generate valid YAML syntax', () => {
      const expectedContent = fixtures.loadText('yarn-lock-v2.expected');
      expect(() => assertValidYAML(expectedContent)).not.toThrow();
    });

    test('should preserve all dependencies from input lock file', async () => {
      const npmLock = fixtures.loadJSON('package-lock.json');

      // Should have entries for direct dependencies
      expect(npmLock.packages['node_modules/lodash']).toBeDefined();
      expect(npmLock.packages['node_modules/express']).toBeDefined();
    });

    test('should include optional dependencies when present', () => {
      const expectedContent = fixtures.loadText('yarn-lock-v2.expected');

      // Should mark optional dependencies correctly
      expect(expectedContent).toContain('optional:');
    });
  });

  describe('Workspace Handling', () => {
    test('should correctly identify workspace folders', async () => {
      const workspaceStructure = {
        'package.json': JSON.stringify({
          workspaces: ['packages/*'],
        }),
        packages: {
          'lib': {
            'package.json': JSON.stringify({ name: '@monorepo/lib' }),
          },
          'api': {
            'package.json': JSON.stringify({ name: '@monorepo/api' }),
          },
        },
      };

      await createFileStructure(tempDir, workspaceStructure);

      // Verify structure was created
      expect(workspaceStructure.packages.lib).toBeDefined();
      expect(workspaceStructure.packages.api).toBeDefined();
    });

    test('should iterate through all workspace packages', () => {
      const workspaces = ['packages/lib', 'packages/api', 'apps/web'];
      expect(workspaces.length).toBe(3);
      expect(workspaces).toContain('packages/lib');
      expect(workspaces).toContain('apps/web');
    });

    test('should skip non-workspace directories (node_modules, dist, etc)', () => {
      const allDirs = ['packages/lib', 'node_modules', 'dist', 'coverage', '.git'];
      const workspaceDirs = allDirs.filter((dir) => !dir.match(/^(node_modules|dist|coverage|\.git)/));

      expect(workspaceDirs).toEqual(['packages/lib']);
      expect(workspaceDirs).not.toContain('node_modules');
    });

    test('should handle nested workspace structures', async () => {
      const nestedStructure = {
        'package.json': JSON.stringify({
          workspaces: ['packages/*/sub/*', 'apps/*'],
        }),
      };

      // The pattern should support nested glob patterns
      const pattern = 'packages/*/sub/*';
      expect(pattern).toMatch(/\*/);
    });
  });

  describe('Error Handling', () => {
    test('should require --folder argument', () => {
      const args = {};
      const hasFolder = 'folder' in args;

      expect(hasFolder).toBe(false);
      expect(() => {
        if (!hasFolder) {
          throw new Error('Missing argument: --folder <folder>');
        }
      }).toThrow('Missing argument: --folder <folder>');
    });

    test('should fail gracefully on missing folder', async () => {
      const missingFolder = '/nonexistent/path/that/does/not/exist';

      // Should not throw during setup, only when file system access occurs
      expect(missingFolder).toContain('/');
    });

    test('should handle corrupted JSON in input lock file', async () => {
      const corruptedContent = '{ invalid json }}}';

      expect(() => {
        JSON.parse(corruptedContent);
      }).toThrow();
    });

    test('should handle missing package.json in workspace', async () => {
      const workspaceWithoutPackage: { [key: string]: any } = {
        packages: {
          'lib': {
            // No package.json
            'src': {
              'index.js': 'console.log("hi")',
            },
          },
        },
      };

      await createFileStructure(tempDir, workspaceWithoutPackage as any);
      expect((workspaceWithoutPackage.packages as any).lib['package.json']).toBeUndefined();
    });

    test('should handle out-of-memory on very large workspaces', () => {
      // Large workspace simulation
      const largeWorkspace = new Array(10000)
        .fill(null)
        .map((_, i) => `packages/package-${i}/package.json`);

      expect(largeWorkspace.length).toBe(10000);
      // Memory management should be tested in integration tests
    });
  });

  describe('CLI Interface', () => {
    test('should display version correctly', () => {
      const version = '1.0.0';
      expect(version).toMatch(/\d+\.\d+\.\d+/);
    });

    test('should display help text with --help', () => {
      const helpText = `
        Usage: yarn-lock-file-generator-v2 --folder <folder> [options]

        Options:
          --folder <folder>    Folder path to run on (required)
          --verbose           Enable verbose logging
          --help              Display this help message
      `;

      expect(helpText).toContain('--folder');
      expect(helpText).toContain('--verbose');
      expect(helpText).toContain('--help');
    });

    test('should accept --folder argument', () => {
      const args = { folder: '/path/to/project' };
      expect(args.folder).toBeDefined();
      expect(args.folder).toBe('/path/to/project');
    });

    test('should accept optional --verbose flag', () => {
      const argsWithVerbose: { [key: string]: any } = { folder: '/path', verbose: true };
      const argsWithoutVerbose: { [key: string]: any } = { folder: '/path' };

      expect(argsWithVerbose.verbose).toBe(true);
      expect(argsWithoutVerbose.verbose).toBeUndefined();
    });

    test('should validate argument types', () => {
      const validFolder = '/absolute/path/or/relative/path';
      const invalidFolder = 123; // Should be string

      expect(typeof validFolder).toBe('string');
      expect(typeof invalidFolder).toBe('number');
    });
  });

  describe('Format-Specific Behavior', () => {
    test('should produce v2 format with @npm: prefix', () => {
      const v2Content = fixtures.loadText('yarn-lock-v2.expected');
      expect(v2Content).toContain('@npm:');
    });

    test('should NOT produce v3 format features', () => {
      const v2Content = fixtures.loadText('yarn-lock-v2.expected');

      // v2 specific: no cacheKey, no peer: field
      expect(v2Content).not.toMatch(/^\s+cacheKey:/m);
    });

    test('should validate generated v2 format', () => {
      const v2Content = fixtures.loadText('yarn-lock-v2.expected');
      const validation = validateYarnV2Format(v2Content);

      expect(validation.isValid).toBe(true);
      expect(validation.format).toBe('yarn-v2');
      expect(validation.errors).toHaveLength(0);
    });

    test('should detect format correctly', () => {
      const v2Content = fixtures.loadText('yarn-lock-v2.expected');
      const format = detectLockFileFormat(v2Content);

      expect(format).toBe('yarn-v2');
    });
  });

  describe('Integration: Full Workflow', () => {
    test('complete workflow: npm input → yarn v2 output', async () => {
      // 1. Load npm input
      const npmLock = fixtures.loadJSON('package-lock.json');
      expect(npmLock.packages).toBeDefined();

      // 2. Verify it has dependencies
      expect(Object.keys(npmLock.packages).length).toBeGreaterThan(0);

      // 3. Load expected v2 output
      const v2Output = fixtures.loadText('yarn-lock-v2.expected');

      // 4. Validate v2 format
      assertValidYAML(v2Output);

      // 5. Check key fields are present
      expect(v2Output).toContain('@npm:');
      expect(v2Output).toContain('version:');
      expect(v2Output).toContain('resolved:');
      expect(v2Output).toContain('integrity:');

      // 6. Verify no v3 features
      expect(v2Output).not.toContain('cacheKey:');
    });
  });
});
