// After tsc: writes dist/revisions.json, each constellation's current revision and its history. Run by `pnpm build`.
import { readFileSync, writeFileSync } from "node:fs";

import { readLedger, shippedText } from "./revisions.ts";

const version = (JSON.parse(readFileSync("package.json", "utf8")) as { version: string }).version;
writeFileSync("dist/revisions.json", shippedText(readLedger(), version));
