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
    accent: "bg-[#E9E5F8] text-[#4E44AE]",
    title: "1. List your skills",
    description:
      "Share what you can teach and what you want to learn on your student profile.",
  },
  {
    icon: Compass,
    accent: "bg-[#FDF0EC] text-[#A84D3A]",
    title: "2. Discover real matches",
    description:
      "Our matching service surfaces two-way swaps and transparent one-way matches.",
  },
  {
    icon: ArrowLeftRight,
    accent: "bg-[#EAF2F8] text-[#2B5978]",
    title: "3. Exchange & confirm",
    description:
      "Send structured requests, accept or reject, and confirm completion together.",
  },
  {
    icon: Star,
    accent: "bg-[#FCF5DF] text-[#7A5E14]",
    title: "4. Review each other",
    description:
      "After an exchange is completed, both participants rate and review the session.",
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="bg-[#F7F6F2] text-[#292936]">
      <section className="border-b border-[#E9E7E2] bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCD5F4] bg-[#E9E5F8] px-3 py-1 text-xs font-semibold text-[#4E44AE]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Structured Peer-to-Peer Skill Exchange
            </span>
            <h1 className="mt-6 text-4xl font-bold tracking-tight text-[#292936] sm:text-5xl">
              Learn new skills by teaching what you already know
            </h1>
            <p className="mt-4 text-lg text-[#777782]">
              SkillSwap connects students for structured, zero-cost skill exchanges. Match by
              teaching and learning goals, manage requests safely, confirm completion together,
              and build trust with verified reviews.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  className="rounded-xl bg-[#6257C8] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#5146B5]"
                >
                  Go to Overview
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="rounded-xl bg-[#6257C8] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#5146B5]"
                  >
                    Create Free Account
                  </Link>
                  <Link
                    to="/login"
                    className="rounded-xl border border-[#E9E7E2] bg-[#F7F6F2] px-6 py-3 text-sm font-semibold text-[#292936] transition hover:bg-white"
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
          <h2 className="text-2xl font-bold tracking-tight text-[#292936] sm:text-3xl">
            How SkillSwap Works
          </h2>
          <p className="mt-2 text-sm text-[#777782]">
            Four structured steps from profile setup to verified peer reviews.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, accent, title, description }) => (
            <div
              key={title}
              className="rounded-xl border border-[#E9E7E2] bg-white p-6 shadow-[0_1px_2px_rgba(41,41,54,0.04)]"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${accent}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#292936]">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#777782]">{description}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-xl border border-[#E9E7E2] bg-white p-6 sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold text-[#292936]">
                <CheckCircle2 className="h-5 w-5 text-[#6257C8]" aria-hidden="true" />
                Mutual Completion Confirmation
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-[#777782]">
                An exchange only moves to <strong>completed</strong> after one participant
                proposes completion and the other confirms it—keeping reviews fair and verified.
              </p>
            </div>
            {!isAuthenticated && (
              <Link
                to="/register"
                className="shrink-0 rounded-xl bg-[#252638] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1a1b2b]"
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
