import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../api/axios";
import ErrorMessage from "../components/ErrorMessage";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destination = location.state?.from?.pathname || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      navigate(destination, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Invalid email or password."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-xl border border-[#E9E7E2] bg-white p-7 shadow-[0_1px_2px_rgba(41,41,54,0.04)] sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-[#292936]">Welcome back</h1>
        <p className="mt-1.5 text-sm text-[#777782]">
          Sign in to view your matches and manage skill exchanges.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <ErrorMessage message={error} />

          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-[#292936]">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full rounded-lg border border-[#E9E7E2] px-3.5 py-2 text-sm text-[#292936] focus:border-[#6257C8] focus:outline-none focus:ring-2 focus:ring-[#6257C8]/20"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-[#292936]">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="mt-1 w-full rounded-lg border border-[#E9E7E2] px-3.5 py-2 text-sm text-[#292936] focus:border-[#6257C8] focus:outline-none focus:ring-2 focus:ring-[#6257C8]/20"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[#6257C8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5146B5] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-[#777782]">
          New to SkillSwap?{" "}
          <Link to="/register" className="font-semibold text-[#6257C8] hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
