/**
 * Test Fixture Utilities
 * Load and manage test data
 */

import path from 'path';
import fs from 'fs';

const FIXTURES_DIR = path.join(__dirname, '..', 'fixtures');

export class FixtureLoader {
  private cache: Map<string, any> = new Map();

  /**
   * Load JSON fixture
   */
  loadJSON(filename: string): any {
    const cacheKey = `json:${filename}`;
    if (this.cache.has(cacheKey)) {
      return JSON.parse(JSON.stringify(this.cache.get(cacheKey)));
    }

    const filepath = path.join(FIXTURES_DIR, filename);
    if (!fs.existsSync(filepath)) {
      throw new Error(`Fixture not found: ${filename} (looked in ${FIXTURES_DIR})`);
    }

    const content = JSON.parse(fs.readFileSync(filepath, 'utf-8'));
    this.cache.set(cacheKey, content);
    return JSON.parse(JSON.stringify(content));
  }

  /**
   * Load text fixture
   */
  loadText(filename: string): string {
    const cacheKey = `text:${filename}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey) as string;
    }

    const filepath = path.join(FIXTURES_DIR, filename);
    if (!fs.existsSync(filepath)) {
      throw new Error(`Fixture not found: ${filename}`);
    }

    const content = fs.readFileSync(filepath, 'utf-8');
    this.cache.set(cacheKey, content);
    return content;
  }

  /**
   * Load YAML-like fixture
   */
  loadYAML(filename: string): string {
    return this.loadText(filename);
  }

  /**
   * Clear cache
   */
  clear(): void {
    this.cache.clear();
  }
}

export const fixtures = new FixtureLoader();

/**
 * Sample package.json objects for different Yarn versions
 */
export const samplePackageJsons = {
  yarnV1: {
    name: 'test-app',
    version: '1.0.0',
    workspaces: ['packages/*'],
    dependencies: {
      lodash: '^4.17.21',
      express: '^4.18.2',
    },
    devDependencies: {
      jest: '^29.0.0',
    },
  },
  yarnV2: {
    name: 'test-app',
    version: '1.0.0',
    packageManager: 'yarn@2.4.3',
    workspaces: ['packages/*'],
    dependencies: {
      lodash: '^4.17.21',
      express: '^4.18.2',
    },
    devDependencies: {
      jest: '^29.0.0',
    },
  },
  yarnV3: {
    name: 'test-app',
    version: '1.0.0',
    packageManager: 'yarn@3.6.0',
    workspaces: ['packages/*'],
    dependencies: {
      lodash: '^4.17.21',
      express: '^4.18.2',
    },
    devDependencies: {
      jest: '^29.0.0',
    },
  },
  yarnV4: {
    name: 'test-app',
    version: '1.0.0',
    packageManager: 'yarn@4.0.0',
    workspaces: ['packages/*'],
    dependencies: {
      lodash: '^4.17.21',
      express: '^4.18.2',
    },
    devDependencies: {
      jest: '^29.0.0',
    },
  },
  yarnV5: {
    name: 'test-app',
    version: '1.0.0',
    packageManager: 'yarn@5.1.0',
    workspaces: ['packages/*'],
    dependencies: {
      lodash: '^4.17.21',
      express: '^4.18.2',
    },
    devDependencies: {
      jest: '^29.0.0',
    },
  },
  yarnV6: {
    name: 'test-app',
    version: '1.0.0',
    packageManager: 'yarn@6.0.0',
    workspaces: ['packages/*'],
    dependencies: {
      lodash: '^4.17.21',
      express: '^4.18.2',
    },
    devDependencies: {
      jest: '^29.0.0',
    },
  },
  pnpm: {
    name: 'test-app',
    version: '1.0.0',
    packageManager: 'pnpm@8.0.0',
    workspaces: ['packages/*'],
    dependencies: {
      lodash: '^4.17.21',
      express: '^4.18.2',
    },
    devDependencies: {
      jest: '^29.0.0',
    },
  },
};
