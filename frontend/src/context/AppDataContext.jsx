import { createContext, useContext, useEffect, useMemo, useState } from "react";
import todosMock from "../data/todos.json";

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const [todos, setTodos] = useState(todosMock);
  const [user, setUser] = useState({
    id: 4,
    name: "Justin Jiang",
    email: "ethan.brooks@canvas.com",
  });

  useEffect(() => {
    const base = import.meta.env.VITE_API_BASE_URL;
    const url = base
      ? `${base.replace(/\/$/, "")}/api/v1/todos`
      : "/api/v1/todos";

    fetch(url, { headers: { "X-Demo-User": user.email } })
      .then(async (res) => {
        if (!res.ok) throw new Error(await res.text());
        return res.json();
      })
      .then((data) => setTodos(data))
      .catch(() => setTodos(todosMock));
  }, [user.email]);

  const value = useMemo(
    () => ({
      todos,
      user,
      setUser,
      refreshTodos: () => setTodos((prev) => [...prev]),
    }),
    [todos, user],
  );

  return (
    <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error("useAppData must be used inside AppDataProvider");
  }
  return ctx;
}
