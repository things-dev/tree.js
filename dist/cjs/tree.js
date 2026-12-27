"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Tree = void 0;
const build_root_js_1 = require("./build-root.js");
class Tree {
    /** Unique id of this tree. */
    treeId;
    root;
    constructor({ nodes, key, childKey, }) {
        this.treeId = createId();
        this.root = (0, build_root_js_1.buildRoot)({ tree: this, nodes, key, childKey });
    }
    /** Returns the first matching node, parents before children. */
    find(fn) {
        let found;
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
    findOrThrow(fn) {
        const node = this.find(fn);
        if (!node) {
            throw new Error("Target node not found");
        }
        return node;
    }
    /** Returns every matching node, parents before children. */
    findMany(fn) {
        return this.flat().filter(fn);
    }
    /** Returns every node as a flat array, parents before children. */
    flat() {
        const nodes = [];
        this.root.move((node) => {
            nodes.push(node);
            return true;
        });
        return nodes;
    }
}
exports.Tree = Tree;
// Not crypto.randomUUID, which browsers only expose on HTTPS pages.
function createId() {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
//# sourceMappingURL=tree.js.map