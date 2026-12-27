import { describe, expect, test } from "bun:test";

import { Tree, TreeFactory, treeMap } from "../src";
import { byId, createTree, ids, row, rows } from "./fixtures";

describe("TreeFactory.create", () => {
  test("links rows into a tree, keeping the order of the rows", () => {
    const { root } = createTree();

    expect(root.data.id).toBe("root");
    expect(ids(root.children)).toEqual(["a", "b"]);
    expect(ids(root.children[0]?.children ?? [])).toEqual(["a1", "a2"]);
  });

  test("builds the same tree whatever order the rows are in", () => {
    const paths = (nodes = rows()) =>
      createTree(nodes)
        .flat()
        .map((node) => node.getPath("id"))
        .sort();

    expect(paths(rows().reverse())).toEqual(paths());
  });

  test("builds a tree from a single root row", () => {
    const { root } = createTree([row(0, "root")]);

    expect(root.isRoot).toBe(true);
    expect(root.isLeaf).toBe(true);
  });

  test("removes childKey from data and keeps the rest", () => {
    expect(createTree().root.data).toEqual({
      id: "root",
      name: "name of root",
    });
  });

  test("does not modify the input, so it can be reused", () => {
    const nodes = rows();
    const first = createTree(nodes);
    const second = createTree(nodes);

    expect(nodes).toEqual(rows());
    expect(ids(second.flat())).toEqual(ids(first.flat()));
  });

  test("creates independent trees", () => {
    const first = createTree();
    const second = createTree();

    first.findOrThrow(byId("a")).drop();

    expect(first.treeId).not.toBe(second.treeId);
    expect(first.find(byId("a"))).toBeUndefined();
    expect(second.find(byId("a"))).toBeDefined();
  });

  test("puts a node shared by two parents under both of them", () => {
    const tree = createTree([
      row(0, "root", "a"),
      row(0, "root", "shared"),
      row(1, "a", "shared"),
      row(1, "shared", "leaf"),
      row(2, "leaf"),
    ]);
    const leaves = tree.findMany(byId("leaf"));

    expect(leaves.map((node) => node.getPath("id"))).toEqual([
      "root/a/shared/leaf",
      "root/shared/leaf",
    ]);
  });

  test("keeps the level given in the rows", () => {
    const tree = createTree([row(0, "root", "a"), row(5, "a")]);
    const node = tree.findOrThrow(byId("a"));

    expect(node.level).toBe(5);
    expect(
      node.addChild({ data: { id: "new", name: "name of new" } }).level,
    ).toBe(6);
  });

  test("accepts a key that is only known as a string", () => {
    const key: string = "id";
    const tree = TreeFactory.create({
      nodes: [row(0, "root")],
      key,
      childKey: "childId",
    });

    expect(tree.root.getPath("id")).toBe("root");
  });

  test("uses the data of the last row when rows of a node differ", () => {
    const [first, second] = [row(0, "root", "a"), row(0, "root", "b")];
    second.data.name = "last";
    const tree = createTree([first, second, row(1, "a"), row(1, "b")]);

    expect(tree.root.data.name).toBe("last");
  });

  test("ignores rows that are not reachable from the root", () => {
    const tree = createTree([...rows(), row(1, "orphan")]);

    expect(tree.find(byId("orphan"))).toBeUndefined();
  });

  test("throws when there is no level 0 row", () => {
    expect(() => createTree([])).toThrow("Level 0 root node not found");
    expect(() => createTree([row(1, "a")])).toThrow(
      "Level 0 root node not found",
    );
  });

  test("throws when a child row is missing", () => {
    expect(() => createTree([row(0, "root", "missing")])).toThrow(
      "Child node not found: missing",
    );
  });

  test("throws on a circular reference", () => {
    expect(() =>
      createTree([row(0, "root", "a"), row(1, "a", "b"), row(2, "b", "a")]),
    ).toThrow("Circular reference detected: a");
    expect(() => createTree([row(0, "root", "root")])).toThrow(
      "Circular reference detected: root",
    );
  });

  test("handles a tree deeper than the call stack allows", () => {
    const depth = 20_000;
    const tree = createTree(
      Array.from({ length: depth }, (_, i) =>
        row(i, `n${i}`, i + 1 < depth ? `n${i + 1}` : null),
      ),
    );

    expect(tree.flat()).toHaveLength(depth);
    expect(tree.findOrThrow((node) => node.isLeaf).level).toBe(depth - 1);
  });

  test("throws when key does not exist in data", () => {
    expect(() =>
      TreeFactory.create({
        nodes: rows(),
        key: "nope",
        childKey: "childId",
      }),
    ).toThrow();
  });
});

describe("treeMap", () => {
  test("stays empty, so trees can be garbage collected", () => {
    createTree();

    expect(treeMap.size).toBe(0);
  });
});

describe("new Tree", () => {
  test("works without TreeFactory", () => {
    const tree = new Tree({ nodes: rows(), key: "id", childKey: "childId" });
    const node = tree.findOrThrow((node) => node.data.id === "a1");

    expect(node.getTree()).toBe(tree);
    expect(node.getParentNode()?.data.id).toBe("a");
  });
});
