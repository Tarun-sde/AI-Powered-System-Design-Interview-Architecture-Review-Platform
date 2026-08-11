// Shapes mirror the API exactly: repositories `select *`, so columns arrive snake_case.
export type User = { id: string; email: string; isAdmin: boolean };
export type Project = {
  id: string;
  user_id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
};
export type GraphNode = {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: { label: string; kind: string };
};
export type GraphEdge = { id: string; source: string; target: string; label?: string };
export type Graph = { version: number; nodes: GraphNode[]; edges: GraphEdge[] };
export type Diagram = {
  id: string;
  project_id: string;
  name: string;
  graph: Graph;
  created_at: string;
  updated_at: string;
};

export const GRAPH_VERSION = 1;
export const emptyGraph = (): Graph => ({ version: GRAPH_VERSION, nodes: [], edges: [] });

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Access token stays in memory: a localStorage copy is readable by any XSS. */
let accessToken: string | null = null;
let onAuthLost: (() => void) | null = null;

export const setAccessToken = (t: string | null) => {
  accessToken = t;
};
export const setOnAuthLost = (fn: (() => void) | null) => {
  onAuthLost = fn;
};

async function parseError(res: Response): Promise<never> {
  let message = res.statusText;
  try {
    const body = (await res.json()) as { message?: string | string[] };
    if (Array.isArray(body.message)) message = body.message.join(', ');
    else if (body.message) message = body.message;
  } catch {
    // non-JSON error body; statusText is the best we have
  }
  throw new ApiError(res.status, message);
}

const send = (path: string, init: RequestInit) =>
  fetch(`/api${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      ...(init.body ? { 'content-type': 'application/json' } : {}),
      ...(accessToken ? { authorization: `Bearer ${accessToken}` } : {}),
      ...init.headers,
    },
  });

// Single-flight: a burst of 401s from parallel requests must not spend the
// refresh token more than once — rotation would flag the reuse and kill the session.
let refreshing: Promise<boolean> | null = null;

function refreshOnce(): Promise<boolean> {
  refreshing ??= (async () => {
    const res = await send('/auth/refresh', { method: 'POST' });
    if (!res.ok) {
      accessToken = null;
      onAuthLost?.();
      return false;
    }
    const body = (await res.json()) as { accessToken: string };
    accessToken = body.accessToken;
    return true;
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

async function request<T>(path: string, init: RequestInit = {}, retry = true): Promise<T> {
  const res = await send(path, init);
  if (res.status === 401 && retry && !path.startsWith('/auth/')) {
    if (await refreshOnce()) return request<T>(path, init, false);
  }
  if (!res.ok) await parseError(res);
  return res.status === 204 ? (undefined as T) : ((await res.json()) as T);
}

const body = (data: unknown) => JSON.stringify(data);

// signup/login/refresh return only the identity fields; /auth/me adds isAdmin.
type Session = { accessToken: string; user: { id: string; email: string } };

export const api = {
  signup: (email: string, password: string) =>
    request<Session>('/auth/signup', { method: 'POST', body: body({ email, password }) }),
  login: (email: string, password: string) =>
    request<Session>('/auth/login', { method: 'POST', body: body({ email, password }) }),
  refresh: () => request<Session>('/auth/refresh', { method: 'POST' }, false),
  logout: () => request<void>('/auth/logout', { method: 'POST' }),

  listProjects: () => request<Project[]>('/projects'),
  createProject: (name: string, description = '') =>
    request<Project>('/projects', { method: 'POST', body: body({ name, description }) }),
  deleteProject: (id: string) => request<void>(`/projects/${id}`, { method: 'DELETE' }),

  listDiagrams: (projectId: string) => request<Diagram[]>(`/projects/${projectId}/diagrams`),
  createDiagram: (projectId: string, name: string) =>
    request<Diagram>(`/projects/${projectId}/diagrams`, { method: 'POST', body: body({ name }) }),
  getDiagram: (id: string) => request<Diagram>(`/diagrams/${id}`),
  saveDiagram: (id: string, patch: { name?: string; graph?: Graph }) =>
    request<Diagram>(`/diagrams/${id}`, { method: 'PATCH', body: body(patch) }),
};
