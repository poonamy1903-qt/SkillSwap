import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../api/axios";
import ErrorMessage from "../components/ErrorMessage";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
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

    if (!name.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      navigate("/profile", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, "Registration failed. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-xl border border-[#E9E7E2] bg-white p-7 shadow-[0_1px_2px_rgba(41,41,54,0.04)] sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-[#292936]">
          Create your SkillSwap account
        </h1>
        <p className="mt-1.5 text-sm text-[#777782]">
          Add your skills next and start discovering compatible peers.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <ErrorMessage message={error} />

          <div>
            <label htmlFor="register-name" className="block text-sm font-medium text-[#292936]">
              Full name
            </label>
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma"
              className="mt-1 w-full rounded-lg border border-[#E9E7E2] px-3.5 py-2 text-sm text-[#292936] focus:border-[#6257C8] focus:outline-none focus:ring-2 focus:ring-[#6257C8]/20"
            />
          </div>

          <div>
            <label htmlFor="register-email" className="block text-sm font-medium text-[#292936]">
              Email address
            </label>
            <input
              id="register-email"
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
            <label
              htmlFor="register-password"
              className="block text-sm font-medium text-[#292936]"
            >
              Password
            </label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="mt-1 w-full rounded-lg border border-[#E9E7E2] px-3.5 py-2 text-sm text-[#292936] focus:border-[#6257C8] focus:outline-none focus:ring-2 focus:ring-[#6257C8]/20"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[#6257C8] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5146B5] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-[#777782]">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-[#6257C8] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
