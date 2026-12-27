import { type Node, type Tree, TreeFactory } from "../src";

export type Row = {
  level: number;
  data: { id: string; childId: string | null; name: string };
};
export type ItemTree = Tree<Omit<Row["data"], "childId">>;
export type ItemNode = Node<Omit<Row["data"], "childId">>;

export const row = (
  level: number,
  id: string,
  childId: string | null = null,
): Row => ({ level, data: { id, childId, name: `name of ${id}` } });

/**
 * root
 * ├── a
 * │   ├── a1
 * │   │   └── a1x
 * │   └── a2
 * └── b
 *     └── b1
 */
export const rows = (): Row[] => [
  row(0, "root", "a"),
  row(0, "root", "b"),
  row(1, "a", "a1"),
  row(1, "a", "a2"),
  row(1, "b", "b1"),
  row(2, "a1", "a1x"),
  row(2, "a2"),
  row(2, "b1"),
  row(3, "a1x"),
];

export const createTree = (nodes: Row[] = rows()): ItemTree =>
  TreeFactory.create({ nodes, key: "id", childKey: "childId" });

export const byId = (id: string) => (node: ItemNode) => node.data.id === id;

export const ids = (nodes: ItemNode[]) => nodes.map((node) => node.data.id);
