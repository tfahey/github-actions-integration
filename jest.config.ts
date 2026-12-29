import type { Config } from 'jest';

const config: Config = {
  displayName: 'veracode-integration',
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/test'],
  testMatch: ['<rootDir>/test/**/*.test.ts'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  collectCoverageFrom: [
    'helper/**/*.js',
    '!helper/**/*.bundle.js',
    '!helper/node_modules/**',
    '!**/node_modules/**',
    '!**/dist/**',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'text-summary', 'json', 'lcov', 'html', 'json-summary'],
  coverageThreshold: {
    global: {
      branches: 85,
      functions: 85,
      lines: 85,
      statements: 90,
    },
    './helper/pnpm-helper.js': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 95,
    },
    './helper/yarn-lock-file-generator-v2.js': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 95,
    },
    './helper/yarn-lock-file-generator-v3.js': {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 95,
    },
  },
  testTimeout: 10000,
  verbose: true,
  setupFilesAfterEnv: ['<rootDir>/test/setup.ts'],
};

export default config;
