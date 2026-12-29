/**
 * Mock File System Utilities
 * For testing file I/O without touching disk
 */

import * as fs from 'fs';
import * as path from 'path';
import os from 'os';

export interface MockFileSystemEntry {
  [key: string]: string | MockFileSystemEntry;
}

/**
 * Create a temporary directory for testing
 */
export async function createTempDir(): Promise<string> {
  return new Promise((resolve, reject) => {
    const dir = path.join(os.tmpdir(), `veracode-test-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    fs.mkdir(dir, { recursive: true }, (err) => {
      if (err) reject(err);
      else resolve(dir);
    });
  });
}

/**
 * Clean up temporary directory
 */
export async function cleanupTempDir(dir: string): Promise<void> {
  return new Promise((resolve, reject) => {
    fs.rm(dir, { recursive: true, force: true }, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

/**
 * Write file to temporary directory
 */
export async function writeTempFile(dir: string, filename: string, content: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const filepath = path.join(dir, filename);
    const dirpath = path.dirname(filepath);

    fs.mkdir(dirpath, { recursive: true }, (err) => {
      if (err) {
        reject(err);
        return;
      }

      fs.writeFile(filepath, content, 'utf-8', (err) => {
        if (err) reject(err);
        else resolve(filepath);
      });
    });
  });
}

/**
 * Read file from temporary directory
 */
export async function readTempFile(filepath: string): Promise<string> {
  return new Promise((resolve, reject) => {
    fs.readFile(filepath, 'utf-8', (err, data) => {
      if (err) reject(err);
      else resolve(data);
    });
  });
}

/**
 * Create file structure in temporary directory
 */
export async function createFileStructure(
  baseDir: string,
  structure: MockFileSystemEntry
): Promise<void> {
  const promises: Promise<void>[] = [];

  async function createStructure(dir: string, entry: MockFileSystemEntry): Promise<void> {
    for (const [key, value] of Object.entries(entry)) {
      const filepath = path.join(dir, key);

      if (typeof value === 'string') {
        // It's a file
        await writeTempFile(dir, key, value);
      } else if (typeof value === 'object') {
        // It's a directory
        await new Promise<void>((resolve, reject) => {
          fs.mkdir(filepath, { recursive: true }, (err) => {
            if (err) reject(err);
            else resolve();
          });
        });
        await createStructure(filepath, value);
      }
    }
  }

  await createStructure(baseDir, structure);
}

/**
 * Jest before/after helpers for temp directory
 */
export function withTempDir(testFn: (dir: string) => Promise<void>): () => Promise<void> {
  return async () => {
    const tempDir = await createTempDir();
    try {
      await testFn(tempDir);
    } finally {
      await cleanupTempDir(tempDir);
    }
  };
}
