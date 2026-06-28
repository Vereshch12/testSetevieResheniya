import { useState } from "react";

import { PRIORITY_LABELS, STATUS_LABELS, STATUS_ORDER } from "../labels";
import type { Status, Ticket } from "../types";

interface TicketTableProps {
  tickets: Ticket[];
  isAdmin: boolean;
  onChangeStatus: (id: number, status: Status) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

export function TicketTable({ tickets, isAdmin, onChangeStatus, onDelete }: TicketTableProps) {
  return (
    <table className="tickets">
      <thead>
        <tr>
          <th>Название</th>
          <th>Приоритет</th>
          <th>Статус</th>
          <th>Создана (UTC)</th>
          <th>Действия</th>
        </tr>
      </thead>
      <tbody>
        {tickets.map((ticket) => (
          <TicketRow
            key={ticket.id}
            ticket={ticket}
            isAdmin={isAdmin}
            onChangeStatus={onChangeStatus}
            onDelete={onDelete}
          />
        ))}
      </tbody>
    </table>
  );
}

interface TicketRowProps {
  ticket: Ticket;
  isAdmin: boolean;
  onChangeStatus: (id: number, status: Status) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
}

function TicketRow({ ticket, isAdmin, onChangeStatus, onDelete }: TicketRowProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const locked = ticket.status === "done";

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ошибка действия");
    } finally {
      setBusy(false);
    }
  }

  return (
    <tr>
      <td>
        <div className="title">{ticket.title}</div>
        {ticket.description && <div className="description">{ticket.description}</div>}
        {error && <div className="error">{error}</div>}
      </td>
      <td>{PRIORITY_LABELS[ticket.priority]}</td>
      <td>
        <select
          value={ticket.status}
          disabled={busy || locked}
          onChange={(event) => run(() => onChangeStatus(ticket.id, event.target.value as Status))}
        >
          {STATUS_ORDER.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </td>
      <td>{new Date(ticket.created_at).toLocaleString()}</td>
      <td>
        <button
          type="button"
          disabled={!isAdmin || locked || busy}
          title={isAdmin ? undefined : "Доступно только администратору"}
          onClick={() => run(() => onDelete(ticket.id))}
        >
          Удалить
        </button>
      </td>
    </tr>
  );
}
