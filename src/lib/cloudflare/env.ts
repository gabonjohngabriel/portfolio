import { env } from "cloudflare:workers";

export function getOptionalPublicMediaBaseUrl(): string | undefined {
  const record = env as unknown as Record<string, unknown>;
  const value = record.R2_PUBLIC_BASE_URL;
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : undefined;
}
