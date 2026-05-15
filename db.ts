"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowUpRight, Copy, FilePlus2, Link2, LogOut, Pencil, Save, SplitSquareHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import { PaymentBreakdown } from "@/components/PaymentBreakdown";
import { PreparedBy } from "@/components/PreparedBy";
import { ScenarioForm } from "@/components/ScenarioForm";
import { ShareActions } from "@/components/ShareActions";
import { compactDate, currency, percent } from "@/lib/format";
import { calculateMortgage } from "@/lib/mortgage";
import { cloneScenario, defaultScenario, scenarioTitle } from "@/lib/scenario";
import { getSiteUrl } from "@/lib/share";
import { createClient } from "@/lib/supabase/client";
import { rowToClient, rowToScenario, scenarioToRow } from "@/lib/db";
import { isSupabaseConfigured } from "@/lib/env";
import type { ClientRecord, ScenarioRecord } from "@/lib/types";

type Status = {
  tone: "success" | "error" | "info";
  text: string;
} | null;

export function DashboardClient() {
  const router = useRouter();
  const supabase = useMemo(() => (isSupabaseConfigured() ? createClient() : null), []);
  const [activeScenario, setActiveScenario] = useState<ScenarioRecord>(() => defaultScenario());
  const [scenarios, setScenarios] = useState<ScenarioRecord[]>([]);
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [status, setStatus] = useState<Status>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    void loadData();
  }, [supabase]);

  async function loadData() {
    if (!supabase) {
      return;
    }

    setIsLoading(true);
    const [scenarioResult, clientResult] = await Promise.all([
      supabase
        .from("mortgage_scenarios")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase.from("clients").select("*").order("created_at", { ascending: false })
    ]);

    if (scenarioResult.error) {
      setStatus({ tone: "error", text: scenarioResult.error.message });
    } else {
      const mapped = (scenarioResult.data ?? []).map((row) => rowToScenario(row as never));
      setScenarios(mapped);
      if (mapped.length > 0 && !activeScenario.id) {
        setActiveScenario(mapped[0]);
      }
    }

    if (clientResult.error) {
      setStatus({ tone: "error", text: clientResult.error.message });
    } else {
      setClients((clientResult.data ?? []).map((row) => rowToClient(row as never)));
    }

    setIsLoading(false);
  }

  async function saveScenario() {
    if (!supabase) {
      setStatus({ tone: "error", text: "Add Supabase environment variables before saving scenarios." });
      return;
    }

    setIsSaving(true);
    setStatus(null);

    const {
      data: { user },
      error: userError
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setStatus({ tone: "error", text: "Please sign in again before saving." });
      setIsSaving(false);
      return;
    }

    const hasClient = activeScenario.clientName.trim() || activeScenario.clientEmail.trim();
    let clientId = hasClient ? activeScenario.clientId ?? null : null;

    if (hasClient) {
      const matchingClient =
        !clientId && activeScenario.clientEmail.trim()
          ? clients.find(
              (client) =>
                client.email?.toLowerCase() === activeScenario.clientEmail.trim().toLowerCase()
            )
          : null;
      clientId = matchingClient?.id ?? clientId;

      const clientPayload = {
        user_id: user.id,
        name: activeScenario.clientName.trim() || "Unnamed client",
        email: activeScenario.clientEmail.trim() || null
      };

      const clientResult = clientId
        ? await supabase.from("clients").update(clientPayload).eq("id", clientId).select("*").single()
        : await supabase.from("clients").insert(clientPayload).select("*").single();

      if (clientResult.error) {
        setStatus({ tone: "error", text: clientResult.error.message });
        setIsSaving(false);
        return;
      }

      clientId = clientResult.data.id;
    }

    const row = scenarioToRow({ ...activeScenario, clientId }, user.id, clientId);
    const { id: _id, ...rowWithoutId } = row;
    const scenarioResult = activeScenario.id
      ? await supabase
          .from("mortgage_scenarios")
          .update(rowWithoutId)
          .eq("id", activeScenario.id)
          .select("*")
          .single()
      : await supabase.from("mortgage_scenarios").insert(rowWithoutId).select("*").single();

    if (scenarioResult.error) {
      setStatus({ tone: "error", text: scenarioResult.error.message });
      setIsSaving(false);
      return;
    }

    const saved = rowToScenario(scenarioResult.data as never);
    setActiveScenario(saved);
    setScenarios((current) => {
      const withoutSaved = current.filter((scenario) => scenario.id !== saved.id);
      return [saved, ...withoutSaved];
    });
    await loadData();
    setStatus({ tone: "success", text: "Scenario saved and share link is ready." });
    setIsSaving(false);
  }

  async function signOut() {
    if (!supabase) {
      return;
    }

    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  function startNewScenario() {
    setActiveScenario(defaultScenario());
    setStatus({ tone: "info", text: "Started a new scenario." });
  }

  function duplicateScenario(scenario: ScenarioRecord) {
    setActiveScenario(cloneScenario(scenario));
    setStatus({ tone: "info", text: "Duplicated scenario. Review the assumptions, then save it." });
  }

  function toggleCompare(id: string) {
    setCompareIds((current) => {
      if (current.includes(id)) {
        return current.filter((item) => item !== id);
      }

      if (current.length >= 3) {
        setStatus({ tone: "info", text: "You can compare up to three scenarios at a time." });
        return current;
      }

      return [...current, id];
    });
  }

  async function copyShareLink(scenario: ScenarioRecord) {
    await navigator.clipboard.writeText(buildShareUrl(scenario));
    setStatus({ tone: "success", text: "Share link copied." });
  }

  function buildShareUrl(scenario: ScenarioRecord) {
    return `${getSiteUrl()}/share/${scenario.shareSlug}`;
  }

  const comparedScenarios = scenarios.filter((scenario) => scenario.id && compareIds.includes(scenario.id));

  if (!supabase) {
    return (
      <SetupShell>
        Add your Supabase URL and anon key to <code>.env.local</code>, then run the database schema in
        Supabase. The calculator UI is built, but saved scenarios and share links need those credentials.
      </SetupShell>
    );
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-slateLine bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-ocean">Mortgage scenario desk</p>
            <h1 className="mt-1 text-2xl font-semibold text-ink">Payment calculator and client share links</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={startNewScenario}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slateLine bg-white px-3 text-sm font-semibold text-ink transition hover:border-ocean hover:text-ocean"
            >
              <FilePlus2 size={17} />
              New
            </button>
            <button
              type="button"
              onClick={saveScenario}
              disabled={isSaving}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-ocean px-3 text-sm font-semibold text-white transition hover:bg-ocean/90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={17} />
              {isSaving ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={signOut}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-ink px-3 text-sm font-semibold text-white transition hover:bg-ink/90"
            >
              <LogOut size={17} />
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
        {status ? <StatusBanner status={status} /> : null}

        <section className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(360px,0.8fr)]">
          <ScenarioForm scenario={activeScenario} onChange={setActiveScenario} />
          <aside className="grid content-start gap-5">
            <PaymentBreakdown scenario={activeScenario} />
            <ShareActions scenario={activeScenario} shareUrl={buildShareUrl(activeScenario)} />
            <PreparedBy preparedBy={activeScenario.preparedBy} />
            <div className="rounded-lg border border-slateLine bg-white p-5 shadow-soft">
              <p className="text-sm font-semibold uppercase tracking-wide text-ocean">Client link</p>
              <div className="mt-3 flex gap-2">
                <input
                  readOnly
                  value={buildShareUrl(activeScenario)}
                  className="h-10 min-w-0 flex-1 rounded-md border border-slateLine bg-paper px-3 text-sm text-slate-600"
                />
                <button
                  type="button"
                  onClick={() => copyShareLink(activeScenario)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-ink text-white transition hover:bg-ink/90"
                  aria-label="Copy share link"
                  title="Copy share link"
                >
                  <Copy size={17} />
                </button>
              </div>
              {!activeScenario.id ? (
                <p className="mt-2 text-xs text-slate-500">Save the scenario to make the public page permanent.</p>
              ) : null}
            </div>
          </aside>
        </section>

        <ComparisonPanel scenarios={comparedScenarios} />

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.6fr)]">
          <SavedScenarios
            isLoading={isLoading}
            scenarios={scenarios}
            compareIds={compareIds}
            onEdit={setActiveScenario}
            onDuplicate={duplicateScenario}
            onCompare={toggleCompare}
            onCopyLink={copyShareLink}
            buildShareUrl={buildShareUrl}
          />
          <ClientsPanel clients={clients} />
        </section>
      </main>
    </div>
  );
}

function SetupShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen place-items-center bg-paper p-4 text-ink">
      <div className="max-w-2xl rounded-lg border border-slateLine bg-white p-6 shadow-soft">
        <p className="text-sm font-semibold uppercase tracking-wide text-ocean">Setup required</p>
        <h1 className="mt-2 text-2xl font-semibold">Connect Supabase to enable the dashboard</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">{children}</p>
      </div>
    </div>
  );
}

function StatusBanner({ status }: { status: NonNullable<Status> }) {
  const toneClass =
    status.tone === "success"
      ? "border-moss/30 bg-moss/10 text-moss"
      : status.tone === "error"
        ? "border-red-200 bg-red-50 text-red-700"
        : "border-gold/30 bg-gold/10 text-amber-800";

  return <div className={`rounded-md border px-4 py-3 text-sm font-medium ${toneClass}`}>{status.text}</div>;
}

function ComparisonPanel({ scenarios }: { scenarios: ScenarioRecord[] }) {
  return (
    <section className="rounded-lg border border-slateLine bg-white p-5 shadow-soft">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-ocean">Scenario comparison</p>
          <h2 className="mt-1 text-lg font-semibold text-ink">Compare up to 3 saved options</h2>
        </div>
        <SplitSquareHorizontal className="text-ocean" size={22} />
      </div>

      {scenarios.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">
          Save scenarios, then choose Compare on up to three of them to see them side by side.
        </p>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {scenarios.map((scenario) => {
            const calculation = calculateMortgage(scenario);

            return (
              <article key={scenario.id ?? scenario.shareSlug} className="rounded-lg border border-slateLine p-4">
                <h3 className="text-base font-semibold text-ink">{scenarioTitle(scenario)}</h3>
                <p className="mt-1 text-sm text-slate-500">
                  {scenario.interestRate.toFixed(3)}% for {scenario.loanTermYears} years
                </p>
                <div className="mt-4 grid gap-2 text-sm">
                  <CompareRow label="Purchase" value={currency(scenario.purchasePrice)} />
                  <CompareRow
                    label="Down Payment"
                    value={`${currency(scenario.downPaymentAmount)} (${percent(calculation.downPaymentPercent)})`}
                  />
                  <CompareRow label="Loan" value={currency(scenario.loanAmount)} />
                  <CompareRow label="P&I" value={currency(calculation.principalAndInterest)} />
                  <CompareRow label="Total Payment" value={currency(calculation.totalMonthlyPayment)} strong />
                  <CompareRow label="LTV" value={percent(calculation.loanToValue)} />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function CompareRow({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-slate-500">{label}</span>
      <span className={strong ? "font-semibold text-ocean" : "font-medium text-ink"}>{value}</span>
    </div>
  );
}

function SavedScenarios({
  isLoading,
  scenarios,
  compareIds,
  onEdit,
  onDuplicate,
  onCompare,
  onCopyLink,
  buildShareUrl
}: {
  isLoading: boolean;
  scenarios: ScenarioRecord[];
  compareIds: string[];
  onEdit: (scenario: ScenarioRecord) => void;
  onDuplicate: (scenario: ScenarioRecord) => void;
  onCompare: (id: string) => void;
  onCopyLink: (scenario: ScenarioRecord) => void;
  buildShareUrl: (scenario: ScenarioRecord) => string;
}) {
  return (
    <section className="rounded-lg border border-slateLine bg-white shadow-soft">
      <div className="border-b border-slateLine p-5">
        <p className="text-sm font-semibold uppercase tracking-wide text-ocean">Saved scenarios</p>
        <h2 className="mt-1 text-lg font-semibold text-ink">Clients and loan options</h2>
      </div>

      <div className="divide-y divide-slateLine">
        {isLoading ? <p className="p-5 text-sm text-slate-500">Loading saved scenarios...</p> : null}
        {!isLoading && scenarios.length === 0 ? (
          <p className="p-5 text-sm text-slate-500">No saved scenarios yet. Save the current estimate to start.</p>
        ) : null}
        {scenarios.map((scenario) => {
          const calculation = calculateMortgage(scenario);
          const checked = Boolean(scenario.id && compareIds.includes(scenario.id));

          return (
            <article key={scenario.id ?? scenario.shareSlug} className="grid gap-4 p-5 lg:grid-cols-[1fr_auto]">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-ink">{scenarioTitle(scenario)}</h3>
                  {scenario.createdAt ? (
                    <span className="rounded-full bg-paper px-2 py-1 text-xs font-medium text-slate-500">
                      {compactDate(scenario.createdAt)}
                    </span>
                  ) : null}
                </div>
                <div className="mt-2 grid gap-1 text-sm text-slate-600 sm:grid-cols-2 xl:grid-cols-4">
                  <span>{currency(scenario.purchasePrice)} purchase</span>
                  <span>{currency(scenario.loanAmount)} loan</span>
                  <span>{scenario.interestRate.toFixed(3)}% rate</span>
                  <span>{currency(calculation.totalMonthlyPayment)} / month</span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex h-10 items-center gap-2 rounded-md border border-slateLine px-3 text-sm font-semibold text-ink">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => scenario.id && onCompare(scenario.id)}
                    className="h-4 w-4 accent-ocean"
                  />
                  Compare
                </label>
                <button
                  type="button"
                  onClick={() => onEdit(scenario)}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slateLine px-3 text-sm font-semibold text-ink transition hover:border-ocean hover:text-ocean"
                >
                  <Pencil size={16} />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDuplicate(scenario)}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-slateLine px-3 text-sm font-semibold text-ink transition hover:border-ocean hover:text-ocean"
                >
                  <Copy size={16} />
                  Duplicate
                </button>
                <button
                  type="button"
                  onClick={() => onCopyLink(scenario)}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-ink px-3 text-sm font-semibold text-white transition hover:bg-ink/90"
                >
                  <Link2 size={16} />
                  Copy link
                </button>
                <a
                  href={buildShareUrl(scenario)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-ocean text-white transition hover:bg-ocean/90"
                  aria-label="Open public scenario"
                  title="Open public scenario"
                >
                  <ArrowUpRight size={17} />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function ClientsPanel({ clients }: { clients: ClientRecord[] }) {
  return (
    <section className="rounded-lg border border-slateLine bg-white p-5 shadow-soft">
      <p className="text-sm font-semibold uppercase tracking-wide text-ocean">Saved clients</p>
      <h2 className="mt-1 text-lg font-semibold text-ink">Client list</h2>
      {clients.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">Clients are saved automatically when you save a scenario.</p>
      ) : (
        <div className="mt-4 grid gap-3">
          {clients.map((client) => (
            <div key={client.id} className="rounded-md bg-paper p-3">
              <p className="font-semibold text-ink">{client.name}</p>
              {client.email ? <p className="text-sm text-slate-600">{client.email}</p> : null}
              <p className="mt-1 text-xs text-slate-500">Created {compactDate(client.createdAt)}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
