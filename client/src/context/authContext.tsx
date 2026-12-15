import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { User } from "../types/auth";
import { getCurrentUser, loginUser } from "../api/authApi";
import { API_BASE_URL, ApiError } from "../api/client";
import { AuthContext } from "./authContextCore";

type SessionState = "checking" | "slow" | "unavailable" | "ready";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [state, setState] = useState<SessionState>(() =>
    localStorage.getItem("token") ? "checking" : "ready"
  );
  const pending = useRef<AbortController | null>(null);

  const refreshUser = useCallback(async () => {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    const { signal } = controller;
    const token = localStorage.getItem("token");

    if (!token) {
      setUser(null);
      setState("ready");
      // Guests can browse right away. Wake the API once while they read
      // the rules, without sending credentials or polling in the background.
      void fetch(`${API_BASE_URL}/`, {
        signal: AbortSignal.any([signal, AbortSignal.timeout(60_000)]),
        cache: "no-store",
        credentials: "omit",
      }).catch(() => undefined);
      return;
    }

    setState("checking");
    const slow = window.setTimeout(() => setState("slow"), 2500);
    const clearSlow = () => window.clearTimeout(slow);
    signal.addEventListener("abort", clearSlow, { once: true });
    try {
      // Retry the read-only session check, never a guess or form submission.
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const current = await getCurrentUser(
            AbortSignal.any([signal, AbortSignal.timeout(25_000)])
          );
          if (signal.aborted) return;
          if (!current?.id) throw new Error("Invalid profile response");
          setUser(current);
          setState("ready");
          return;
        } catch (error) {
          if (signal.aborted) return;
          if (error instanceof ApiError && [401, 404].includes(error.status)) {
            if (localStorage.getItem("token") === token) {
              localStorage.removeItem("token");
            }
            setUser(null);
            setState("ready");
            return;
          }
          if (attempt === 2 || (error instanceof ApiError && error.status < 500)) {
            setState("unavailable");
            return;
          }
          await new Promise(resolve => window.setTimeout(resolve, 1500 * (attempt + 1)));
          if (signal.aborted) return;
        }
      }
    } finally {
      clearSlow();
      signal.removeEventListener("abort", clearSlow);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
    return () => pending.current?.abort();
  }, [refreshUser]);

  async function login(email: string, password: string) {
    const result = await loginUser(email, password);
    pending.current?.abort();
    localStorage.setItem("token", result.token);
    setUser(result.user);
    setState("ready");
  }

  function logout() {
    pending.current?.abort();
    localStorage.removeItem("token");
    setUser(null);
    setState("ready");
  }

  if (state !== "ready") {
    return (
      <main className="auth-card">
        <h1>Swedle</h1>
        {state === "unavailable" ? (
          <>
            <p role="alert">Det gick inte att nå servern. Din inloggning finns kvar.</p>
            <button className="button" onClick={() => void refreshUser()}>Försök igen</button>{" "}
            <button className="button button-secondary" onClick={logout}>Logga ut</button>
          </>
        ) : (
          <p role="status" aria-live="polite">
            {state === "slow"
              ? "Servern startar. Det kan ta en minut. Du behöver inte ladda om sidan."
              : "Hämtar din profil…"}
          </p>
        )}
      </main>
    );
  }

  return (
    <AuthContext.Provider value={{ user, isLoading: false, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}
