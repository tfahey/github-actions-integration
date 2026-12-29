import type { Config } from 'jest';

const config: Config = {
  displayName: 'veracode-integration',
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/test'],
  testMatch: ['<rootDir>/test/**/*.test.ts'],
  moduleFileExtensions: ['ts', 'js', 'json'],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'text-summary', 'json', 'lcov', 'html', 'json-summary'],
  testTimeout: 10000,
  verbose: false,
  setupFilesAfterEnv: ['<rootDir>/test/setup.ts'],
};

export default config;
