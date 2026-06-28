import type { Priority, Status } from "./types";

export const STATUS_LABELS: Record<Status, string> = {
  new: "Новая",
  in_progress: "В работе",
  done: "Выполнена",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: "Низкий",
  normal: "Обычный",
  high: "Высокий",
};

export const STATUS_ORDER: Status[] = ["new", "in_progress", "done"];
export const PRIORITY_ORDER: Priority[] = ["low", "normal", "high"];
