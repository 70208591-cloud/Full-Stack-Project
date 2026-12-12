import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AuthPage({ onToast }) {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("client");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res =
        mode === "login"
          ? await login({ email, password })
          : await register({ name, email, phone, password, role });

      onToast(`Signed in as ${res.user.name} (${res.user.role}).`);
      navigate(res.user.role === "manager" ? "/manager" : "/my-bookings");
    } catch (err) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  async function quickSignIn(demoEmail, demoPass) {
    setError("");
    setLoading(true);
    try {
      const res = await login({ email: demoEmail, password: demoPass });
      onToast(`Signed in as ${res.user.name}`);
      navigate(res.user.role === "manager" ? "/manager" : "/my-bookings");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="auth-page">
      <div className="container auth-grid">
        <div className="auth-aside">
          <div>
            <span className="mono" style={{ color: "#c8a273" }}>
              CLIENT &amp; STAFF ACCESS
            </span>
            <h2>Manage your event timeline, tastings, and live floor holds.</h2>
            <p>
              Secured with JWT sessions and bcrypt password hashing on Node.js &amp; MongoDB. Sign
              in as a host family to update guest counts, or as a venue manager to confirm holds
              and adjust hall pricing.
            </p>
          </div>

          <div className="demo-accounts">
            <span className="mono" style={{ color: "#c8a273" }}>
              ONE-CLICK ASSESSMENT DEMO ACCOUNTS
            </span>
            <button
              type="button"
              className="btn btn--ghost"
              style={{ color: "#f6f2ea", borderColor: "rgba(255,255,255,0.25)" }}
              onClick={() => quickSignIn("zainab@example.pk", "Client@123")}
            >
              Demo Client Sign-In (Zainab Qureshi)
            </button>
            <button
              type="button"
              className="btn btn--ghost"
              style={{ color: "#f6f2ea", borderColor: "rgba(255,255,255,0.25)" }}
              onClick={() => quickSignIn("manager@globalmarquee.pk", "Manager@123")}
            >
              Demo Venue Manager Sign-In (Admin CRUD)
            </button>
          </div>
        </div>

        <div className="auth-card">
          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={`auth-tab ${mode === "login" ? "is-active" : ""}`}
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              className={`auth-tab ${mode === "register" ? "is-active" : ""}`}
              onClick={() => {
                setMode("register");
                setError("");
              }}
            >
              Create Account
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === "register" && (
              <>
                <div className="field">
                  <label htmlFor="authName">Full Name</label>
                  <input
                    id="authName"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Hamza Tariq"
                  />
                </div>
                <div className="field-row">
                  <div className="field">
                    <label htmlFor="authPhone">Phone Number</label>
                    <input
                      id="authPhone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+92 300 0000000"
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="authRole">Account Role</label>
                    <select
                      id="authRole"
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                    >
                      <option value="client">Client / Event Host</option>
                      <option value="manager">Venue Manager (Staff)</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            <div className="field">
              <label htmlFor="authEmail">Email Address</label>
              <input
                id="authEmail"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
              />
            </div>

            <div className="field">
              <label htmlFor="authPassword">Password</label>
              <input
                id="authPassword"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
              />
            </div>

            {error && <div className="alert-error">{error}</div>}

            <button type="submit" className="btn btn--primary btn--full" disabled={loading}>
              {loading
                ? "Please wait..."
                : mode === "login"
                ? "Sign In to Portal"
                : "Register Account"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
