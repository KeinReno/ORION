import { defineConfig } from "@playwright/test";
import { resolve } from "node:path";
import baseConfig from "../../playwright.config";

// Reuse the exact local E2E browser/server/database contract, changing only discovery scope.
const webServer = Array.isArray(baseConfig.webServer)
  ? baseConfig.webServer.map(server => ({
    ...server,
    cwd: typeof server.cwd === "string" ? resolve(process.cwd(), server.cwd) : process.cwd()
  }))
  : baseConfig.webServer;

export default defineConfig({ ...baseConfig, testDir: "./regression", webServer });
