import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export default async function LoginPage() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();

    if (user) {
      redirect("/dashboard");
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-paper px-4 py-10 text-ink">
      <section className="w-full max-w-md rounded-lg border border-slateLine bg-white p-6 shadow-soft">
        <p className="text-sm font-semibold uppercase tracking-wide text-ocean">Private dashboard</p>
        <h1 className="mt-2 text-2xl font-semibold">Sign in to your calculator</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Create and manage mortgage scenarios, clients, and public read-only payment estimates.
        </p>
        <div className="mt-6">
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
