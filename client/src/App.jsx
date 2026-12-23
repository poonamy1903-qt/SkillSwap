export default function App() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6 text-center">
      <div className="max-w-lg rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <span className="inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
          Step 1 Scaffold Ready
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
          SkillSwap
        </h1>
        <p className="mt-2 text-slate-600">
          Peer-to-peer skill exchange platform. Next up: build Mongoose models,
          matching service, and request lifecycle with Code0, then connect the
          full UI.
        </p>
      </div>
    </main>
  );
}
