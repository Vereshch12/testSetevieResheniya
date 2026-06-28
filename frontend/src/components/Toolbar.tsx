import { PRIORITY_LABELS, PRIORITY_ORDER, STATUS_LABELS, STATUS_ORDER } from "../labels";
import type { Priority, SortField, SortOrder, Status, TicketFilters } from "../types";

interface ToolbarProps {
  filters: TicketFilters;
  onChange: (patch: Partial<TicketFilters>) => void;
}

export function Toolbar({ filters, onChange }: ToolbarProps) {
  return (
    <div className="toolbar">
      <input
        className="search"
        type="search"
        placeholder="Поиск по названию и описанию"
        value={filters.search}
        onChange={(event) => onChange({ search: event.target.value })}
      />

      <label>
        Статус
        <select
          value={filters.status}
          onChange={(event) => onChange({ status: event.target.value as Status | "" })}
        >
          <option value="">Все</option>
          {STATUS_ORDER.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </label>

      <label>
        Приоритет
        <select
          value={filters.priority}
          onChange={(event) => onChange({ priority: event.target.value as Priority | "" })}
        >
          <option value="">Любой</option>
          {PRIORITY_ORDER.map((priority) => (
            <option key={priority} value={priority}>
              {PRIORITY_LABELS[priority]}
            </option>
          ))}
        </select>
      </label>

      <label>
        Сортировка
        <select
          value={filters.sort}
          onChange={(event) => onChange({ sort: event.target.value as SortField })}
        >
          <option value="created_at">По дате создания</option>
          <option value="priority">По приоритету</option>
        </select>
      </label>

      <label>
        Порядок
        <select
          value={filters.order}
          onChange={(event) => onChange({ order: event.target.value as SortOrder })}
        >
          <option value="desc">По убыванию</option>
          <option value="asc">По возрастанию</option>
        </select>
      </label>
    </div>
  );
}
