import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import * as icons from "simple-icons";
import { domains, folders } from "../content/recruitment.ts";
import { validateApplication } from "./application.ts";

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

const valid = {
  name: "Asha Rao",
  email: " 2205123@KIIT.ac.in ",
  roll: "2205123",
  year: "2nd year",
  branch: "CSE",
  phone: "98765 43210",
  domain1: "webdev",
  domain2: "",
  why: "I want to build the chapter's event sites and run React workshops.",
  github: "https://github.com/asha",
};

test("accepts a valid application and normalises email and phone", () => {
  const { data, errors } = validateApplication(valid);
  assert.deepEqual(errors, {});
  assert.equal(data.email, "2205123@kiit.ac.in");
  assert.equal(data.phone, "9876543210");
});

test("rejects non-college email, same second domain, bad links and short why", () => {
  const { errors } = validateApplication({
    ...valid,
    email: "asha@gmail.com",
    domain2: "webdev",
    linkedin: "javascript:alert(1)",
    why: "short",
  });
  assert.deepEqual(Object.keys(errors).sort(), ["domain2", "email", "linkedin", "why"]);
});

test("requires a valid specialisation only for domains that have them", () => {
  assert.deepEqual(Object.keys(validateApplication({ ...valid, domain1: "growth" }).errors), ["spec1"]);
  assert.deepEqual(Object.keys(validateApplication({ ...valid, domain2: "broadcasting", spec2: "Marketing" }).errors), ["spec2"]);
  const ok = validateApplication({ ...valid, domain1: "growth", spec1: "Marketing", spec2: "Camerawork" });
  assert.deepEqual(ok.errors, {});
  assert.equal(ok.data.spec1, "Marketing");
  assert.equal(ok.data.spec2, ""); // no second domain → stray value dropped
});

test("same domain twice: only with different specialisations", () => {
  const errs = (o: object) => Object.keys(validateApplication({ ...valid, ...o }).errors);
  assert.deepEqual(errs({ domain1: "growth", spec1: "Marketing", domain2: "growth", spec2: "Sponsorships" }), []);
  assert.deepEqual(errs({ domain1: "growth", spec1: "Marketing", domain2: "growth", spec2: "Marketing" }), ["spec2"]);
  assert.deepEqual(errs({ domain1: "webdev", domain2: "webdev" }), ["domain2"]);
});

test("rejects why over 500 chars, unknown domain and non-string input", () => {
  const { errors } = validateApplication({ ...valid, why: "x".repeat(501), domain1: "hacking", phone: 12345 });
  assert.deepEqual(Object.keys(errors).sort(), ["domain1", "phone", "why"]);
});
