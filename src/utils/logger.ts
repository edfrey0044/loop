/**
 * Structured logger · Task 5.1.3
 *
 * JSON-formatted structured logging with levels and request tracing.
 * Minimal, zero-dependency, designed for containerized environments.
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  requestId?: string;
  duration?: number;
  [key: string]: unknown;
}

const LEVEL_ORDER: Record<LogLevel, number> = { debug: 0, info: 1, warn: 2, error: 3 };

let currentLevel: LogLevel = process.env.LOG_LEVEL as LogLevel || (process.env.NODE_ENV === 'production' ? 'info' : 'debug');

export function setLogLevel(level: LogLevel): void {
  currentLevel = level;
}

function shouldLog(level: LogLevel): boolean {
  return LEVEL_ORDER[level] >= LEVEL_ORDER[currentLevel];
}

function format(entry: LogEntry): string {
  return JSON.stringify(entry);
}

export function log(level: LogLevel, message: string, extra: Record<string, unknown> = {}): void {
  if (!shouldLog(level)) return;

  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...extra,
  };

  const output = format(entry);
  if (level === 'error') {
    process.stderr.write(output + '\n');
  } else {
    process.stdout.write(output + '\n');
  }
}

export const logger = {
  debug: (msg: string, extra?: Record<string, unknown>) => log('debug', msg, extra),
  info: (msg: string, extra?: Record<string, unknown>) => log('info', msg, extra),
  warn: (msg: string, extra?: Record<string, unknown>) => log('warn', msg, extra),
  error: (msg: string, extra?: Record<string, unknown>) => log('error', msg, extra),

  /** Log with request context (requestId, duration) */
  request: (requestId: string, method: string, path: string, status: number, duration: number) =>
    log('info', `${method} ${path} ${status}`, { requestId, method, path, status, duration }),

  /** System health snapshot */
  health: (data: Record<string, unknown>) =>
    log('info', 'health snapshot', { event: 'health', ...data }),
};
