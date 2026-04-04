"use client";

import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import AuthenticatedDashboard from "../components/AuthenticatedDashboard";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://localhost:8000/api/v1";

const getReadableError = (payload, fallback) => {
  if (!payload) {
    return fallback;
  }

  if (Array.isArray(payload.errors) && payload.errors.length > 0) {
    return payload.errors.join(", ");
  }

  if (typeof payload.message === "string" && payload.message.trim()) {
    return payload.message;
  }

  return fallback;
};

async function apiRequest(path, options = {}, token) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok || data?.success === false) {
    throw new Error(getReadableError(data, "Request failed"));
  }

  return data;
}

function PublicHome({ onLogin, onRequestOtp, onResetPassword, loading, error }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [resetStep, setResetStep] = useState("idle");
  const [resetEmail, setResetEmail] = useState("");
  const [resetOtp, setResetOtp] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetMessage, setResetMessage] = useState("");
  const [resetError, setResetError] = useState("");

  const submitLogin = async (event) => {
    event.preventDefault();
    await onLogin(form.email, form.password);
  };

  const requestOtp = async (event) => {
    event.preventDefault();
    setResetError("");
    try {
      const message = await onRequestOtp(resetEmail);
      setResetMessage(message);
      setResetStep("verify");
    } catch (err) {
      setResetError(err.message);
    }
  };

  const resetWithOtp = async (event) => {
    event.preventDefault();
    setResetError("");
    try {
      const message = await onResetPassword(resetEmail, resetOtp, resetPassword);
      setResetMessage(message);
      setResetStep("done");
      setResetOtp("");
      setResetPassword("");
    } catch (err) {
      setResetError(err.message);
    }
  };

  return (
    <section className="landing-wrap">
      <div className="floating-shape shape-left" />
      <div className="floating-shape shape-right" />
      <div className="landing-grid">
        <article className="hero-card reveal">
          <p className="tag">MoneyFlow</p>
          <h1>Track, control, and analyze your money in one command center.</h1>
          <p>
            One homepage for every role. Admins manage users and records, viewers
            explore records, analysts get deep trend summaries.
          </p>
          <ul className="hero-highlights">
            <li>Role-based access with clean workflows</li>
            <li>OTP-powered password reset flow</li>
            <li>Fast filters with debounced category search</li>
          </ul>
        </article>

        <article className="panel auth-panel reveal delay-1">
          <p className="auth-brand">MoneyFlow</p>
          <h2>Welcome Back</h2>
          <p className="auth-subtitle">Sign in to manage your cash flow, track records, and view insights in real time.</p>
          <form className="stack" onSubmit={submitLogin}>
            <label>
              Email
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </label>
            <label>
              Password
              <div className="password-field">
                <input
                  type={showLoginPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  className="btn btn-soft btn-inline btn-icon-only"
                  aria-label={showLoginPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowLoginPassword((prev) => !prev)}
                >
                  {showLoginPassword ? <EyeOff className="btn-icon" aria-hidden="true" /> : <Eye className="btn-icon" aria-hidden="true" />}
                </button>
              </div>
            </label>
            {error ? <p className="error-text">{error}</p> : null}
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? "Signing in..." : "Login"}
            </button>
          </form>

          <div className="inline-actions">
            <button
              className="linkish"
              type="button"
              onClick={() => {
                setResetStep(resetStep === "idle" ? "request" : "idle");
                setResetMessage("");
                setResetError("");
              }}
            >
              Forgot or change password?
            </button>
          </div>

          {resetStep !== "idle" ? (
            <div className="sub-panel">
              {resetStep === "request" ? (
                <form className="stack" onSubmit={requestOtp}>
                  <h3>Password reset</h3>
                  <label>
                    Email
                    <input
                      type="email"
                      value={resetEmail}
                      onChange={(e) => setResetEmail(e.target.value)}
                      required
                    />
                  </label>
                  <button className="btn btn-soft" type="submit">
                    Send OTP
                  </button>
                </form>
              ) : null}

              {resetStep === "verify" ? (
                <form className="stack" onSubmit={resetWithOtp}>
                  <h3>Verify OTP</h3>
                  <label>
                    OTP
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={resetOtp}
                      onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, ""))}
                      required
                    />
                  </label>
                  <label>
                    New password
                    <div className="password-field">
                      <input
                        type={showResetPassword ? "text" : "password"}
                        value={resetPassword}
                        onChange={(e) => setResetPassword(e.target.value)}
                        minLength={6}
                        required
                      />
                      <button
                        type="button"
                        className="btn btn-soft btn-inline btn-icon-only"
                        aria-label={showResetPassword ? "Hide new password" : "Show new password"}
                        onClick={() => setShowResetPassword((prev) => !prev)}
                      >
                        {showResetPassword ? <EyeOff className="btn-icon" aria-hidden="true" /> : <Eye className="btn-icon" aria-hidden="true" />}
                      </button>
                    </div>
                  </label>
                  <button className="btn btn-primary" type="submit">
                    Reset password
                  </button>
                </form>
              ) : null}

              {resetStep === "done" ? (
                <div className="stack">
                  <h3>Password updated</h3>
                  <p>You can now login using your new password.</p>
                </div>
              ) : null}

              {resetMessage ? <p className="success-text">{resetMessage}</p> : null}
              {resetError ? <p className="error-text">{resetError}</p> : null}
            </div>
          ) : null}
        </article>
      </div>
    </section>
  );
}

