function trimSlash(value: string): string {
  return value.replace(/\/+$/, "");
}

function readConfiguredApiUrl(): string {
  const fromApi = import.meta.env.VITE_API_URL?.trim() ?? "";
  const fromBase = import.meta.env.VITE_BASE_URL?.trim() ?? "";
  return fromApi || fromBase;
}

/** Express origin, without a trailing slash or /api/v1 suffix. */
export function getApiOrigin(): string {
  const configured = readConfiguredApiUrl();
  if (configured) {
    return trimSlash(configured).replace(/\/api\/v1$/i, "");
  }
  if (import.meta.env.DEV) {
    return "http://localhost:3000";
  }
  return "";
}

export function getApiV1Base(): string {
  const origin = getApiOrigin();
  return origin ? `${origin}/api/v1` : "";
}

export function isApiConfigured(): boolean {
  return Boolean(getApiOrigin());
}

export function getNotificationServiceUrl(): string {
  return trimSlash(import.meta.env.VITE_NOTIFICATION_SERVICE_URL?.trim() ?? "");
}

export function notificationsEnabled(): boolean {
  if (import.meta.env.VITE_ENABLE_NOTIFICATIONS === "false") return false;
  if (import.meta.env.VITE_ENABLE_NOTIFICATIONS === "true") {
    return Boolean(getNotificationServiceUrl());
  }
  return Boolean(getNotificationServiceUrl());
}

export function getAssistantUrl(): string {
  return trimSlash(import.meta.env.VITE_ASSISTANT_URL?.trim() ?? "");
}

export function getForecastUrl(): string {
  return trimSlash(import.meta.env.VITE_FORECAST_URL?.trim() ?? "");
}

export function getSupplierUploadUrl(): string {
  return trimSlash(import.meta.env.VITE_SUPPLIER_UPLOAD_URL?.trim() ?? "");
}

export class ApiConfigError extends Error {
  constructor() {
    super(
      "The API URL is not configured. Set VITE_API_URL to the Express API origin.",
    );
    this.name = "ApiConfigError";
  }
}
