import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import * as icons from "simple-icons";
import { domains, folders } from "./recruitment.ts";

test("content: every domain is in exactly one folder and every logo resolves", () => {
  assert.deepEqual(folders.flatMap((f) => f.domains).sort(), domains.map((d) => d.id).sort());
  for (const d of domains) {
    assert.ok(d.logos.length >= 5 && d.logos.length <= 8, `${d.name}: 5–8 logos, has ${d.logos.length}`);
    assert.ok(d.jargon.length >= 5, `${d.name}: at least 5 jargon chips, has ${d.jargon.length}`);
  }
  for (const f of folders) assert.ok(f.domains.length <= 4, `${f.title}: the folder shows at most 4 prints`);
  const slugs = new Set(Object.values(icons).map((i) => i.slug));
  for (const t of domains.flatMap((d) => d.logos)) {
    if (t.si) assert.ok(slugs.has(t.si), `simple-icons has no "${t.si}"`);
    if (t.devicon) assert.ok(existsSync(`public/logos/${t.devicon}.svg`), `missing public/logos/${t.devicon}.svg`);
  }
});
