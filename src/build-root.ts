import { Node } from "./node.js";
import type { Tree } from "./tree.js";
import type { Data, NodeInput } from "./types.js";

/**
 * Turns the flat rows into linked nodes and returns the root.
 *
 * A node with several children appears as several rows that share the same key,
 * one row per child. The input rows are left untouched.
 */
export function buildRoot<T extends Data>({
  tree,
  nodes,
  key,
  childKey,
}: {
  tree: Tree<T>;
  nodes: NodeInput<T>[];
  key: string;
  childKey: string;
}): Node<T> {
  const rootRow = nodes.find((node) => node.level === 0);
  if (!rootRow) {
    throw new Error("Level 0 root node not found");
  }

  const rowByKey = new Map<unknown, NodeInput<T>>();
  const childKeysByKey = new Map<unknown, unknown[]>();
  for (const { level, data } of nodes) {
    rowByKey.set(data[key], { level, data: omit(data, childKey) });
    if (data[childKey]) {
      const childKeys = childKeysByKey.get(data[key]) ?? [];
      childKeys.push(data[childKey]);
      childKeysByKey.set(data[key], childKeys);
    }
  }

  const rowOf = (nodeKey: unknown): NodeInput<T> => {
    const row = rowByKey.get(nodeKey);
    if (!row) {
      throw new Error(`Child node not found: ${String(nodeKey)}`);
    }
    return row;
  };

  for (const childKeys of childKeysByKey.values()) {
    childKeys.forEach(rowOf);
  }

  const { data: rootData } = rowOf(rootRow.data[key]);
  const root = new Node<T>({ tree, key, data: rootData });
  const stack = [{ node: root, depth: 0 }];
  // Keys from the root to the current node, to detect circular references.
  const path: unknown[] = [];
  const keysOnPath = new Set<unknown>();
  for (let entry = stack.pop(); entry; entry = stack.pop()) {
    const { node: parent, depth } = entry;
    while (path.length > depth) {
      keysOnPath.delete(path.pop());
    }
    path.push(parent.data[key]);
    keysOnPath.add(parent.data[key]);

    for (const nodeKey of childKeysByKey.get(parent.data[key]) ?? []) {
      if (keysOnPath.has(nodeKey)) {
        throw new Error(`Circular reference detected: ${String(nodeKey)}`);
      }
      const { level, data } = rowOf(nodeKey);
      const node = parent.addChild({ data });
      node.level = level;
      stack.push({ node, depth: depth + 1 });
    }
  }
  return root;
}

function omit<T extends Data>(data: T, key: string): T {
  const copy = { ...data };
  delete copy[key];
  return copy;
}
