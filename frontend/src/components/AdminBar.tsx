import { useState } from "react";

import { ApiError } from "../api";

interface AdminBarProps {
  isAdmin: boolean;
  onLogin: (username: string, password: string) => Promise<void>;
  onLogout: () => void;
}

export function AdminBar({ isAdmin, onLogin, onLogout }: AdminBarProps) {
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isAdmin) {
    return (
      <div className="admin-bar">
        <span>Вы вошли как администратор</span>
        <button type="button" onClick={onLogout}>
          Выйти
        </button>
      </div>
    );
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await onLogin(username, password);
      setPassword("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Не удалось войти");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="admin-bar" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Логин"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
      />
      <input
        type="password"
        placeholder="Пароль"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      <button type="submit" disabled={submitting}>
        {submitting ? "Вход…" : "Войти как админ"}
      </button>
      {error && <span className="error">{error}</span>}
    </form>
  );
}
