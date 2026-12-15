import { useState } from "react";
import type { SyntheticEvent } from "react";
import { ApiError } from "../api/client";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../api/authApi";

// Register page for new users.
// It creates an account through the backend and then sends the user to the login page.
export default function RegisterPage() {
  // Used to redirect after successful registration.
  const navigate = useNavigate();

  // Controlled form fields for the registration request.
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // User-facing error message if registration fails.
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    // Prevent a full browser reload when the form is submitted.
    event.preventDefault();
    if (pending) return;

    if (password.length < 6) {
      setError("Lösenordet måste vara minst 6 tecken långt.");
      return;
    }

    try {
      setPending(true);
      setError("");

      // Create the user in the backend database.
      await registerUser(username, email, password);

      // Registration does not log in automatically, so move the user to /login.
      navigate("/login");
    } catch (registerError) {
      setError(
        registerError instanceof ApiError
          ? registerError.message
          : "Servern svarade inte. Prova att logga in innan du försöker igen."
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="auth-card">
      <h1>Skapa konto</h1>
      <p className="hero-copy">Spara dina rundor, streaks och framsteg i Swedle.</p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="field-label" htmlFor="username">Användarnamn</label>
        <input
          id="username"
          autoComplete="username"
          required
          // Controlled input: React state stores the current username value.
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          className="input"
        />

        <label className="field-label" htmlFor="email">E-postadress</label>
        <input
          id="email"
          autoComplete="email"
          required
          // Controlled input: updates email state as the user types.
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          type="email"
          className="input"
        />

        <label className="field-label" htmlFor="password">Lösenord</label>
        <input
          id="password"
          autoComplete="new-password"
          required
          // Controlled input: updates password state as the user types.
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          type="password"
          className="input"
        />

        {error && <p role="alert" className="error-message">{error}</p>}

        {/* Submitting the form triggers handleSubmit above. */}
        <button className="button" type="submit" disabled={pending}>
          {pending ? "Skapar konto…" : "Skapa konto"}
        </button>
        {pending && (
          <p role="status">Första anslutningen kan ta upp till en minut. Vänta kvar på sidan.</p>
        )}
      </form>

      <p className="auth-footer">
        Har du redan ett konto? <Link to="/login">Logga in</Link>
      </p>
    </div>
  );
}
