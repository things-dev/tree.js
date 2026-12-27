import type { Tree } from "./tree.js";
import type { Data } from "./types.js";
export declare class Node<T extends Data> {
    #private;
    /** Depth in the tree. The root is `0`. */
    level: number;
    /** Key of the parent node, or `null` for the root. */
    parentKey: string | null;
    children: Node<T>[];
    data: T;
    isRoot: boolean;
    hasParent: boolean;
    /** Always follows `children`. */
    readonly isLeaf: boolean;
    /** Always follows `children`. */
    readonly hasChildren: boolean;
    constructor({ tree, parent, key, level, data, }: {
        tree: Tree<T>;
        parent?: Node<T>;
        key: string;
        level: number;
        data: T;
    });
    /**
     * Visits this node and its descendants, parents before children.
     * Return `false` from `fn` to stop the whole traversal.
     *
     * @returns `false` if the traversal was stopped, otherwise `true`.
     */
    move(fn: (node: Node<T>) => boolean): boolean;
    /** Returns every matching node below this one. This node itself is not tested. */
    findDescendantNodes(fn: (node: Node<T>) => boolean): Node<T>[];
    /** Returns every matching ancestor, from the parent up to the root. */
    findParentNodes(fn: (node: Node<T>) => boolean): Node<T>[];
    /** Appends a child to this node and returns the child. */
    addChild({ data }: {
        data: T;
    }): Node<T>;
    /** Removes this node, and everything below it, from its parent. Does nothing on the root. */
    drop(): void;
    getParentNode(): Node<T> | undefined;
    /** Returns all ancestors, from the root down to the parent. */
    getAncestorNodes(): Node<T>[];
    /** Joins `data[key]` of every node from the root to this one with `/`. */
    getPath(key: keyof T): string;
    getTree(): Tree<T>;
}
//# sourceMappingURL=node.d.ts.map