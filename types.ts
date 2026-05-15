"use client";

import { Copy, FileDown, Mail } from "lucide-react";
import { buildScenarioSummary } from "@/lib/share";
import type { ScenarioRecord } from "@/lib/types";

type ShareActionsProps = {
  scenario: ScenarioRecord;
  shareUrl?: string;
};

export function ShareActions({ scenario, shareUrl }: ShareActionsProps) {
  const summary = buildScenarioSummary(scenario);
  const emailBody = encodeURIComponent(`${summary}${shareUrl ? `\n\nClient link: ${shareUrl}` : ""}`);
  const emailSubject = encodeURIComponent("Mortgage payment estimate");

  async function copySummary() {
    await navigator.clipboard.writeText(`${summary}${shareUrl ? `\n\nClient link: ${shareUrl}` : ""}`);
  }

  async function downloadPdf() {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "pt", format: "letter" });
    const margin = 48;
    const pageWidth = doc.internal.pageSize.getWidth();
    const lines = doc.splitTextToSize(summary, pageWidth - margin * 2);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text("Mortgage Payment Estimate", margin, 48);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(lines, margin, 82, { lineHeightFactor: 1.35 });
    doc.save(`mortgage-estimate-${scenario.clientName || "client"}.pdf`);
  }

  return (
    <div className="grid gap-2 sm:grid-cols-3">
      <button
        type="button"
        onClick={copySummary}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-ink px-3 text-sm font-semibold text-white transition hover:bg-ink/90"
      >
        <Copy size={17} />
        Copy summary
      </button>
      <button
        type="button"
        onClick={downloadPdf}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-ocean px-3 text-sm font-semibold text-white transition hover:bg-ocean/90"
      >
        <FileDown size={17} />
        Download PDF
      </button>
      <a
        href={`mailto:?subject=${emailSubject}&body=${emailBody}`}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-slateLine bg-white px-3 text-sm font-semibold text-ink transition hover:border-ocean hover:text-ocean"
      >
        <Mail size={17} />
        Email text
      </a>
    </div>
  );
}
