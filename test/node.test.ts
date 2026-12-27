import { beforeEach, describe, expect, test } from "bun:test";

import { byId, createTree, ids, type ItemTree, row } from "./fixtures";

let tree: ItemTree;

beforeEach(() => {
  tree = createTree();
});

const get = (id: string) => tree.findOrThrow(byId(id));
const item = (id: string) => ({ id, name: `name of ${id}` });

describe("Node properties", () => {
  test.each([
    ["root", 0, null, true, false],
    ["a", 1, "root", false, false],
    ["a1x", 3, "a1", false, true],
  ])("%s", (id, level, parentKey, isRoot, isLeaf) => {
    const node = get(id);

    expect(node.level).toBe(level);
    expect(node.parentKey).toBe(parentKey);
    expect(node.isRoot).toBe(isRoot);
    expect(node.hasParent).toBe(!isRoot);
    expect(node.isLeaf).toBe(isLeaf);
    expect(node.hasChildren).toBe(!isLeaf);
  });

  test("isLeaf and hasChildren follow changes to children", () => {
    const node = get("a2");

    const child = node.addChild({ data: item("new") });
    expect([node.isLeaf, node.hasChildren]).toEqual([false, true]);

    child.drop();
    expect([node.isLeaf, node.hasChildren]).toEqual([true, false]);
  });

  test("are included in JSON and in a copy of the node", () => {
    const leaf = {
      level: 2,
      parentKey: "b",
      data: item("b1"),
      children: [],
      isRoot: false,
      hasParent: true,
      isLeaf: true,
      hasChildren: false,
    };

    expect(JSON.parse(JSON.stringify(get("b")))).toEqual({
      level: 1,
      parentKey: "root",
      data: item("b"),
      children: [leaf],
      isRoot: false,
      hasParent: true,
      isLeaf: false,
      hasChildren: true,
    });
    expect({ ...get("b1") }).toEqual(leaf);
    expect(Object.keys(get("b1"))).toEqual([
      "level",
      "parentKey",
      "children",
      "data",
      "isRoot",
      "isLeaf",
      "hasParent",
      "hasChildren",
    ]);
  });
});

describe("Node#move", () => {
  test("visits this node and its descendants, parents before children", () => {
    const visited: string[] = [];
    const completed = get("a").move((node) => {
      visited.push(node.data.id);
      return true;
    });

    expect(visited).toEqual(["a", "a1", "a1x", "a2"]);
    expect(completed).toBe(true);
  });

  test("stops as soon as the function returns false", () => {
    const visited: string[] = [];
    const completed = tree.root.move((node) => {
      visited.push(node.data.id);
      return node.data.id !== "a1";
    });

    expect(visited).toEqual(["root", "a", "a1"]);
    expect(completed).toBe(false);
  });

  test("visits children added during the traversal", () => {
    const visited: string[] = [];
    get("b").move((node) => {
      visited.push(node.data.id);
      if (node.data.id === "b1") {
        node.addChild({ data: item("b1x") });
      }
      return true;
    });

    expect(visited).toEqual(["b", "b1", "b1x"]);
  });

  test("does not skip siblings when nodes are dropped during the traversal", () => {
    tree.root.move((node) => {
      if (node.level === 1) {
        node.drop();
      }
      return true;
    });

    expect(ids(tree.flat())).toEqual(["root"]);
  });
});

describe("Node#findDescendantNodes", () => {
  test("returns matches below the node, without the node itself", () => {
    expect(ids(get("a").findDescendantNodes(() => true))).toEqual([
      "a1",
      "a1x",
      "a2",
    ]);
  });

  test("returns an empty array when nothing matches", () => {
    expect(get("a").findDescendantNodes(byId("b1"))).toEqual([]);
  });
});

describe("Node#findParentNodes", () => {
  test("returns matching ancestors, nearest first", () => {
    expect(ids(get("a1x").findParentNodes(() => true))).toEqual([
      "a1",
      "a",
      "root",
    ]);
    expect(ids(get("a1x").findParentNodes((node) => node.level === 1))).toEqual(
      ["a"],
    );
  });
});

describe("Node#addChild", () => {
  test("appends the child and returns it", () => {
    const child = get("b").addChild({ data: item("b2") });

    expect(ids(get("b").children)).toEqual(["b1", "b2"]);
    expect(child.level).toBe(2);
    expect(child.parentKey).toBe("b");
    expect(child.getParentNode()).toBe(get("b"));
  });

  test("the new child can have children of its own", () => {
    const grandchild = get("b1")
      .addChild({ data: item("x") })
      .addChild({ data: item("y") });

    expect(grandchild.getPath("id")).toBe("root/b/b1/x/y");
    expect(tree.find(byId("y"))).toBe(grandchild);
  });

  test("works again after children is emptied by assignment", () => {
    const node = get("a");
    node.children = [];
    node.addChild({ data: item("a3") });

    expect(ids(tree.flat())).toEqual(["root", "a", "a3", "b", "b1"]);
  });
});

describe("Node#drop", () => {
  test("removes the node and everything below it", () => {
    get("a").drop();

    expect(ids(tree.flat())).toEqual(["root", "b", "b1"]);
  });

  test("does not remove a sibling when called twice", () => {
    const node = get("a1");
    node.drop();
    node.drop();

    expect(ids(get("a").children)).toEqual(["a2"]);
  });

  test("does nothing on the root", () => {
    tree.root.drop();

    expect(tree.flat()).toHaveLength(7);
  });
});

describe("Node#getParentNode", () => {
  test("returns the parent, or undefined for the root", () => {
    expect(get("a1").getParentNode()).toBe(get("a"));
    expect(tree.root.getParentNode()).toBeUndefined();
  });

  test("returns the right parent when the same key appears more than once", () => {
    // "s" is under both "x" and "xx", and "root/x" is a prefix of "root/xx".
    tree = createTree([
      row(0, "root", "x"),
      row(0, "root", "xx"),
      row(1, "x", "s"),
      row(1, "xx", "s"),
      row(2, "s", "leaf"),
      row(3, "leaf"),
    ]);

    expect(
      tree.findMany(byId("leaf")).map((node) => ids(node.getAncestorNodes())),
    ).toEqual([
      ["root", "x", "s"],
      ["root", "xx", "s"],
    ]);
  });
});

describe("Node#getAncestorNodes", () => {
  test("returns ancestors from the root down to the parent", () => {
    expect(ids(get("a1x").getAncestorNodes())).toEqual(["root", "a", "a1"]);
    expect(tree.root.getAncestorNodes()).toEqual([]);
  });
});

describe("Node#getPath", () => {
  test("joins the given property from the root to the node", () => {
    expect(get("a1").getPath("id")).toBe("root/a/a1");
    expect(get("a").getPath("name")).toBe("name of root/name of a");
  });

  test("has no leading slash for the root", () => {
    expect(tree.root.getPath("id")).toBe("root");
  });
});

describe("Node#getTree", () => {
  test("returns the tree, also from a node added later", () => {
    expect(get("a1x").getTree()).toBe(tree);
    expect(
      get("b")
        .addChild({ data: item("b2") })
        .getTree(),
    ).toBe(tree);
  });
});
