/**
 * Lock File Format Validation
 * Assert that generated lock files are valid
 */

import * as YAML from 'yaml';

export interface LockFileValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  format: 'yarn-v2' | 'yarn-v3' | 'yarn-v4+' | 'pnpm' | 'unknown';
  packageCount: number;
}

/**
 * Assert lock file is valid YAML
 */
export function assertValidYAML(content: string): void {
  try {
    YAML.parse(content);
  } catch (error) {
    throw new Error(`Invalid YAML format: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/**
 * Assert lock file has required fields
 */
export function assertHasRequiredFields(content: string, fields: string[]): void {
  const errors: string[] = [];

  for (const field of fields) {
    if (!content.includes(field)) {
      errors.push(`Missing required field: ${field}`);
    }
  }

  if (errors.length > 0) {
    throw new Error(`Lock file validation failed:\n${errors.join('\n')}`);
  }
}

/**
 * Detect lock file format
 */
export function detectLockFileFormat(content: string): 'yarn-v2' | 'yarn-v3' | 'yarn-v4+' | 'pnpm' | 'unknown' {
  if (content.includes('lockfileVersion:') && content.includes('cacheKey:')) {
    return 'yarn-v3';
  }

  if (content.includes('@npm:') && content.includes('version:')) {
    // Could be v3 or v4+, but we can't distinguish without deeper analysis
    return 'yarn-v2';
  }

  if (content.includes('resolution:') && content.includes('dependencies:')) {
    return 'pnpm';
  }

  return 'unknown';
}

/**
 * Validate yarn v2 lock file format
 */
export function validateYarnV2Format(content: string): LockFileValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  let packageCount = 0;

  // Check for valid YAML
  try {
    YAML.parse(content);
  } catch (error) {
    errors.push(`Invalid YAML: ${error instanceof Error ? error.message : String(error)}`);
    return { isValid: false, errors, warnings, format: 'yarn-v2', packageCount };
  }

  // Check required fields
  const requiredFields = ['version', 'resolved', 'integrity'];
  for (const field of requiredFields) {
    if (!content.includes(`${field}:`)) {
      errors.push(`Missing required field: ${field}:`);
    }
  }

  // Check @npm: prefix (v2 marker)
  if (!content.includes('@npm:')) {
    warnings.push('No @npm: prefix found - may not be yarn v2 format');
  }

  // Count packages
  packageCount = (content.match(/@npm:/g) || []).length;

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    format: 'yarn-v2',
    packageCount,
  };
}

/**
 * Validate yarn v3 lock file format
 */
export function validateYarnV3Format(content: string): LockFileValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  let packageCount = 0;

  // Check for valid YAML
  try {
    YAML.parse(content);
  } catch (error) {
    errors.push(`Invalid YAML: ${error instanceof Error ? error.message : String(error)}`);
    return { isValid: false, errors, warnings, format: 'yarn-v3', packageCount };
  }

  // Check required fields
  const requiredFields = ['version', 'resolved', 'integrity'];
  for (const field of requiredFields) {
    if (!content.includes(`${field}:`)) {
      errors.push(`Missing required field: ${field}:`);
    }
  }

  // Check v3-specific fields
  if (!content.includes('cacheKey:')) {
    warnings.push('No cacheKey field found - may not be yarn v3 format');
  }

  // Count packages
  packageCount = (content.match(/@npm:/g) || []).length;

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    format: 'yarn-v3',
    packageCount,
  };
}

/**
 * Assert lock file is valid for specific format
 */
export function assertLockFileFormat(
  content: string,
  format: 'yarn-v2' | 'yarn-v3' | 'yarn-v4+' | 'pnpm'
): void {
  let validation: LockFileValidation;

  switch (format) {
    case 'yarn-v2':
      validation = validateYarnV2Format(content);
      break;
    case 'yarn-v3':
    case 'yarn-v4+':
      validation = validateYarnV3Format(content);
      break;
    case 'pnpm':
      // TODO: Add pnpm format validation
      validation = { isValid: true, errors: [], warnings: [], format: 'pnpm', packageCount: 0 };
      break;
  }

  if (!validation.isValid) {
    const errorMessage = validation.errors.join('\n');
    throw new Error(`Lock file validation failed for ${format} format:\n${errorMessage}`);
  }
}
