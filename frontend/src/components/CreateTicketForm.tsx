import { useState } from "react";

import { ApiError, createTicket } from "../api";
import { PRIORITY_LABELS, PRIORITY_ORDER } from "../labels";
import type { Priority } from "../types";

interface CreateTicketFormProps {
  onCreated: () => void;
}

const EMPTY = { title: "", description: "", priority: "normal" as Priority };

export function CreateTicketForm({ onCreated }: CreateTicketFormProps) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await createTicket(form);
      setForm(EMPTY);
      onCreated();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось создать заявку");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="card create-form" onSubmit={handleSubmit}>
      <h2>Новая заявка</h2>

      <label>
        Название
        <input
          type="text"
          value={form.title}
          minLength={3}
          maxLength={120}
          required
          onChange={(event) => setForm({ ...form, title: event.target.value })}
        />
      </label>

      <label>
        Описание
        <textarea
          value={form.description}
          maxLength={1000}
          rows={3}
          onChange={(event) => setForm({ ...form, description: event.target.value })}
        />
      </label>

      <label>
        Приоритет
        <select
          value={form.priority}
          onChange={(event) => setForm({ ...form, priority: event.target.value as Priority })}
        >
          {PRIORITY_ORDER.map((priority) => (
            <option key={priority} value={priority}>
              {PRIORITY_LABELS[priority]}
            </option>
          ))}
        </select>
      </label>

      {error && <p className="error">{error}</p>}

      <button type="submit" disabled={submitting}>
        {submitting ? "Создание…" : "Создать заявку"}
      </button>
    </form>
  );
}