export default function Home() {
  const [auth, setAuth] = useState({ token: "", user: null });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const stripPermissionData = (user) => {
    if (!user) {
      return null;
    }

    const { module_names, is_admin, ...baseUser } = user;
    return baseUser;
  };

  useEffect(() => {
    let isMounted = true;

    const hydratePermissionData = async (savedAuth) => {
      if (!savedAuth?.token || !savedAuth?.user?.id) {
        return savedAuth;
      }

      if (savedAuth.user.is_admin || Array.isArray(savedAuth.user.module_names)) {
        return savedAuth;
      }

      try {
        const permissionResponse = await apiRequest(
          `/users/modules-permission?user_id=${savedAuth.user.id}`,
          {},
          savedAuth.token
        );

        const permissionData = permissionResponse?.data || {};
        return {
          token: savedAuth.token,
          user: {
            ...savedAuth.user,
            is_admin: Boolean(permissionData.is_admin),
            module_names: Array.isArray(permissionData.module_names) ? permissionData.module_names : [],
          },
        };
      } catch {
        return savedAuth;
      }
    };

    try {
      const saved = localStorage.getItem("finance-auth");
      if (!saved) {
        return;
      }
      const parsed = JSON.parse(saved);
      if (parsed?.token && parsed?.user) {
        hydratePermissionData(parsed).then((nextAuth) => {
          if (!isMounted) {
            return;
          }
          setAuth(nextAuth);
          localStorage.setItem(
            "finance-auth",
            JSON.stringify({
              token: nextAuth.token,
              user: stripPermissionData(nextAuth.user),
            })
          );
        });
      }
    } catch {
      localStorage.removeItem("finance-auth");
    }

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    setError("");
    try {
      const response = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      const loggedInUser = response?.data?.user;
      let moduleNames = [];
      let isAdmin = Boolean(loggedInUser?.role === "admin");

      if (loggedInUser?.id) {
        try {
          const permissionResponse = await apiRequest(
            `/users/modules-permission?user_id=${loggedInUser.id}`,
            {},
            response?.data?.token
          );

          const permissionData = permissionResponse?.data || {};
          moduleNames = Array.isArray(permissionData.module_names) ? permissionData.module_names : [];
          isAdmin = Boolean(permissionData.is_admin || isAdmin);
        } catch {
          moduleNames = [];
        }
      }

      const payload = {
        token: response?.data?.token,
        user: loggedInUser
          ? {
            ...loggedInUser,
            is_admin: isAdmin,
            module_names: moduleNames,
          }
          : null,
      };

      if (!payload.token || !payload.user) {
        throw new Error("Invalid login response");
      }

      setAuth(payload);
      localStorage.setItem(
        "finance-auth",
        JSON.stringify({
          token: payload.token,
          user: stripPermissionData(payload.user),
        })
      );
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const requestOtp = async (email) => {
    const response = await apiRequest("/users/request-password-reset", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
    return response?.message || "OTP sent";
  };

  const resetPassword = async (email, otp, newPassword) => {
    const response = await apiRequest("/users/reset-password", {
      method: "POST",
      body: JSON.stringify({ email, otp, newPassword }),
    });
    return response?.message || "Password reset successful";
  };

  const logout = async () => {
    const token = auth.token;
    setAuth({ token: "", user: null });
    setError("");
    localStorage.removeItem("finance-auth");

    try {
      await apiRequest(
        "/auth/logout",
        {
          method: "POST",
        },
        token
      );
    } catch {
      // Ignore logout network errors after local state is cleared.
    }
  };

  if (!auth.token || !auth.user) {
    return (
      <PublicHome
        onLogin={login}
        onRequestOtp={requestOtp}
        onResetPassword={resetPassword}
        loading={loading}
        error={error}
      />
    );
  }

  return (
    <AuthenticatedDashboard
      user={auth.user}
      token={auth.token}
      onLogout={logout}
      apiRequest={apiRequest}
    />
  );
}
