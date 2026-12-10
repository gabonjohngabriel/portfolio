import { defineConfig, devices } from "@playwright/test";

const cleanEnv: Record<string, string> = {};
for (const [key, value] of Object.entries(process.env)) {
  if (
    value !== undefined &&
    key.toLowerCase() !== "http_proxy" &&
    key.toLowerCase() !== "https_proxy"
  ) {
    cleanEnv[key] = value;
  }
}

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  reporter: "list",
  use: {
    baseURL: "http://127.0.0.1:4322",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "npx astro preview --host 127.0.0.1 --port 4322",
    url: "http://127.0.0.1:4322/",
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    env: cleanEnv,
  },
});
