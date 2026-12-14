import { join } from 'node:path';

export const DEFAULT_PORT = 3002;
export const DEFAULT_ADMIN_TOKEN = 'tongsilu-admin-dev';
export const DEFAULT_CORS_ORIGINS =
  'http://localhost:3300,http://127.0.0.1:3300';
export const DEFAULT_RATE_LIMIT_MAX = 10;
export const DEFAULT_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

/** backend/.env 的绝对路径（无论从哪个 cwd 启动都能读到） */
export const ENV_FILE_PATHS = [
  join(__dirname, '..', '..', '.env.local'),
  join(__dirname, '..', '..', '.env'),
];

function positiveInt(raw: unknown, fallback: number, name: string): number {
  if (raw === undefined || raw === null || String(raw).trim() === '') {
    return fallback;
  }
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} 必须是正整数，当前为: ${String(raw)}`);
  }
  return value;
}

/**
 * ConfigModule 的 validate：启动时尽早暴露配置错误，并归一化默认值。
 * 注意：不修改 DATABASE_URL；Prisma 直接读 process.env。
 */
export function validateEnv(
  config: Record<string, unknown>,
): Record<string, unknown> {
  const port = positiveInt(config.PORT, DEFAULT_PORT, 'PORT');
  if (port > 65535) {
    throw new Error(`PORT 超出范围: ${port}`);
  }

  const databaseUrl = config.DATABASE_URL;
  if (typeof databaseUrl !== 'string' || databaseUrl.trim().length === 0) {
    throw new Error(
      '缺少 DATABASE_URL，请参考 backend/.env.example 配置 PostgreSQL 连接串',
    );
  }

  const rawAdminToken = config.ADMIN_TOKEN;
  const adminToken =
    typeof rawAdminToken === 'string' && rawAdminToken.trim().length > 0
      ? rawAdminToken.trim()
      : DEFAULT_ADMIN_TOKEN;

  const rawCors = config.CORS_ORIGINS;
  const corsOrigins =
    typeof rawCors === 'string' && rawCors.trim().length > 0
      ? rawCors
          .split(',')
          .map((origin) => origin.trim())
          .filter(Boolean)
          .join(',')
      : DEFAULT_CORS_ORIGINS;

  return {
    ...config,
    PORT: String(port),
    DATABASE_URL: databaseUrl.trim(),
    ADMIN_TOKEN: adminToken,
    CORS_ORIGINS: corsOrigins,
    RATE_LIMIT_MAX: positiveInt(
      config.RATE_LIMIT_MAX,
      DEFAULT_RATE_LIMIT_MAX,
      'RATE_LIMIT_MAX',
    ),
    RATE_LIMIT_WINDOW_MS: positiveInt(
      config.RATE_LIMIT_WINDOW_MS,
      DEFAULT_RATE_LIMIT_WINDOW_MS,
      'RATE_LIMIT_WINDOW_MS',
    ),
  };
}
