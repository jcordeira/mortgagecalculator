import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-paper p-4 text-ink">
      <section className="max-w-xl rounded-lg border border-slateLine bg-white p-6 text-center shadow-soft">
        <p className="text-sm font-semibold uppercase tracking-wide text-ocean">Not found</p>
        <h1 className="mt-2 text-2xl font-semibold">This estimate link is unavailable</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          The scenario may have been removed, or the link may have been copied incorrectly.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-flex h-10 items-center justify-center rounded-md bg-ocean px-4 text-sm font-semibold text-white transition hover:bg-ocean/90"
        >
          Go to login
        </Link>
      </section>
    </main>
  );
}
