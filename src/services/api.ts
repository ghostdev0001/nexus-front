const API_BASE_URL = (
  import.meta.env.VITE_API_URL ?? "http://localhost:8080"
).replace(/\/$/, "");

interface CsrfResponse {
  headerName: string;
  token: string;
}

interface CorpoErro {
  detail?: string;
  mensagem?: string;
  message?: string;
  title?: string;
}

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function buscarTokenCsrf(): Promise<CsrfResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/csrf`, {
    method: "GET",
    credentials: "include",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new ApiError("Não foi possível obter o token CSRF.", response.status);
  }

  return response.json() as Promise<CsrfResponse>;
}

async function lerErro(response: Response): Promise<ApiError> {
  const body = (await response.json().catch(() => null)) as CorpoErro | null;
  const message =
    body?.detail ??
    body?.mensagem ??
    body?.message ??
    body?.title ??
    `Erro na requisição (${response.status}).`;

  return new ApiError(message, response.status);
}

export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const method = (options.method ?? "GET").toUpperCase();
  const headers = new Headers(options.headers);

  headers.set("Accept", "application/json");

  if (options.body) {
    headers.set("Content-Type", "application/json");
  }

  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    const csrf = await buscarTokenCsrf();
    headers.set(csrf.headerName, csrf.token);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    method,
    headers,
    credentials: "include",
  });

  if (!response.ok) {
    throw await lerErro(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export async function listar<T>(path: string): Promise<T[]> {
  try {
    return (await api<T[]>(path)) ?? [];
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return [];
    throw e;
  }
}
