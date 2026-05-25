/**
 * Register.jsx
 *
 * Registration page. Submits firstName, lastName, email, password
 * to POST /api/v1/auth/register.
 * On success, saves the user to AuthContext and redirects to /dashboard.
 */

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import logo from "../assets/canvas-logo.png";
import { apiUrl } from "../lib/api.js";

const REGISTER_API_URL = apiUrl("/api/v1/auth/register");

export default function RegisterPage() {
  const { saveUser } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(REGISTER_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          password: form.password,
        }),
      });

      const text = await res.text();

      if (!res.ok) {
        let msg = "Registration failed. Please try again.";
        try {
          msg = JSON.parse(text).message ?? msg;
        } catch {
          //handle by error state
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
        <h1 className="authTitle">Create account</h1>
        <p className="authSub">
          Join Canvas to access your courses and assignments.
        </p>

        <form className="authForm" onSubmit={handleSubmit}>
          <div className="authRow">
            <label className="authLabel">
              First name
              <input
                className="authInput"
                type="text"
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                required
                autoComplete="given-name"
                placeholder="Alex"
              />
            </label>
            <label className="authLabel">
              Last name
              <input
                className="authInput"
                type="text"
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                required
                autoComplete="family-name"
                placeholder="Smith"
              />
            </label>
          </div>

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
              autoComplete="new-password"
              placeholder="••••••••"
              minLength={6}
            />
          </label>

          <label className="authLabel">
            Confirm password
            <input
              className="authInput"
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              required
              autoComplete="new-password"
              placeholder="••••••••"
            />
          </label>

          {error && <p className="authError">{error}</p>}

          <button className="authBtn" type="submit" disabled={loading}>
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="authFooter">
          Already have an account?{" "}
          <Link className="authLink" to="/login">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
