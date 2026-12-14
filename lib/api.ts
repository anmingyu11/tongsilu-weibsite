/**
 * Thin client for the separated backend API (see docs/api-contract.md).
 * Only the public application endpoint is needed by the apply pages.
 */
import type { ApplicationPayload } from "./apply-options";

/** Base URL is inlined at build time by Next.js (`NEXT_PUBLIC_*`). */
export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:3002/api/v1";

const REQUEST_TIMEOUT_MS = 20000;

export type ApiFieldError = {
  field: string;
  message: string;
};

export type ApplicationCreated = {
  id: string;
  reference: string;
  status?: string;
  intent?: string;
  site?: string;
  createdAt?: string;
};

export type SubmitApplicationResult =
  | { ok: true; application: ApplicationCreated }
  | {
      ok: false;
      kind: "validation";
      errors: ApiFieldError[];
      message?: string;
      status?: number;
    }
  | {
      ok: false;
      kind: "rate" | "network" | "timeout" | "server" | "unexpected";
      message?: string;
      status?: number;
    };

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function readMessage(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    const parts = value.filter((part): part is string => typeof part === "string");
    return parts.length ? parts.join(" ") : undefined;
  }
  return undefined;
}

function parseFieldErrors(body: unknown): ApiFieldError[] {
  const record = asRecord(body);
  if (!record || !Array.isArray(record.errors)) return [];
  const result: ApiFieldError[] = [];
  for (const entry of record.errors) {
    const item = asRecord(entry);
    if (!item) continue;
    const field = typeof item.field === "string" ? item.field : "";
    const message = readMessage(item.message);
    if (field || message) {
      result.push({ field, message: message ?? "" });
    }
  }
  return result;
}

/**
 * POST /applications. Never throws: network, timeout and HTTP failures are
 * normalized into a discriminated result so callers keep the user's input.
 */
export async function submitApplication(
  payload: ApplicationPayload,
): Promise<SubmitApplicationResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(`${API_BASE}/applications`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch {
    if (controller.signal.aborted) {
      return { ok: false, kind: "timeout" };
    }
    return { ok: false, kind: "network" };
  } finally {
    clearTimeout(timeout);
  }

  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }

  if (response.ok) {
    const record = asRecord(body);
    return {
      ok: true,
      application: {
        id: typeof record?.id === "string" ? record.id : "",
        reference: typeof record?.reference === "string" ? record.reference : "",
        status: typeof record?.status === "string" ? record.status : undefined,
        intent: typeof record?.intent === "string" ? record.intent : undefined,
        site: typeof record?.site === "string" ? record.site : undefined,
        createdAt: typeof record?.createdAt === "string" ? record.createdAt : undefined,
      },
    };
  }

  const message = readMessage(asRecord(body)?.message);

  if (response.status === 400) {
    return {
      ok: false,
      kind: "validation",
      errors: parseFieldErrors(body),
      message,
      status: response.status,
    };
  }

  if (response.status === 429) {
    return { ok: false, kind: "rate", message, status: response.status };
  }

  if (response.status >= 500) {
    return { ok: false, kind: "server", message, status: response.status };
  }

  return { ok: false, kind: "unexpected", message, status: response.status };
}
