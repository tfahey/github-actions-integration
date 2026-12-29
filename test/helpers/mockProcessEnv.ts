/**
 * Mock Process Environment Utilities
 * For testing environment-dependent behavior
 */

export class MockProcessEnv {
  private originalEnv: Record<string, string | undefined>;

  constructor() {
    this.originalEnv = { ...process.env };
  }

  /**
   * Set environment variables
   */
  set(key: string, value: string | undefined): void {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }

  /**
   * Set multiple environment variables
   */
  setMultiple(vars: Record<string, string | undefined>): void {
    for (const [key, value] of Object.entries(vars)) {
      this.set(key, value);
    }
  }

  /**
   * Get environment variable
   */
  get(key: string): string | undefined {
    return process.env[key];
  }

  /**
   * Check if environment variable exists
   */
  has(key: string): boolean {
    return key in process.env;
  }

  /**
   * Reset to original state
   */
  restore(): void {
    process.env = { ...this.originalEnv };
  }

  /**
   * Clear all test-added variables
   */
  clear(): void {
    for (const key of Object.keys(process.env)) {
      if (!(key in this.originalEnv)) {
        delete process.env[key];
      }
    }
  }
}

/**
 * Jest before/after helpers for environment mocking
 */
export function withMockEnv(
  vars: Record<string, string | undefined>
): () => void {
  return () => {
    const mockEnv = new MockProcessEnv();
    mockEnv.setMultiple(vars);
    return mockEnv;
  };
}
