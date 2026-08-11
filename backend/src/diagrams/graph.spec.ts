import { validateGraph, emptyGraph, MAX_NODES } from './graph';

const node = (id: string) => ({
  id,
  type: 'service',
  position: { x: 0, y: 0 },
  data: { label: id, kind: 'service' },
});

describe('validateGraph', () => {
  it('accepts an empty graph and a connected pair', () => {
    expect(validateGraph(emptyGraph()).nodes).toHaveLength(0);
    const g = {
      version: 1,
      nodes: [node('a'), node('b')],
      edges: [{ id: 'e1', source: 'a', target: 'b' }],
    };
    expect(validateGraph(g).edges).toHaveLength(1);
  });

  it('rejects the shapes that would corrupt the canvas or the jsonb column', () => {
    const cases: unknown[] = [
      null,
      { version: 2, nodes: [], edges: [] },
      { version: 1, nodes: {}, edges: [] },
      { version: 1, nodes: [node('a'), node('a')], edges: [] },
      {
        version: 1,
        nodes: [{ ...node('a'), position: { x: NaN, y: 0 } }],
        edges: [],
      },
      {
        version: 1,
        nodes: [node('a')],
        edges: [{ id: 'e', source: 'a', target: 'ghost' }],
      },
      {
        version: 1,
        nodes: Array.from({ length: MAX_NODES + 1 }, (_, i) => node(`n${i}`)),
        edges: [],
      },
    ];
    for (const bad of cases) expect(() => validateGraph(bad)).toThrow();
  });
});
