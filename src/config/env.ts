import { existsSync } from 'node:fs';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

const BROWSERS = ['chromium', 'firefox', 'webkit'] as const;
export type BrowserName = (typeof BROWSERS)[number];

/**
 * Read a text environment variable.
 * @param name - Variable name, e.g. 'BASE_URL'
 * @param fallback - Value used when the variable is unset or blank, e.g. 'https://demoqa.com'
 * @returns The trimmed value or the fallback
 */
function text(name: string, fallback: string): string {
  const value = process.env[name]?.trim();
  return value ? value : fallback;
}

/**
 * Read a boolean environment variable.
 * @param name - Variable name, e.g. 'HEADLESS'
 * @param fallback - Value used when the variable is unset, e.g. true
 * @returns true for true/1/yes, false for false/0/no
 * @throws Error if the value is anything else
 */
function bool(name: string, fallback: boolean): boolean {
  const value = process.env[name]?.trim().toLowerCase();
  if (!value) return fallback;
  if (['true', '1', 'yes'].includes(value)) return true;
  if (['false', '0', 'no'].includes(value)) return false;
  throw new Error(`${name} must be true or false, got "${value}"`);
}

/**
 * Read a non-negative integer environment variable.
 * @param name - Variable name, e.g. 'WORKERS'
 * @param fallback - Value used when the variable is unset, e.g. 2
 * @returns The parsed number
 * @throws Error if the value is not a non-negative integer
 */
function int(name: string, fallback: number): number {
  const value = process.env[name]?.trim();
  if (!value) return fallback;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0) {
    throw new Error(`${name} must be a non-negative integer, got "${value}"`);
  }
  return parsed;
}

/**
 * Read the BROWSER environment variable.
 * @returns 'chromium' (default), 'firefox' or 'webkit'
 * @throws Error if the value is not one of those
 */
function browser(): BrowserName {
  const value = text('BROWSER', 'chromium').toLowerCase();
  if (!(BROWSERS as readonly string[]).includes(value)) {
    throw new Error(`BROWSER must be one of ${BROWSERS.join(', ')}, got "${value}"`);
  }
  return value as BrowserName;
}

/** Typed configuration read from environment variables (and `.env`), with defaults. */
export const config = {
  baseUrl: text('BASE_URL', 'https://demoqa.com'),
  headless: bool('HEADLESS', true),
  browser: browser(),
  workers: int('WORKERS', 2),
  retries: int('RETRIES', 1),
  reportsDir: text('REPORTS_DIR', 'reports'),
} as const;
