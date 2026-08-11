export declare const GRAPH_VERSION = 1;
export declare const MAX_NODES = 300;
export declare const MAX_EDGES = 600;
export type GraphNode = {
    id: string;
    type: string;
    position: {
        x: number;
        y: number;
    };
    data: {
        label: string;
        kind: string;
    };
};
export type GraphEdge = {
    id: string;
    source: string;
    target: string;
    label?: string;
};
export type Graph = {
    version: number;
    nodes: GraphNode[];
    edges: GraphEdge[];
};
export declare const emptyGraph: () => Graph;
export declare function validateGraph(input: unknown): Graph;
