/**
 * Central runtime configuration.
 * Values come from the process environment with safe local defaults.
 */
export interface AppConfig {
  port: number;
  apiKey: string;
  nodeEnv: string;
}

const DEFAULT_PORT = 3000;
const DEFAULT_API_KEY = 'dev-secret-key';

function readPort(raw: string | undefined): number {
  const parsed = Number.parseInt(raw ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_PORT;
}

export const config: AppConfig = {
  port: readPort(process.env.PORT),
  apiKey: process.env.API_KEY ?? DEFAULT_API_KEY,
  nodeEnv: process.env.NODE_ENV ?? 'development',
};
