import { useState } from "react";
import type { SyntheticEvent } from "react";
import { ApiError } from "../api/client";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

// Login page for existing users.
// It collects email/password, calls the shared auth context, and redirects after success.
export default function LoginPage() {
  // useNavigate lets us move the user to another route after login.
  const navigate = useNavigate();

  // login comes from AuthProvider and handles the API call + token storage.
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Error text shown when the backend rejects the login request.
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    // Prevent the browser from doing a full page reload when the form is submitted.
    event.preventDefault();
    if (pending) return;

    try {
      setPending(true);
      setError("");
      await login(email, password);

      // After a successful login, return the user to the main game page.
      navigate("/");
    } catch (error) {
      setError(
        error instanceof ApiError && [400, 401].includes(error.status)
          ? "Kontrollera din e-postadress och ditt lösenord."
          : "Kunde inte nå servern. Vänta en stund och försök igen."
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="auth-card">
      <h1>Logga in</h1>
      <p className="hero-copy">Fortsätt jakten på dagens svenska landslagsspelare.</p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="field-label" htmlFor="email">E-postadress</label>
        <input
          id="email"
          autoComplete="username"
          required
          // Controlled input: React state is the source of truth for the email value.
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          type="email"
          className="input"
        />

        <label className="field-label" htmlFor="password">Lösenord</label>
        <input
          id="password"
          autoComplete="current-password"
          required
          // Controlled input: React state is updated on every password change.
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          type="password"
          className="input"
        />

        {error && <p role="alert" className="error-message">{error}</p>}

        {/* Submitting the form triggers handleSubmit above. */}
        <button className="button" type="submit" disabled={pending}>
          {pending ? "Loggar in…" : "Logga in"}
        </button>
        {pending && (
          <p role="status">Första anslutningen kan ta upp till en minut. Vänta kvar på sidan.</p>
        )}
      </form>

      <p className="auth-footer">
        Inget konto? <Link to="/register">Skapa här</Link>
      </p>
    </div>
  );
}
