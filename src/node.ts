import type { Tree } from "./tree.js";
import type { Data } from "./types.js";

export class Node<T extends Data> {
  /** Depth in the tree. The root is `0`. */
  level: number;
  /** Key of the parent node, or `null` for the root. */
  parentKey: string | null;
  children: Node<T>[] = [];
  data: T;
  isRoot: boolean;
  hasParent: boolean;
  /** Always follows `children`. */
  declare readonly isLeaf: boolean;
  /** Always follows `children`. */
  declare readonly hasChildren: boolean;

  // Private fields keep these back references out of JSON.stringify and loops.
  #tree: Tree<T>;
  #parent: Node<T> | undefined;
  #key: string;

  constructor({
    tree,
    parent,
    key,
    level,
    data,
  }: {
    tree: Tree<T>;
    parent?: Node<T>;
    key: string;
    level: number;
    data: T;
  }) {
    this.level = level;
    this.parentKey = parent ? (parent.data[key] as string) : null;
    this.data = data;
    this.isRoot = parent === undefined;
    this.hasParent = !this.isRoot;
    // Defined on the instance, not as class getters, so that they are included
    // in JSON.stringify(node) and { ...node }.
    Object.defineProperties(this, {
      isLeaf: { enumerable: true, get: () => this.children.length === 0 },
      hasChildren: { enumerable: true, get: () => this.children.length > 0 },
    });

    this.#tree = tree;
    this.#parent = parent;
    this.#key = key;
  }

  /**
   * Visits this node and its descendants, parents before children.
   * Return `false` from `fn` to stop the whole traversal.
   *
   * @returns `false` if the traversal was stopped, otherwise `true`.
   */
  move(fn: (node: Node<T>) => boolean): boolean {
    // An explicit stack, so that a very deep tree does not overflow the call stack.
    const stack: Node<T>[] = [this];
    for (let node = stack.pop(); node; node = stack.pop()) {
      if (!fn(node)) {
        return false;
      }
      for (const child of [...node.children].reverse()) {
        stack.push(child);
      }
    }
    return true;
  }

  /** Returns every matching node below this one. This node itself is not tested. */
  findDescendantNodes(fn: (node: Node<T>) => boolean): Node<T>[] {
    const results: Node<T>[] = [];
    this.move((node) => {
      if (node !== this && fn(node)) {
        results.push(node);
      }
      return true;
    });
    return results;
  }

  /** Returns every matching ancestor, from the parent up to the root. */
  findParentNodes(fn: (node: Node<T>) => boolean): Node<T>[] {
    return this.getAncestorNodes().reverse().filter(fn);
  }

  /** Appends a child to this node and returns the child. */
  addChild({ data }: { data: T }): Node<T> {
    const child = new Node<T>({
      tree: this.#tree,
      parent: this,
      key: this.#key,
      level: this.level + 1,
      data,
    });
    this.children.push(child);
    return child;
  }

  /** Removes this node, and everything below it, from its parent. Does nothing on the root. */
  drop(): void {
    const siblings = this.#parent?.children ?? [];
    const index = siblings.indexOf(this);
    if (index !== -1) {
      siblings.splice(index, 1);
    }
  }

  getParentNode(): Node<T> | undefined {
    return this.#parent;
  }

  /** Returns all ancestors, from the root down to the parent. */
  getAncestorNodes(): Node<T>[] {
    const ancestors: Node<T>[] = [];
    for (let node = this.#parent; node; node = node.#parent) {
      ancestors.push(node);
    }
    return ancestors.reverse();
  }

  /** Joins `data[key]` of every node from the root to this one with `/`. */
  getPath(key: keyof T): string {
    return [...this.getAncestorNodes(), this]
      .map((node) => node.data[key])
      .join("/");
  }

  getTree(): Tree<T> {
    return this.#tree;
  }
}
