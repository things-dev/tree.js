"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TreeFactory = exports.treeMap = void 0;
const tree_js_1 = require("./tree.js");
/**
 * Always empty. Trees used to be registered here and had to be deleted by hand,
 * but nodes now reference their tree directly, so there is nothing to clean up.
 *
 * @deprecated Will be removed in a future release.
 */
exports.treeMap = new Map();
exports.TreeFactory = {
    create({ nodes, key, childKey, }) {
        return new tree_js_1.Tree({ nodes, key, childKey });
    },
};
//# sourceMappingURL=tree.factory.js.map