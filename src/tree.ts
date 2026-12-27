import { buildRoot } from "./build-root.js";
import type { Node } from "./node.js";
import type { Data, NodeInput } from "./types.js";

export type TreeType<T extends Data> = Tree<T>;

export class Tree<T extends Data> {
  /** Unique id of this tree. */
  treeId: string;
  root: Node<T>;

  constructor({
    nodes,
    key,
    childKey,
  }: {
    nodes: NodeInput<T>[];
    key: string;
    childKey: string;
  }) {
    this.treeId = createId();
    this.root = buildRoot({ tree: this, nodes, key, childKey });
  }

  /** Returns the first matching node, parents before children. */
  find(fn: (node: Node<T>) => boolean): Node<T> | undefined {
    let found: Node<T> | undefined;
    this.root.move((node) => {
      if (fn(node)) {
        found = node;
        return false;
      }
      return true;
    });
    return found;
  }

  /** Same as `find`, but throws if nothing matches. */
  findOrThrow(fn: (node: Node<T>) => boolean): Node<T> {
    const node = this.find(fn);
    if (!node) {
      throw new Error("Target node not found");
    }
    return node;
  }

  /** Returns every matching node, parents before children. */
  findMany(fn: (node: Node<T>) => boolean): Node<T>[] {
    return this.flat().filter(fn);
  }

  /** Returns every node as a flat array, parents before children. */
  flat(): Node<T>[] {
    const nodes: Node<T>[] = [];
    this.root.move((node) => {
      nodes.push(node);
      return true;
    });
    return nodes;
  }
}

// Not crypto.randomUUID, which browsers only expose on HTTPS pages.
function createId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}
