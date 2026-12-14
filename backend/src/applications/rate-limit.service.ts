import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const DEFAULT_MAX = 10;
const DEFAULT_WINDOW_MS = 10 * 60 * 1000;

function positiveInt(raw: unknown, fallback: number): number {
  const value = Number(raw);
  return Number.isInteger(value) && value > 0 ? value : fallback;
}

/**
 * 按 IP 的滑动窗口限流：默认每 IP 每 10 分钟最多 10 次成功提交（契约 §3）。
 *
 * 说明：
 * - 在字段校验与蜜罐检查之后、入库之前调用，因此校验失败的请求不占额度；
 * - 内存实现（Map<ip, 时间戳数组>），仅适用于单进程实例；重启即清零；
 * - 可通过 RATE_LIMIT_MAX / RATE_LIMIT_WINDOW_MS 覆盖（默认值即契约要求）。
 */
@Injectable()
export class RateLimitService {
  private readonly max: number;
  private readonly windowMs: number;
  private readonly hits = new Map<string, number[]>();
  private lastSweepAt = 0;

  constructor(config: ConfigService) {
    this.max = positiveInt(config.get<string>('RATE_LIMIT_MAX'), DEFAULT_MAX);
    this.windowMs = positiveInt(
      config.get<string>('RATE_LIMIT_WINDOW_MS'),
      DEFAULT_WINDOW_MS,
    );
  }

  consume(key: string, now: number = Date.now()): RateLimitResult {
    const cutoff = now - this.windowMs;
    const previous = this.hits.get(key) ?? [];
    const recent = previous.filter((timestamp) => timestamp > cutoff);

    if (recent.length >= this.max) {
      this.hits.set(key, recent);
      const oldest = recent[0] ?? now;
      const retryAfterMs = oldest + this.windowMs - now;
      return {
        allowed: false,
        remaining: 0,
        retryAfterSeconds: Math.max(1, Math.ceil(retryAfterMs / 1000)),
      };
    }

    recent.push(now);
    this.hits.set(key, recent);
    this.sweep(now);
    return {
      allowed: true,
      remaining: this.max - recent.length,
      retryAfterSeconds: 0,
    };
  }

  /** 当前 key 在窗口内的已用次数（调试/测试用，不暴露为接口）。 */
  count(key: string, now: number = Date.now()): number {
    const cutoff = now - this.windowMs;
    return (this.hits.get(key) ?? []).filter(
      (timestamp) => timestamp > cutoff,
    ).length;
  }

  /** 清理已过期/空的 IP 记录，避免长期运行后 Map 无限增长。 */
  private sweep(now: number): void {
    if (now - this.lastSweepAt < Math.min(this.windowMs, 60_000)) {
      return;
    }
    this.lastSweepAt = now;
    const cutoff = now - this.windowMs;
    for (const [key, timestamps] of this.hits) {
      const recent = timestamps.filter((timestamp) => timestamp > cutoff);
      if (recent.length === 0) {
        this.hits.delete(key);
      } else {
        this.hits.set(key, recent);
      }
    }
  }
}
