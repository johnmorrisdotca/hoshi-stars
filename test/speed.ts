import { test } from "vitest";

export const speedTest: ReturnType<typeof test.runIf> = test.runIf(process.env.HOSHI_TEST_SPEED === "1");

/** A shared CI runner takes about four times as long and varies from run to run. */
export function speedBudget(localMs: number): number {
  return localMs * (process.env.CI ? 4 : 1);
}
