import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/*.test.ts"],
    maxWorkers: 4,
    testTimeout: 30_000,
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/data/**"],
      reporter: ["text-summary", "html", "json-summary"],
      thresholds: { lines: 75, branches: 73, functions: 79, statements: 76 },
    },
  },
});
