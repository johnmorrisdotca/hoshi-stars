import type { Page } from "@playwright/test";

/** Opens a tab of the front page: sky, explore, more or use. */
export const openTab = (page: Page, id: string): Promise<void> => page.locator(`#tab-${id}`).click();
