import { beforeEach, describe, expect, test } from "bun:test";

import { byId, createTree, ids, type ItemTree } from "./fixtures";

let tree: ItemTree;

beforeEach(() => {
  tree = createTree();
});

describe("Tree#find", () => {
  test("returns the matching node", () => {
    expect(tree.find(byId("a1"))?.data.name).toBe("name of a1");
  });

  test("returns the first match even if its descendants match too", () => {
    expect(tree.find((node) => node.level >= 1)?.data.id).toBe("a");
  });

  test("stops calling the function after a match", () => {
    const visited: string[] = [];
    tree.find((node) => {
      visited.push(node.data.id);
      return node.data.id === "a";
    });

    expect(visited).toEqual(["root", "a"]);
  });

  test("returns undefined when nothing matches", () => {
    expect(tree.find(byId("missing"))).toBeUndefined();
  });
});

describe("Tree#findOrThrow", () => {
  test("returns the matching node", () => {
    expect(tree.findOrThrow(byId("b1")).level).toBe(2);
  });

  test("throws when nothing matches", () => {
    expect(() => tree.findOrThrow(byId("missing"))).toThrow(
      "Target node not found",
    );
  });
});

describe("Tree#findMany", () => {
  test("returns every match, parents before children", () => {
    expect(ids(tree.findMany((node) => node.level >= 2))).toEqual([
      "a1",
      "a1x",
      "a2",
      "b1",
    ]);
  });

  test("returns an empty array when nothing matches", () => {
    expect(tree.findMany(byId("missing"))).toEqual([]);
  });
});

describe("Tree#flat", () => {
  test("returns every node, parents before children", () => {
    expect(ids(tree.flat())).toEqual([
      "root",
      "a",
      "a1",
      "a1x",
      "a2",
      "b",
      "b1",
    ]);
  });
});
