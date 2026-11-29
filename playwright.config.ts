import { defineConfig } from "@playwright/test";

export const preview = "http://127.0.0.1:3107";
export const configured = "http://127.0.0.1:3108";

const cleanEnv = {
  FLOWKAL_SITE_URL: "", FLOWKAL_INDEXABLE: "false", FLOWKAL_WHATSAPP: "",
  FLOWKAL_LEAD_WEBHOOK: "", FLOWKAL_LEAD_TOKEN: "", FLOWKAL_REDIS_URL: "", FLOWKAL_REDIS_TOKEN: "",
};

export default defineConfig({
  testDir: "./tests",
  testMatch: "**/*.spec.ts",
  outputDir: "test-results",
  use: {
    baseURL: preview,
    trace: "retain-on-failure",
    launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE },
  },
  webServer: [
    { command: "npm run start -- --hostname 127.0.0.1 --port 3107", url: preview, env: cleanEnv },
    {
      command: "npm run start -- --hostname 127.0.0.1 --port 3108", url: configured,
      env: { ...cleanEnv, FLOWKAL_LEAD_WEBHOOK: "https://webhook.example.invalid", FLOWKAL_REDIS_URL: "https://redis.example.invalid", FLOWKAL_REDIS_TOKEN: "local-mock", FLOWKAL_WHATSAPP: "+12025550123" },
    },
  ],
});
