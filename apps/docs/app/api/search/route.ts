import { createFromSource } from "fumadocs-core/search/server";
import { source } from "@/lib/source";

// Built once at build time and searched in the browser (see `search` in
// app/layout.tsx).
export const revalidate = false;
export const dynamic = "force-static";

export const { staticGET: GET } = createFromSource(source);
