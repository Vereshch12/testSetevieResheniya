import { useMemo, useState } from "react";

import { ApiError, deleteTicket, updateStatus } from "./api";
import { AdminBar } from "./components/AdminBar";
import { CreateTicketForm } from "./components/CreateTicketForm";
import { Pagination } from "./components/Pagination";
import { Toolbar } from "./components/Toolbar";
import { TicketTable } from "./components/TicketTable";
import { useAuth } from "./hooks/useAuth";
import { useDebouncedValue } from "./hooks/useDebouncedValue";
import { useTickets } from "./hooks/useTickets";
import type { Status, TicketFilters } from "./types";

const INITIAL_FILTERS: TicketFilters = {
  search: "",
  status: "",
  priority: "",
  sort: "created_at",
  order: "desc",
  page: 1,
  page_size: 10,
};

export default function App() {
  const [filters, setFilters] = useState<TicketFilters>(INITIAL_FILTERS);
  const debouncedSearch = useDebouncedValue(filters.search);

  const effectiveFilters = useMemo(
    () => ({ ...filters, search: debouncedSearch }),
    [filters, debouncedSearch]
  );

  const { data, loading, error, reload } = useTickets(effectiveFilters);
  const auth = useAuth();

  function patchFilters(patch: Partial<TicketFilters>) {
    setFilters((current) => ({
      ...current,
      ...patch,
      page: "page" in patch ? (patch.page ?? current.page) : 1,
    }));
  }

  async function handleChangeStatus(id: number, status: Status) {
    await updateStatus(id, status);
    reload();
  }

  async function handleDelete(id: number) {
    if (!auth.token) {
      throw new ApiError("Требуется вход администратора", 401);
    }
    try {
      await deleteTicket(id, auth.token);
      reload();
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        auth.logout();
      }
      throw err;
    }
  }

  return (
    <div className="layout">
      <header className="header">
        <h1>Учёт внутренних заявок</h1>
        <AdminBar isAdmin={auth.isAdmin} onLogin={auth.login} onLogout={auth.logout} />
      </header>

      <CreateTicketForm onCreated={reload} />

      <section className="card">
        <Toolbar filters={filters} onChange={patchFilters} />

        {loading && <p className="state">Загрузка…</p>}
        {!loading && error && (
          <div className="state error">
            <p>{error}</p>
            <button type="button" onClick={reload}>
              Повторить
            </button>
          </div>
        )}
        {!loading && !error && data && data.items.length === 0 && (
          <p className="state">Заявок не найдено</p>
        )}
        {!loading && !error && data && data.items.length > 0 && (
          <>
            <TicketTable
              tickets={data.items}
              isAdmin={auth.isAdmin}
              onChangeStatus={handleChangeStatus}
              onDelete={handleDelete}
            />
            <Pagination
              page={data.page}
              pages={data.pages}
              total={data.total}
              onChange={(page) => patchFilters({ page })}
            />
          </>
        )}
      </section>
    </div>
  );
}
