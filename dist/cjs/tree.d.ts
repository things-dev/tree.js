import type { Node } from "./node.js";
import type { Data, NodeInput } from "./types.js";
export type TreeType<T extends Data> = Tree<T>;
export declare class Tree<T extends Data> {
    /** Unique id of this tree. */
    treeId: string;
    root: Node<T>;
    constructor({ nodes, key, childKey, }: {
        nodes: NodeInput<T>[];
        key: string;
        childKey: string;
    });
    /** Returns the first matching node, parents before children. */
    find(fn: (node: Node<T>) => boolean): Node<T> | undefined;
    /** Same as `find`, but throws if nothing matches. */
    findOrThrow(fn: (node: Node<T>) => boolean): Node<T>;
    /** Returns every matching node, parents before children. */
    findMany(fn: (node: Node<T>) => boolean): Node<T>[];
    /** Returns every node as a flat array, parents before children. */
    flat(): Node<T>[];
}
//# sourceMappingURL=tree.d.ts.map