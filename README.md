<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/banner-dark.svg">
  <img alt="Tree.js: flat rows in, a living tree out." src="./assets/banner-light.svg" width="100%">
</picture>

<br><br>

[![npm](https://img.shields.io/npm/v/@thingsinc/treejs?style=flat-square&color=1f7a4a)](https://www.npmjs.com/package/@thingsinc/treejs)
![types included](https://img.shields.io/badge/types-included-3fa66a?style=flat-square)
![zero dependencies](https://img.shields.io/badge/dependencies-0-8cc152?style=flat-square)
[![license](https://img.shields.io/badge/license-MIT-f2b544?style=flat-square)](./LICENSE)

**Build a tree from flat rows, then search, walk and edit it.**

[Install](#install) · [Quick start](#quick-start) · [API](#api) · [Contributing](#contributing)

</div>

---

- 🌱 **Made for database rows.** Pass parent–child rows as they are. No nesting by hand.
- 🔎 **Easy to move around.** Search from the top, or go up and down from any node.
- 🧷 **Typed.** Your own data type is kept on every node.
- 🪶 **Small.** No dependencies. Works in browsers, Node.js and Bun, with ESM and CommonJS.

## Install

```shell
npm install @thingsinc/treejs
```

<details>
<summary>pnpm, yarn, bun</summary>

```shell
pnpm add @thingsinc/treejs
yarn add @thingsinc/treejs
bun add @thingsinc/treejs
```

</details>

## Quick start

Each row holds a node and **one** of its children. A node with two children is simply two rows with the same key.

```ts
import { TreeFactory } from "@thingsinc/treejs";

const tree = TreeFactory.create({
  nodes: [
    { level: 0, data: { id: "bike", childId: "frame", name: "Bike" } },
    { level: 0, data: { id: "bike", childId: "wheel", name: "Bike" } },
    { level: 1, data: { id: "frame", childId: null, name: "Frame" } },
    { level: 1, data: { id: "wheel", childId: "spoke", name: "Wheel" } },
    { level: 2, data: { id: "spoke", childId: null, name: "Spoke" } },
  ],
  key: "id",
  childKey: "childId",
});
```

That gives you this tree:

```mermaid
graph TD
  bike([Bike]) --> frame([Frame])
  bike --> wheel([Wheel])
  wheel --> spoke([Spoke])
```

Now use it:

```ts
const spoke = tree.findOrThrow((node) => node.data.id === "spoke");

spoke.level; // 2
spoke.isLeaf; // true
spoke.getPath("name"); // "Bike/Wheel/Spoke"
spoke.getParentNode()?.data; // { id: "wheel", name: "Wheel" }

const nipple = spoke.addChild({ data: { id: "nipple", name: "Nipple" } });
nipple.getPath("id"); // "bike/wheel/spoke/nipple"

nipple.drop();
spoke.hasChildren; // false
```

## API

### `TreeFactory.create({ nodes, key, childKey })`

| Option     | Description                                                                                    |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `nodes`    | Rows of `{ level, data }`, in any order. The first row with `level: 0` is the root.            |
| `key`      | Property of `data` that identifies a node.                                                     |
| `childKey` | Property of `data` that points to a child, or `null` for none. It is removed from `node.data`. |

Your rows are not modified. It throws if there is no root, if a child has no row of its own, or if the rows form a loop.

### Tree

| Member            | Description                                       |
| ----------------- | ------------------------------------------------- |
| `root`            | The top node.                                     |
| `find(fn)`        | The first matching node, or `undefined`.          |
| `findOrThrow(fn)` | The first matching node. Throws if there is none. |
| `findMany(fn)`    | Every matching node.                              |
| `flat()`          | Every node as a flat array.                       |

Nodes are always visited parents first, then children in order.

### Node

**Properties**

| Member                   | Description                                                                      |
| ------------------------ | -------------------------------------------------------------------------------- |
| `data`                   | Your data, without `childKey`.                                                   |
| `level`                  | The `level` of the row. Nodes added with `addChild` get the parent's level + 1.  |
| `parentKey`              | Key of the parent, or `null` for the root.                                       |
| `children`               | Child nodes.                                                                     |
| `isRoot` / `hasParent`   | Whether the node is the root, or has a parent.                                   |
| `isLeaf` / `hasChildren` | Whether the node has no children, or has some. Updated by `addChild` and `drop`. |

**Look up**

| Member                | Description                                              |
| --------------------- | -------------------------------------------------------- |
| `getParentNode()`     | The parent, or `undefined` for the root.                 |
| `getAncestorNodes()`  | All ancestors, from the root down to the parent.         |
| `findParentNodes(fn)` | Matching ancestors, nearest first.                       |
| `getPath(key)`        | `data[key]` from the root to this node, joined with `/`. |
| `getTree()`           | The tree this node belongs to.                           |

**Look down**

| Member                    | Description                                                       |
| ------------------------- | ----------------------------------------------------------------- |
| `findDescendantNodes(fn)` | Matching nodes below this one.                                    |
| `move(fn)`                | Visits this node and everything below it. Return `false` to stop. |

**Edit**

| Member               | Description                                              |
| -------------------- | -------------------------------------------------------- |
| `addChild({ data })` | Adds a child and returns it.                             |
| `drop()`             | Removes this node and everything below it from the tree. |

### Types

`Tree<T>` and `Node<T>` are exported for your own signatures. `T` is your data without `childKey`.

```ts
import type { Node, Tree } from "@thingsinc/treejs";

type Part = { id: string; name: string };

const label = (node: Node<Part>) => `${node.data.name} (${node.level})`;
const partCount = (tree: Tree<Part>) => tree.flat().length;
```

## Contributing

You need [Bun](https://bun.sh/). The version is in `.tool-versions`, so [asdf](https://asdf-vm.com/) can install it for you.

```shell
bun install
bun test    # run the tests
bun check   # check types
bun lint    # find problems
bun fmt     # format the code
```

<details>
<summary>Release</summary>

1. `bun run build`, then `bun run check:package`
2. Commit `dist`
3. `bun run release`

</details>

## License

[MIT](./LICENSE) © Yuki Shimizu
