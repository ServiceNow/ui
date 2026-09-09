#!/usr/bin/env tsx
/** Runs the shared staleness check — see `checkDocsContent` for details. */

import { checkDocsContent } from "../../../scripts/docs-markdown-lib.mts";

checkDocsContent();
