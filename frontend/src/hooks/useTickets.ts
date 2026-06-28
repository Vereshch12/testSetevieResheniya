import { useCallback, useEffect, useState } from "react";

import { ApiError, fetchTickets } from "../api";
import type { Page, Ticket, TicketFilters } from "../types";

interface TicketsState {
  data: Page<Ticket> | null;
  loading: boolean;
  error: string | null;
  reload: () => void;
}

export function useTickets(filters: TicketFilters): TicketsState {
  const [data, setData] = useState<Page<Ticket> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  const reload = useCallback(() => setNonce((value) => value + 1), []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchTickets(filters)
      .then((page) => {
        if (active) setData(page);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof ApiError ? err.message : "Неизвестная ошибка");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filters, nonce]);

  return { data, loading, error, reload };
}
