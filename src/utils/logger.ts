/**
 * Minimal structured logger. Keeps log emission in one place so the
 * observability middleware and the rest of the app stay consistent.
 */
type Level = 'INFO' | 'WARN' | 'ERROR';

function emit(level: Level, message: string, meta?: Record<string, unknown>): void {
  const line = `[${new Date().toISOString()}] ${level} ${message}`;
  const payload = meta ? `${line} ${JSON.stringify(meta)}` : line;

  if (level === 'ERROR') {
    console.error(payload);
    return;
  }
  if (level === 'WARN') {
    console.warn(payload);
    return;
  }
  console.log(payload);
}

export const logger = {
  info: (message: string, meta?: Record<string, unknown>) => emit('INFO', message, meta),
  warn: (message: string, meta?: Record<string, unknown>) => emit('WARN', message, meta),
  error: (message: string, meta?: Record<string, unknown>) => emit('ERROR', message, meta),
  /** Raw passthrough — used by the observability middleware which formats its own line. */
  raw: (line: string) => console.log(line),
};
