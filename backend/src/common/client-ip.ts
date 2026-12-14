import type { Request } from 'express';

/**
 * 取客户端 IP：
 * - 反向代理/负载均衡场景优先取 X-Forwarded-For 的第一个地址（也便于本地联调时模拟不同 IP）；
 * - 否则用 Express 的 req.ip / socket.remoteAddress；
 * - 去掉 IPv4-mapped IPv6 前缀（::ffff:127.0.0.1 → 127.0.0.1）。
 *
 * 注意：直连公网部署时 X-Forwarded-For 可被伪造；生产环境请置于可信代理之后，
 * 或改为只信任 req.ip（见 README「限流」说明）。
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers['x-forwarded-for'];
  const rawForwarded = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  let ip =
    rawForwarded?.split(',')[0]?.trim() ||
    request.ip ||
    request.socket?.remoteAddress ||
    'unknown';
  if (ip.startsWith('::ffff:')) {
    ip = ip.slice('::ffff:'.length);
  }
  return ip.slice(0, 64);
}

/** User-Agent（截断到 512 字符，避免异常超长头部撑爆列宽） */
export function getUserAgent(request: Request): string {
  const raw = request.headers['user-agent'];
  const value = Array.isArray(raw) ? raw[0] : raw;
  return typeof value === 'string' ? value.slice(0, 512) : '';
}
