/**
 * Login.jsx
 *
 * Login page. Submits email + password to POST /api/v1/auth/login.
 * On success, saves the user to AuthContext and redirects to /dashboard.
 */

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import logo from "../assets/canvas-logo.png";
import { apiUrl } from "../lib/api.js";

const LOGIN_API_URL = apiUrl("/api/v1/auth/login");

export default function LoginPage() {
  const { saveUser } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(LOGIN_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.email, password: form.password }),
      });

      const text = await res.text();

      if (!res.ok) {
        let msg = "Invalid email or password.";
        try {
          msg = JSON.parse(text).message ?? msg;
        } catch {
          // handled by error state
        }
        setError(msg);
        return;
      }

      saveUser(JSON.parse(text));
      navigate("/dashboard", { replace: true });
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="authPage">
      <div className="authCard">
        <img className="authLogo" src={logo} alt="Canvas" />
        <h1 className="authTitle">Sign in</h1>
        <p className="authSub">Welcome back. Enter your details to continue.</p>

        <form className="authForm" onSubmit={handleSubmit}>
          <label className="authLabel">
            Email
            <input
              className="authInput"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              autoComplete="email"
              placeholder="you@university.edu"
            />
          </label>

          <label className="authLabel">
            Password
            <input
              className="authInput"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              autoComplete="current-password"
              placeholder="••••••••"
            />
          </label>

          {error && <p className="authError">{error}</p>}

          <button className="authBtn" type="submit" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="authFooter">
          Don&apos;t have an account?{" "}
          <Link className="authLink" to="/register">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
