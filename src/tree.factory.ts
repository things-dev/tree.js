import { Tree } from "./tree.js";
import type { Data, NodeInput } from "./types.js";

/**
 * Always empty. Trees used to be registered here and had to be deleted by hand,
 * but nodes now reference their tree directly, so there is nothing to clean up.
 *
 * @deprecated Will be removed in a future release.
 */
export const treeMap = new Map<string, unknown>();

export const TreeFactory = {
  create<T extends Data, K extends keyof T & string>({
    nodes,
    key,
    childKey,
  }: {
    nodes: NodeInput<T>[];
    /** Property that identifies a node. */
    key: Exclude<keyof T, K> & string;
    /** Property that points to the key of a child. It is removed from `data`. */
    childKey: K;
  }): Tree<Omit<T, K>> {
    return new Tree<Omit<T, K>>({ nodes, key, childKey });
  },
};
