import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { isProtectedPath, PROTECTED_PREFIXES } from "@/lib/supabase/protected-paths";

const dirs = (path: string) =>
  readdirSync(path, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name);

describe("isProtectedPath", () => {
  it.each(["/dashboard", "/admin/users", "/contracts/abc", "/Admin", "/%61dmin", "/api/contracts/x", "/%E0%A4%A"])(
    "protects %s",
    (path) => expect(isProtectedPath(path)).toBe(true),
  );

  it.each(["/", "/olmayan-sayfa", "/freelancerlar", "/freelancerlar/ABC", "/profile/ABC", "/dashboardx"])(
    "leaves %s alone",
    (path) => expect(isProtectedPath(path)).toBe(false),
  );

  it("classifies every route folder, so a new private page cannot ship unguarded", () => {
    const middleware = readFileSync("src/lib/supabase/middleware.ts", "utf8");
    const publicBlock = /const PUBLIC_ROUTES = \[([\s\S]*?)\];/.exec(middleware)?.[1] ?? "";
    const known = new Set([...publicBlock.matchAll(/"(\/[^"]*)"/g)].map((m) => m[1]));
    for (const p of PROTECTED_PREFIXES) known.add(p);

    const segments = dirs("src/app").flatMap((d) =>
      d.startsWith("(") ? dirs(`src/app/${d}`) : [d],
    );
    const unclassified = segments.filter((s) => !known.has(`/${s}`) && s !== "llms.txt");
    expect(unclassified).toEqual([]);
  });
});
