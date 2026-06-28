import type { NewTicket, Page, Status, Ticket, TicketFilters } from "./types";

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init: RequestInit = {}, token?: string | null): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, { ...init, headers });
  } catch {
    throw new ApiError("Не удалось связаться с сервером", 0);
  }

  if (!response.ok) {
    throw new ApiError(await readErrorMessage(response), response.status);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

async function readErrorMessage(response: Response): Promise<string> {
  try {
    const data = await response.json();
    if (typeof data.detail === "string") {
      return data.detail;
    }
    if (Array.isArray(data.detail) && data.detail[0]?.msg) {
      return data.detail[0].msg;
    }
  } catch {
    return `Ошибка запроса (${response.status})`;
  }
  return `Ошибка запроса (${response.status})`;
}

function buildTicketParams(filters: TicketFilters): string {
  const params = new URLSearchParams();
  if (filters.search.trim()) params.set("search", filters.search.trim());
  if (filters.status) params.set("status", filters.status);
  if (filters.priority) params.set("priority", filters.priority);
  params.set("sort", filters.sort);
  params.set("order", filters.order);
  params.set("page", String(filters.page));
  params.set("page_size", String(filters.page_size));
  return params.toString();
}

export function fetchTickets(filters: TicketFilters): Promise<Page<Ticket>> {
  return request<Page<Ticket>>(`/tickets?${buildTicketParams(filters)}`);
}

export function createTicket(ticket: NewTicket): Promise<Ticket> {
  const payload = {
    title: ticket.title.trim(),
    description: ticket.description.trim() || null,
    priority: ticket.priority,
  };
  return request<Ticket>("/tickets", { method: "POST", body: JSON.stringify(payload) });
}

export function updateStatus(id: number, status: Status): Promise<Ticket> {
  return request<Ticket>(`/tickets/${id}`, { method: "PATCH", body: JSON.stringify({ status }) });
}

export function deleteTicket(id: number, token: string): Promise<void> {
  return request<void>(`/tickets/${id}`, { method: "DELETE" }, token);
}

export function login(username: string, password: string): Promise<{ access_token: string }> {
  return request<{ access_token: string }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}
