import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function NewCampaignPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error: errorMsg } = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", user.id)
    .single();

  if (!profile?.is_active) redirect("/");

  async function createCampaign(formData: FormData) {
    "use server";
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) redirect("/login");

    const name = String(formData.get("name") || "").trim();
    const category = String(formData.get("category") || "Promo").trim();
    const code = String(formData.get("code") || "").trim();
    const promo_code = String(formData.get("promo_code") || "").trim();
    const mechanism = String(formData.get("mechanism") || "").trim();
    const start_date = String(formData.get("start_date") || "").trim() || null;
    const end_date = String(formData.get("end_date") || "").trim() || null;
    const status = String(formData.get("status") || "Active");

    if (!name) {
      redirect("/campaigns/new?error=" + encodeURIComponent("Nama Campaign wajib diisi"));
    }

    const { error } = await supabase.from("campaigns").insert({
      name,
      category,
      code: code || null,
      promo_code: promo_code || null,
      mechanism: mechanism || null,
      start_date,
      end_date,
      status,
    });

    if (error) {
      redirect("/campaigns/new?error=" + encodeURIComponent(error.message));
    }

    redirect("/");
  }

  return (
    <main className="mx-auto max-w-2xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-stone-500">
            Lini Marketing Tracker
          </p>
          <h1 className="text-2xl font-semibold text-[#5b3a29]">
            Tambah Campaign Baru
          </h1>
        </div>
        <Link
          href="/"
          className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
        >
          ← Kembali
        </Link>
      </div>

      {errorMsg && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <strong>Gagal menyimpan:</strong> {errorMsg}
        </div>
      )}

      <form
        action={createCampaign}
        className="space-y-4 rounded-xl border border-stone-200 bg-white p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Nama Campaign *
            </label>
            <input
              name="name"
              type="text"
              required
              placeholder="Contoh: Promo Akhir Tahun 2026"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#5b3a29] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Kategori *
            </label>
            <select
              name="category"
              defaultValue="Promo"
              className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#5b3a29] focus:outline-none"
            >
              <option value="Promo">Promo</option>
              <option value="Event">Event</option>
              <option value="KOL">KOL</option>
              <option value="Bundling">Bundling</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Kode Campaign
            </label>
            <input
              name="code"
              type="text"
              placeholder="Contoh: LINI-2026-12"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#5b3a29] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Kode Promo
            </label>
            <input
              name="promo_code"
              type="text"
              placeholder="Contoh: AKHIRTAHUN20"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#5b3a29] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-stone-700">
            Mekanisme Promo
          </label>
          <textarea
            name="mechanism"
            rows={3}
            placeholder="Contoh: Diskon 20% untuk pembelian min. Rp50.000 via dine-in"
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#5b3a29] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Tanggal Mulai
            </label>
            <input
              name="start_date"
              type="date"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#5b3a29] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Tanggal Selesai
            </label>
            <input
              name="end_date"
              type="date"
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#5b3a29] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700">
              Status
            </label>
            <select
              name="status"
              defaultValue="Active"
              className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#5b3a29] focus:outline-none"
            >
              <option value="Active">Active</option>
              <option value="Draft">Draft</option>
              <option value="Ended">Ended</option>
            </select>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            className="w-full rounded-lg bg-[#5b3a29] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#4a2f21]"
          >
            Simpan Campaign
          </button>
        </div>
      </form>
    </main>
  );
}
