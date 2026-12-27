export type Data = {
    [key: string]: unknown;
};
/** One row of the flat list a tree is built from. */
export type NodeInput<T extends Data> = {
    /** Depth of the node. The first row with level `0` is the root. */
    level: number;
    data: T;
};
/** @deprecated No longer used by the library. Will be removed in a future release. */
export type NodeParam<T extends Data> = NodeInput<T> & {
    parentKey: string | null;
    children: NodeParam<T>[];
};
//# sourceMappingURL=types.d.ts.map