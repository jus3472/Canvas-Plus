/**
 * AuthContext.jsx
 *
 * Provides global authentication state to the entire app.
 * Stores the logged-in user's info (id, token, name, email, role) in
 * localStorage so the session survives page refreshes.
 *
 * Usage:
 *   const { user, saveUser, logout } = useAuth();
 *   - user: null if logged out, otherwise
 *     { id, token, firstName, lastName, email, role }
 *   - saveUser(data): call after a successful login or register API response
 *   - logout(): clears user from state and localStorage
 */

import { createContext, useContext, useState, useCallback } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem("canvas_auth");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const saveUser = useCallback((userData) => {
    localStorage.setItem("canvas_auth", JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("canvas_auth");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, saveUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
