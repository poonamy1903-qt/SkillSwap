import { Link } from "react-router-dom";
import {
  ArrowLeftRight,
  CheckCircle2,
  Compass,
  ShieldCheck,
  Star,
  UserPlus,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const STEPS = [
  {
    icon: UserPlus,
    title: "1. List your skills",
    description:
      "Add the skills you can teach and the skills you want to learn on your profile.",
  },
  {
    icon: Compass,
    title: "2. Discover real matches",
    description:
      "Our backend matching service finds perfect two-way swaps and transparent one-way matches.",
  },
  {
    icon: ArrowLeftRight,
    title: "3. Exchange & confirm",
    description:
      "Send a structured request, accept or reject it, and mark it completed via mutual confirmation.",
  },
  {
    icon: Star,
    title: "4. Review each other",
    description:
      "After an exchange is completed, both participants can rate and review the experience.",
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="bg-slate-50">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Structured Peer-to-Peer Skill Exchange
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Learn new skills by teaching what you already know
            </h1>
            <p className="mt-4 text-lg text-slate-600">
              SkillSwap connects students for structured, zero-cost skill exchanges. Match by
              teaching and learning goals, manage requests safely, confirm completion together,
              and build trust with verified reviews.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  className="rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
                  >
                    Create Free Account
                  </Link>
                  <Link
                    to="/login"
                    className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
                  >
                    Sign In
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            How SkillSwap Works
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Four simple steps from profile setup to verified peer reviews.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-semibold text-slate-900">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-600">{description}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold text-emerald-950">
                <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                Mutual Completion Confirmation
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-emerald-900/80">
                An exchange only moves to <strong>completed</strong> after one participant
                proposes completion and the other confirms it—keeping reviews fair and verified.
              </p>
            </div>
            {!isAuthenticated && (
              <Link
                to="/register"
                className="shrink-0 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800"
              >
                Start Swapping
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
