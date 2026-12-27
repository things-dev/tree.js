import { Tree } from "./tree.js";
/**
 * Always empty. Trees used to be registered here and had to be deleted by hand,
 * but nodes now reference their tree directly, so there is nothing to clean up.
 *
 * @deprecated Will be removed in a future release.
 */
export const treeMap = new Map();
export const TreeFactory = {
    create({ nodes, key, childKey, }) {
        return new Tree({ nodes, key, childKey });
    },
};
//# sourceMappingURL=tree.factory.js.map