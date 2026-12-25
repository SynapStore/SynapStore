import { isTokenExpiredSafe } from "../state/auth";
import { ApiConfigError, getApiOrigin, isApiConfigured } from "../lib/config";

type FetchOpts = RequestInit & {
  token?: string | null;
};

export const jsonFetch = async <T = any>(path: string, opts: FetchOpts = {}) => {
  if (!isApiConfigured()) {
    throw new ApiConfigError();
  }

  const url = `${getApiOrigin()}${path}`;
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(opts.headers || {}),
  };

  if (opts.token && !isTokenExpiredSafe(opts.token)) {
    if (headers instanceof Headers) {
      headers.set("Authorization", `Bearer ${opts.token}`);
    } else if (Array.isArray(headers)) {
      headers.push(["Authorization", `Bearer ${opts.token}`]);
    } else {
      (headers as Record<string, string>)["Authorization"] =
        `Bearer ${opts.token}`;
    }
  }

  const res = await fetch(url, {
    ...opts,
    headers,
  });

  let body: any = null;
  try {
    body = await res.json();
  } catch {
    /* ignore parse errors */
  }

  if (!res.ok) {
    const message =
      body?.error || body?.message || res.statusText || "Request failed";
    const details = body?.details;
    const code = body?.code;
    const error = new Error(message) as any;
    if (code) error.code = code;
    if (details) error.details = details;
    throw error;
  }

  return body as T;
};
