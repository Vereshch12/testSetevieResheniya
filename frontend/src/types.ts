export type Status = "new" | "in_progress" | "done";
export type Priority = "low" | "normal" | "high";
export type SortField = "created_at" | "priority";
export type SortOrder = "asc" | "desc";

export interface Ticket {
  id: number;
  title: string;
  description: string | null;
  status: Status;
  priority: Priority;
  created_at: string;
  updated_at: string;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export interface TicketFilters {
  search: string;
  status: Status | "";
  priority: Priority | "";
  sort: SortField;
  order: SortOrder;
  page: number;
  page_size: number;
}

export interface NewTicket {
  title: string;
  description: string;
  priority: Priority;
}
