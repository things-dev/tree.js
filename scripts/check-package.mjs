// Loads the built package by its own name, the way Node.js users do,
// to catch broken `exports` or import paths that the bun tests cannot see.
import assert from "node:assert/strict";
import { createRequire } from "node:module";

import * as esm from "@thingsinc/treejs";

const require = createRequire(import.meta.url);
const cjs = require("@thingsinc/treejs");

// Direct imports of dist worked before `exports` was added, so keep them working.
for (const path of ["cjs", "cjs/index", "cjs/index.js", "cjs/node"]) {
  require(`@thingsinc/treejs/dist/${path}`);
}
await import("@thingsinc/treejs/dist/esm");

for (const [format, { TreeFactory }] of Object.entries({ esm, cjs })) {
  const tree = TreeFactory.create({
    nodes: [
      { level: 0, data: { id: "root", childId: "child" } },
      { level: 1, data: { id: "child", childId: null } },
    ],
    key: "id",
    childKey: "childId",
  });
  assert.equal(
    tree.findOrThrow((node) => node.isLeaf).getPath("id"),
    "root/child",
  );
  console.log(`${format}: ok`);
}
