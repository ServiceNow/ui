import { createFromSource } from "fumadocs-core/search/server";
import { source } from "@/lib/source";

// Static export: the Orama index is written once at build time and searched in
// the browser (see the `search` option of RootProvider in app/layout.tsx).
export const revalidate = false;
export const dynamic = "force-static";

export const { staticGET: GET } = createFromSource(source);
