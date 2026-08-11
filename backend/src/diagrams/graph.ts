import { BadRequestException } from '@nestjs/common';

export const GRAPH_VERSION = 1;
export const MAX_NODES = 300;
export const MAX_EDGES = 600;

export type GraphNode = {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: { label: string; kind: string };
};
export type GraphEdge = {
  id: string;
  source: string;
  target: string;
  label?: string;
};
export type Graph = { version: number; nodes: GraphNode[]; edges: GraphEdge[] };

export const emptyGraph = (): Graph => ({
  version: GRAPH_VERSION,
  nodes: [],
  edges: [],
});

/**
 * The graph is stored as jsonb, so it is the one place untrusted structure
 * reaches the database. Caps bound both storage and the render cost the
 * frontend pays on load; dangling edges would break the canvas.
 */
export function validateGraph(input: unknown): Graph {
  const g = input as Partial<Graph> | null;
  if (!g || typeof g !== 'object')
    throw new BadRequestException('graph must be an object');
  if (g.version !== GRAPH_VERSION) {
    throw new BadRequestException(`graph.version must be ${GRAPH_VERSION}`);
  }
  if (!Array.isArray(g.nodes) || !Array.isArray(g.edges)) {
    throw new BadRequestException('graph.nodes and graph.edges must be arrays');
  }
  if (g.nodes.length > MAX_NODES) {
    throw new BadRequestException(`too many nodes (max ${MAX_NODES})`);
  }
  if (g.edges.length > MAX_EDGES) {
    throw new BadRequestException(`too many edges (max ${MAX_EDGES})`);
  }

  const ids = new Set<string>();
  for (const n of g.nodes) {
    if (!n?.id || typeof n.id !== 'string')
      throw new BadRequestException('node.id required');
    if (ids.has(n.id))
      throw new BadRequestException(`duplicate node id ${n.id}`);
    ids.add(n.id);
    if (!Number.isFinite(n.position?.x) || !Number.isFinite(n.position?.y)) {
      throw new BadRequestException(`node ${n.id} needs a finite position`);
    }
  }
  for (const e of g.edges) {
    if (!e?.id || typeof e.id !== 'string')
      throw new BadRequestException('edge.id required');
    if (!ids.has(e.source) || !ids.has(e.target)) {
      throw new BadRequestException(`edge ${e.id} references a missing node`);
    }
  }
  return g as Graph;
}
