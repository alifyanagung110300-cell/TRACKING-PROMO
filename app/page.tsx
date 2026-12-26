import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const roleLabels: Record<string, string> = {
  admin: "Marketing / Admin",
  kasir: "Kasir",
  owner: "Owner",
};

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, is_active, can_edit_ops")
    .eq("id", user.id)
    .single();

  async function logout() {
    "use server";
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect("/login");
  }

  if (!profile?.is_active) {
    return (
      <main className="mx-auto max-w-xl p-6">
        <h1 className="text-2xl font-semibold text-[#5b3a29]">Akun belum aktif</h1>
        <p className="mt-1 text-sm text-stone-600">{profile?.full_name || user.email}</p>
        <p className="mt-6 rounded-xl border border-stone-200 bg-white p-5">
          Hubungi admin untuk mengaktifkan akun Anda.
        </p>
        <form action={logout}>
          <button className="mt-6 rounded-lg border border-stone-300 px-4 py-2">
            Keluar
          </button>
        </form>
      </main>
    );
  }

  // Ambil ringkasan data dari Supabase
  const [
    { data: campaigns },
    { count: totalTracking },
    { count: totalLeads },
    { count: openActions },
  ] = await Promise.all([
    supabase
      .from("campaigns")
      .select("id, name, code, status, start_date, end_date")
      .order("created_at", { ascending: false })
      .limit(10),
    supabase.from("daily_tracking").select("*", { count: "exact", head: true }),
    supabase.from("leads_tracking").select("*", { count: "exact", head: true }),
    supabase.from("action_items").select("*", { count: "exact", head: true }),
  ]);

  const activeCampaigns = campaigns?.filter((c) => c.status === "Active").length ?? 0;

  return (
    <main className="mx-auto max-w-5xl p-6">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
            Lini Marketing Tracker
          </p>
          <h1 className="text-2xl font-semibold text-[#5b3a29]">
            {roleLabels[profile.role] ?? profile.role}
          </h1>
          <p className="text-sm text-stone-600">
            Halo, {profile.full_name || user.email}
          </p>
        </div>
        <form action={logout}>
          <button className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50">
            Keluar
          </button>
        </form>
      </header>

      {/* Ringkasan KPI */}
      <section className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-xs text-stone-500">Campaign Aktif</p>
          <p className="mt-1 text-2xl font-semibold text-[#5b3a29]">
            {activeCampaigns}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-xs text-stone-500">Log Tracking Harian</p>
          <p className="mt-1 text-2xl font-semibold text-[#5b3a29]">
            {totalTracking ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-xs text-stone-500">Total Leads</p>
          <p className="mt-1 text-2xl font-semibold text-[#5b3a29]">
            {totalLeads ?? 0}
          </p>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="text-xs text-stone-500">Action Items</p>
          <p className="mt-1 text-2xl font-semibold text-[#5b3a29]">
            {openActions ?? 0}
          </p>
        </div>
      </section>

      {/* Daftar Campaign Terbaru */}
      <section className="mt-8 rounded-xl border border-stone-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#5b3a29]">
            Daftar Campaign Terbaru
          </h2>
          <div className="flex flex-wrap gap-2">
          <Link
            href="/tally"
            className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            Tally Kasir
          </Link>
          <Link
            href="/tracking"
            className="rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
          >
            Input Harian
          </Link>
          <Link
            href="/campaigns/new"
            className="rounded-lg bg-[#5b3a29] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#4a2f21]"
          >
            + Tambah Campaign
          </Link>
     </div>
   </div>
        {!campaigns || campaigns.length === 0 ? (
          <p className="mt-4 text-sm text-stone-500">
            Belum ada data campaign di database. Nanti begitu campaign ditambahkan,
            daftarnya akan langsung muncul di sini.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-200 text-xs uppercase text-stone-500">
                <tr>
                  <th className="py-2 pr-4">Kode</th>
                  <th className="py-2 pr-4">Nama Campaign</th>
                  <th className="py-2 pr-4">Periode</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {campaigns.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 pr-4 font-mono text-xs text-stone-600">
                      {c.code || "-"}
                    </td>
                    <td className="py-3 pr-4 font-medium text-stone-800">
                      {c.name}
                    </td>
                    <td className="py-3 pr-4 text-stone-600">
                      {c.start_date || "-"} s/d {c.end_date || "-"}
                    </td>
                    <td className="py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          c.status === "Active"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-stone-100 text-stone-600"
                        }`}
                      >
                        {c.status || "Draft"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
