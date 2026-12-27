"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildRoot = buildRoot;
const node_js_1 = require("./node.js");
/**
 * Turns the flat rows into linked nodes and returns the root.
 *
 * A node with several children appears as several rows that share the same key,
 * one row per child. The input rows are left untouched.
 */
function buildRoot({ tree, nodes, key, childKey, }) {
    const rootRow = nodes.find((node) => node.level === 0);
    if (!rootRow) {
        throw new Error("Level 0 root node not found");
    }
    const dataByKey = new Map();
    const childKeysByKey = new Map();
    for (const { data } of nodes) {
        dataByKey.set(data[key], omit(data, childKey));
        if (data[childKey]) {
            const childKeys = childKeysByKey.get(data[key]) ?? [];
            childKeys.push(data[childKey]);
            childKeysByKey.set(data[key], childKeys);
        }
    }
    const dataOf = (nodeKey) => {
        const data = dataByKey.get(nodeKey);
        if (!data) {
            throw new Error(`Child node not found: ${String(nodeKey)}`);
        }
        return data;
    };
    for (const childKeys of childKeysByKey.values()) {
        childKeys.forEach(dataOf);
    }
    const root = new node_js_1.Node({ tree, key, data: dataOf(rootRow.data[key]) });
    const stack = [root];
    // Keys from the root to the current node, to detect circular references.
    const path = [];
    const keysOnPath = new Set();
    for (let node = stack.pop(); node; node = stack.pop()) {
        while (path.length > node.level) {
            keysOnPath.delete(path.pop());
        }
        path.push(node.data[key]);
        keysOnPath.add(node.data[key]);
        for (const nodeKey of childKeysByKey.get(node.data[key]) ?? []) {
            if (keysOnPath.has(nodeKey)) {
                throw new Error(`Circular reference detected: ${String(nodeKey)}`);
            }
            stack.push(node.addChild({ data: dataOf(nodeKey) }));
        }
    }
    return root;
}
function omit(data, key) {
    const copy = { ...data };
    delete copy[key];
    return copy;
}
//# sourceMappingURL=build-root.js.map