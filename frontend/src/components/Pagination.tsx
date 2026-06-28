interface PaginationProps {
  page: number;
  pages: number;
  total: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, pages, total, onChange }: PaginationProps) {
  return (
    <div className="pagination">
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Назад
      </button>
      <span>
        Страница {page} из {pages} · всего {total}
      </span>
      <button type="button" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Вперёд
      </button>
    </div>
  );
}
