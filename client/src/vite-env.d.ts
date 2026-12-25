/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  readonly VITE_BASE_URL?: string;
  readonly VITE_NOTIFICATION_SERVICE_URL?: string;
  readonly VITE_ENABLE_NOTIFICATIONS?: string;
  readonly VITE_GOOGLE_CLIENT_ID?: string;
  readonly VITE_CLOUDFLARE_SITE_KEY?: string;
  readonly VITE_ASSISTANT_URL?: string;
  readonly VITE_FORECAST_URL?: string;
  readonly VITE_SUPPLIER_UPLOAD_URL?: string;
  readonly VITE_BOT_NAME?: string;
  readonly VITE_FRONTEND_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
