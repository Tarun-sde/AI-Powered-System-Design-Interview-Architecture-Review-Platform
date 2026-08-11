import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/auth/auth-context';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { api } from '@/lib/api';
import type { Project } from '@/lib/api';

export function ProjectsPage() {
  const { user, logout } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.listProjects().then(setProjects).catch(showError);
  }, []);

  function showError(err: unknown) {
    setError(err instanceof Error ? err.message : 'Request failed');
  }

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      setProjects([await api.createProject(name.trim()), ...projects]);
      setName('');
    } catch (err) {
      showError(err);
    }
  };

  const remove = async (id: string) => {
    try {
      await api.deleteProject(id);
      setProjects(projects.filter((p) => p.id !== id));
    } catch (err) {
      showError(err);
    }
  };

  return (
    <main className="mx-auto max-w-3xl p-6">
      <header className="flex items-baseline justify-between">
        <div>
          <h1 className="text-xl font-semibold">Projects</h1>
          <p className="text-sm text-muted">{user?.email}</p>
        </div>
        <Button variant="outline" size="sm" onClick={() => void logout()}>
          Log out
        </Button>
      </header>

      <form onSubmit={create} className="mt-6 flex gap-2">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New project name"
          aria-label="New project name"
        />
        <Button type="submit">Create</Button>
      </form>

      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}

      <ul className="mt-6 flex flex-col gap-2">
        {projects.map((p) => (
          <li key={p.id}>
            <Card className="flex items-center justify-between">
              <Link to={`/projects/${p.id}`} className="font-medium hover:text-accent">
                {p.name}
              </Link>
              <Button variant="ghost" size="sm" onClick={() => void remove(p.id)}>
                Delete
              </Button>
            </Card>
          </li>
        ))}
        {projects.length === 0 && <p className="text-sm text-muted">No projects yet.</p>}
      </ul>
    </main>
  );
}
