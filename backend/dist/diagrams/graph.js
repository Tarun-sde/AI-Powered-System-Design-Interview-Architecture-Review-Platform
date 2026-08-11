"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.emptyGraph = exports.MAX_EDGES = exports.MAX_NODES = exports.GRAPH_VERSION = void 0;
exports.validateGraph = validateGraph;
const common_1 = require("@nestjs/common");
exports.GRAPH_VERSION = 1;
exports.MAX_NODES = 300;
exports.MAX_EDGES = 600;
const emptyGraph = () => ({
    version: exports.GRAPH_VERSION,
    nodes: [],
    edges: [],
});
exports.emptyGraph = emptyGraph;
function validateGraph(input) {
    const g = input;
    if (!g || typeof g !== 'object')
        throw new common_1.BadRequestException('graph must be an object');
    if (g.version !== exports.GRAPH_VERSION) {
        throw new common_1.BadRequestException(`graph.version must be ${exports.GRAPH_VERSION}`);
    }
    if (!Array.isArray(g.nodes) || !Array.isArray(g.edges)) {
        throw new common_1.BadRequestException('graph.nodes and graph.edges must be arrays');
    }
    if (g.nodes.length > exports.MAX_NODES) {
        throw new common_1.BadRequestException(`too many nodes (max ${exports.MAX_NODES})`);
    }
    if (g.edges.length > exports.MAX_EDGES) {
        throw new common_1.BadRequestException(`too many edges (max ${exports.MAX_EDGES})`);
    }
    const ids = new Set();
    for (const n of g.nodes) {
        if (!n?.id || typeof n.id !== 'string')
            throw new common_1.BadRequestException('node.id required');
        if (ids.has(n.id))
            throw new common_1.BadRequestException(`duplicate node id ${n.id}`);
        ids.add(n.id);
        if (!Number.isFinite(n.position?.x) || !Number.isFinite(n.position?.y)) {
            throw new common_1.BadRequestException(`node ${n.id} needs a finite position`);
        }
    }
    for (const e of g.edges) {
        if (!e?.id || typeof e.id !== 'string')
            throw new common_1.BadRequestException('edge.id required');
        if (!ids.has(e.source) || !ids.has(e.target)) {
            throw new common_1.BadRequestException(`edge ${e.id} references a missing node`);
        }
    }
    return g;
}
//# sourceMappingURL=graph.js.map