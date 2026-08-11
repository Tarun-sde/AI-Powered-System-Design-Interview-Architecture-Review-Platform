import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/api';
import type { Diagram } from '@/lib/api';

export function ProjectPage() {
  const { projectId = '' } = useParams();
  const [diagrams, setDiagrams] = useState<Diagram[]>([]);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listDiagrams(projectId)
      .then(setDiagrams)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : 'Request failed'));
  }, [projectId]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setDiagrams([await api.createDiagram(projectId, name.trim() || 'Untitled'), ...diagrams]);
      setName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    }
  };

  return (
    <main className="mx-auto max-w-3xl p-6">
      <Link to="/projects" className="text-sm text-muted hover:text-ink">
        ← Projects
      </Link>
      <h1 className="mt-2 text-xl font-semibold">Diagrams</h1>

      <form onSubmit={create} className="mt-6 flex gap-2">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New diagram name"
          aria-label="New diagram name"
        />
        <Button type="submit">Create</Button>
      </form>

      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}

      <ul className="mt-6 flex flex-col gap-2">
        {diagrams.map((d) => (
          <li key={d.id}>
            <Card>
              <Link to={`/diagrams/${d.id}`} className="font-medium hover:text-accent">
                {d.name}
              </Link>
              <span className="ml-2 text-xs text-muted">
                {d.graph.nodes.length} nodes · {d.graph.edges.length} edges
              </span>
            </Card>
          </li>
        ))}
        {diagrams.length === 0 && <p className="text-sm text-muted">No diagrams yet.</p>}
      </ul>
    </main>
  );
}
