import {
  addEdge,
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from '@xyflow/react';
import type { Connection, Edge, Node } from '@xyflow/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { api, GRAPH_VERSION } from '@/lib/api';
import type { Graph } from '@/lib/api';

const KINDS = ['client', 'gateway', 'service', 'database', 'cache', 'queue'] as const;

const DND_TYPE = 'application/systemdojo-kind';

let seq = 0;
const nextId = () => `n${Date.now().toString(36)}${(seq++).toString(36)}`;

function EditorCanvas() {
  const { diagramId = '' } = useParams();
  const { screenToFlowPosition } = useReactFlow();
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('Loading…');
  const loaded = useRef(false);

  useEffect(() => {
    api
      .getDiagram(diagramId)
      .then((d) => {
        setTitle(d.name);
        setNodes(d.graph.nodes.map((n) => ({ ...n, type: 'default' })));
        setEdges(d.graph.edges);
        loaded.current = true;
        setStatus('Loaded');
      })
      .catch((err: unknown) =>
        setStatus(err instanceof Error ? err.message : 'Could not load diagram'),
      );
  }, [diagramId, setNodes, setEdges]);

  const onConnect = useCallback(
    (c: Connection) => setEdges((eds) => addEdge({ ...c, id: nextId() }, eds)),
    [setEdges],
  );

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const kind = event.dataTransfer.getData(DND_TYPE);
      if (!kind) return;
      // Drop lands where the cursor is, not at a fixed offset.
      const position = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      setNodes((ns) => [
        ...ns,
        { id: nextId(), type: 'default', position, data: { label: kind, kind } },
      ]);
    },
    [screenToFlowPosition, setNodes],
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const save = async () => {
    setStatus('Saving…');
    const graph: Graph = {
      version: GRAPH_VERSION,
      nodes: nodes.map((n) => ({
        id: n.id,
        type: 'default',
        position: n.position,
        data: {
          label: String(n.data.label ?? ''),
          kind: String((n.data as { kind?: string }).kind ?? 'service'),
        },
      })),
      edges: edges.map((e) => ({ id: e.id, source: e.source, target: e.target })),
    };
    try {
      await api.saveDiagram(diagramId, { graph });
      setStatus('Saved');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Save failed');
    }
  };

  return (
    <div className="flex h-svh flex-col">
      <header className="flex items-center gap-3 border-b border-edge px-4 py-2">
        <Link to="/projects" className="text-sm text-muted hover:text-ink">
          ← Projects
        </Link>
        <h1 className="font-medium">{title}</h1>
        <span className="text-xs text-muted" aria-live="polite">
          {status}
        </span>
        <Button className="ml-auto" size="sm" onClick={() => void save()}>
          Save
        </Button>
      </header>

      <div className="flex min-h-0 flex-1">
        <aside className="w-44 shrink-0 border-r border-edge p-3">
          <p className="text-xs font-medium tracking-wide text-muted uppercase">Components</p>
          <p className="mt-1 text-xs text-muted">Drag onto the canvas.</p>
          <ul className="mt-3 flex flex-col gap-2">
            {KINDS.map((kind) => (
              <li key={kind}>
                <div
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData(DND_TYPE, kind);
                    e.dataTransfer.effectAllowed = 'move';
                  }}
                  className="cursor-grab rounded-md border border-edge bg-panel px-3 py-2 text-sm capitalize active:cursor-grabbing"
                >
                  {kind}
                </div>
              </li>
            ))}
          </ul>
        </aside>

        <div className="min-w-0 flex-1" onDrop={onDrop} onDragOver={onDragOver}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            colorMode="dark"
            fitView
            deleteKeyCode={['Backspace', 'Delete']}
          >
            <Background />
            <MiniMap pannable />
            <Controls />
          </ReactFlow>
        </div>
      </div>
    </div>
  );
}

export function EditorPage() {
  return (
    <ReactFlowProvider>
      <EditorCanvas />
    </ReactFlowProvider>
  );
}
