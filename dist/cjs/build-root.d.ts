import { Node } from "./node.js";
import type { Tree } from "./tree.js";
import type { Data, NodeInput } from "./types.js";
/**
 * Turns the flat rows into linked nodes and returns the root.
 *
 * A node with several children appears as several rows that share the same key,
 * one row per child. The input rows are left untouched.
 */
export declare function buildRoot<T extends Data>({ tree, nodes, key, childKey, }: {
    tree: Tree<T>;
    nodes: NodeInput<T>[];
    key: string;
    childKey: string;
}): Node<T>;
//# sourceMappingURL=build-root.d.ts.map