import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import todosMock from "../data/todos.json";
import { useAuth } from "./AuthContext.jsx";
import { apiUrl } from "../lib/api.js";

const AppDataContext = createContext(null);
const DEFAULT_APP_USER = {
  id: 4,
  name: "Ethan Brooks",
  email: "ethan.brooks@canvas.com",
};

function buildAppUser(authUser) {
  if (!authUser?.email) {
    return DEFAULT_APP_USER;
  }

  const fullName = [authUser.firstName, authUser.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  return {
    id: authUser.id ?? DEFAULT_APP_USER.id,
    name: fullName || authUser.email,
    email: authUser.email,
  };
}

export function AppDataProvider({ children }) {
  const [todos, setTodos] = useState(todosMock);
  const { user: authUser } = useAuth();
  const user = useMemo(() => buildAppUser(authUser), [authUser]);
  const setUser = useCallback(() => {}, []);

  useEffect(() => {
    const url = apiUrl("/api/v1/todos");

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
    [todos, user, setUser],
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
