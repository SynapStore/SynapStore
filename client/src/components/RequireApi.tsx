import type { ReactNode } from "react";
import { isApiConfigured } from "../lib/config";
import ConfigMissing from "../pages/ConfigMissing";

export default function RequireApi({ children }: { children: ReactNode }) {
  if (!isApiConfigured()) {
    return <ConfigMissing />;
  }
  return <>{children}</>;
}
